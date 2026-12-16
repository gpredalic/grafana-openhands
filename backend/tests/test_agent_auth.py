"""Agent ingestion auth boundaries (loopback posture + per-node tokens)."""

from __future__ import annotations

import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import against a throwaway database: these tests create and delete nodes, and
# must never touch the operator's real registry. Must happen before importing
# app.main, which opens the DB on the app lifespan.
_TMP_DB = tempfile.NamedTemporaryFile(prefix="wp-test-", suffix=".db", delete=False)
_TMP_DB.close()
os.environ["WP_DB_PATH"] = _TMP_DB.name

from fastapi.testclient import TestClient  # noqa: E402

from app import agenthub, config  # noqa: E402
from app.main import app  # noqa: E402


class AuthorizeUnit(unittest.TestCase):
    def test_matching_token(self):
        self.assertEqual(agenthub.authorize({"agent_token": "abc"}, "abc", True), (True, ""))

    def test_mismatched_token(self):
        ok, _ = agenthub.authorize({"agent_token": "abc"}, "nope", True)
        self.assertFalse(ok)

    def test_tokenless_node_refused_when_enforced(self):
        ok, reason = agenthub.authorize({"agent_token": ""}, "", True)
        self.assertFalse(ok)
        self.assertIn("no agent token", reason)

    def test_tokenless_node_allowed_when_opted_out(self):
        self.assertEqual(agenthub.authorize({"agent_token": ""}, "", False), (True, ""))


class AgentEndpoints(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # entered as a context manager so the app lifespan runs (schema + seeding)
        ctx = TestClient(app)
        cls.client = ctx.__enter__()
        cls._ctx = ctx

    @classmethod
    def tearDownClass(cls):
        cls._ctx.__exit__(None, None, None)

    created: list[str] = []

    def tearDown(self):
        for node_id in self.created:
            self.client.delete(f"/api/nodes/{node_id}")
        self.created.clear()

    def _node(self, node_id: str, **extra) -> dict:
        body = {"id": node_id, "name": node_id, "host": "127.0.0.1", "mode": "agent_push", **extra}
        resp = self.client.post("/api/nodes", json=body)
        self.assertIn(resp.status_code, (200, 409), resp.text)
        self.created.append(node_id)
        return body

    def test_push_without_token_is_refused(self):
        self._node("t-auth-1")
        resp = self.client.post("/api/agent/push?node_id=t-auth-1", json={"ts": 1, "sections": {}})
        self.assertEqual(resp.status_code, 403)
        self.assertIn("token", resp.json()["detail"])

    def test_push_with_token_is_accepted(self):
        self._node("t-auth-2")
        token = self.client.post("/api/nodes/t-auth-2/token").json()["token"]
        resp = self.client.post(
            "/api/agent/push?node_id=t-auth-2",
            json={"ts": 2, "sections": {"system": {"status": "ok", "data": {}, "source": "test"}}},
            headers={"X-Node-Token": token},
        )
        self.assertEqual(resp.status_code, 200, resp.text)
        self.assertTrue(resp.json()["ok"])

    def test_push_with_wrong_token_is_refused(self):
        self._node("t-auth-3")
        self.client.post("/api/nodes/t-auth-3/token")
        resp = self.client.post(
            "/api/agent/push?node_id=t-auth-3",
            json={"ts": 3, "sections": {}},
            headers={"X-Node-Token": "not-the-token"},
        )
        self.assertEqual(resp.status_code, 403)

    def test_agent_config_requires_token(self):
        """The config endpoint returns BMC/Redfish credentials — it must not be open."""
        self._node("t-auth-4", bmc_host="10.0.0.9", bmc_user="ADMIN", bmc_password="hunter2")
        anon = self.client.get("/api/agent/config?node_id=t-auth-4")
        self.assertEqual(anon.status_code, 403)
        self.assertNotIn("hunter2", anon.text)

        token = self.client.post("/api/nodes/t-auth-4/token").json()["token"]
        authed = self.client.get(
            "/api/agent/config?node_id=t-auth-4", headers={"X-Node-Token": token}
        )
        self.assertEqual(authed.status_code, 200, authed.text)
        self.assertEqual(authed.json()["bmc"]["bmc_password"], "hunter2")
        self.assertEqual(authed.json()["bmc"]["bmc_host"], "10.0.0.9")

    def test_unknown_node_config_is_404_not_open(self):
        resp = self.client.get("/api/agent/config?node_id=t-auth-none")
        self.assertEqual(resp.status_code, 404)


class Posture(unittest.TestCase):
    def test_health_reports_bind_and_enforcement(self):
        with TestClient(app) as client:
            body = client.get("/api/health").json()
        self.assertIn("auth", body)
        self.assertTrue(body["auth"]["require_node_token"])
        # production default: never bind a wild-card interface
        self.assertEqual(config.HOST, "127.0.0.1")


class SecretUpdateSemantics(unittest.TestCase):
    """Write-only secrets: blank means keep, explicit null means clear."""

    def setUp(self):
        self.client = TestClient(app)
        self.client.__enter__()
        r = self.client.post(
            "/api/nodes",
            json={"id": "t-secret", "name": "t-secret", "mode": "agent_push", "bmc_password": "orig"},
        )
        self.assertEqual(r.status_code, 200, r.text)
        tok = self.client.post("/api/nodes/t-secret/token").json()["token"]
        self.headers = {"X-Node-Token": tok}

    def tearDown(self):
        self.client.delete("/api/nodes/t-secret")
        self.client.__exit__(None, None, None)

    def _delivered(self) -> str:
        body = self.client.get("/api/agent/config?node_id=t-secret", headers=self.headers).json()
        return body["bmc"]["bmc_password"]

    def test_blank_keeps_the_stored_secret(self):
        r = self.client.put("/api/nodes/t-secret", json={"id": "t-secret", "bmc_password": ""})
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self._delivered(), "orig")
        self.assertTrue(r.json()["node"]["bmc_password_set"])

    def test_omitting_the_field_keeps_the_stored_secret(self):
        r = self.client.put("/api/nodes/t-secret", json={"id": "t-secret", "bmc_host": "10.0.0.5"})
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self._delivered(), "orig")

    def test_replacement_value_overwrites(self):
        r = self.client.put("/api/nodes/t-secret", json={"id": "t-secret", "bmc_password": "rotated"})
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self._delivered(), "rotated")

    def test_null_clears_the_stored_secret(self):
        r = self.client.put("/api/nodes/t-secret", json={"id": "t-secret", "bmc_password": None})
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(self._delivered(), "")
        self.assertFalse(r.json()["node"]["bmc_password_set"])

    def test_secret_never_echoed_by_the_nodes_list(self):
        body = self.client.get("/api/nodes").text
        self.assertNotIn("orig", body)
        node = next(n for n in self.client.get("/api/nodes").json()["nodes"] if n["id"] == "t-secret")
        self.assertEqual(node["bmc_password"], "***")


def tearDownModule():
    os.unlink(_TMP_DB.name)


if __name__ == "__main__":
    unittest.main(verbosity=2)
