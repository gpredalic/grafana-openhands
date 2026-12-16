"""Node identity survives every collection mode.

The project rule: a `local` node's payload carries the hostname it actually
measured, and the UI prints `measured on <hostname>` so a container can never
masquerade as a workstation. Right now `test-node` is `mode: local`
on a machine whose hostname is `vibe-workspace` — the label in the fleet is the
*node id*, the identity in the payload is the *measured host*, and both must stay
true.

The misattribution failure mode this guards is the one `_ssh_gate` already fixed
once: a remote node that cannot be reached falls back to this machine's psutil /
/proc data and gets published under the remote node's name. These tests assert
that pattern cannot come back through any other route — an agent-mode string the
scheduler does not recognise, a case-changed mode, a dead ssh endpoint.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import asyncio
import os
import platform
import socket
import sys
import tempfile
import time
import unittest
from unittest import mock

BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND not in sys.path:
    sys.path.insert(0, BACKEND)

# A throwaway registry: these tests mint and delete node tokens.
_TMP_DB = tempfile.NamedTemporaryFile(prefix="wp-identity-", suffix=".db", delete=False)
_TMP_DB.close()
os.environ["WP_DB_PATH"] = _TMP_DB.name

from fastapi.testclient import TestClient  # noqa: E402

from app import agenthub, main as app_main  # noqa: E402
from app.main import KNOWN_MODES, app  # noqa: E402

SECTIONS = ("system", "thermals", "gpus", "bmc", "incus", "services")
LOCAL_HOSTNAME = socket.gethostname() or platform.node()


def _run(coro):
    return asyncio.run(coro)


class LocalNodeCarriesItsMeasuredHostname(unittest.TestCase):
    """Task 5, first half: `local` means *measured here*, and the payload says so."""

    def setUp(self):
        from app import database as db
        db.init_db()

    def test_local_snapshot_reports_the_host_the_collector_ran_on(self):
        node = {"id": "test-node", "name": "test-node",
                "host": "127.0.0.1", "mode": "local", "enabled": 1}
        snap = _run(app_main._node_snapshot(node, time.time()))
        system = snap["sections"]["system"]
        self.assertEqual(system["status"], "ok", system.get("message"))
        self.assertEqual(system["data"]["hostname"], LOCAL_HOSTNAME,
                         "a local payload must name the machine that was measured")
        self.assertEqual(system["data"]["transport"], "local")
        # the node label is not a substitute for identity: they are allowed to
        # disagree, and the dashboard is what makes that visible
        self.assertNotEqual(system["data"]["hostname"], node["id"])


class AgentNodesKeepAgentIdentity(unittest.TestCase):
    def _payload(self, hostname: str) -> dict:
        return {"ts": time.time(), "duration_ms": 1.0,
                "agent": {"hostname": hostname, "version": "1.0.0"},
                "sections": {name: {"status": "ok", "source": "host-agent", "message": "",
                                    "data": {"hostname": hostname, "cpu_model": "SENTINEL-GPU-BOX",
                                             "transport": f"agent:{hostname}"},
                                    "attempted": []}
                             for name in SECTIONS}}

    def test_push_snapshot_is_attributed_to_the_agent_host(self):
        node = {"id": "ai-dev", "name": "ai-dev", "host": "192.168.50.121",
                "mode": "agent_push", "enabled": 1}
        agenthub.accept(node["id"], self._payload("ai-dev-host"), {"hostname": "ai-dev-host"}, True)
        self.addCleanup(agenthub.drop, node["id"])
        self.addCleanup(lambda: app_main.store.forget(node["id"]))
        snap = _run(app_main._node_snapshot(node, time.time()))
        self.assertEqual(snap["collected_by"], "host-agent")
        self.assertEqual(snap["agent"]["hostname"], "ai-dev-host")
        self.assertEqual(snap["sections"]["system"]["data"]["hostname"], "ai-dev-host")
        self.assertNotEqual(snap["sections"]["system"]["data"]["hostname"], LOCAL_HOSTNAME,
                            "an agent node must not be re-labelled with our hostname")

    def test_mode_is_matched_case_insensitively(self):
        """`AGENT_PUSH` must still route to the agent, not to the local collectors.

        An uppercase mode used to fall through to the in-process branch: the node
        would then show *this* machine's hardware, with transport "local", under
        a remote node's name.
        """
        node = {"id": "vibe-workspace", "name": "vibe-workspace", "host": "192.168.50.41",
                "mode": "AGENT_PUSH", "enabled": 1}
        agenthub.accept(node["id"], self._payload("vibe-host"), {"hostname": "vibe-host"}, True)
        self.addCleanup(agenthub.drop, node["id"])
        self.addCleanup(lambda: app_main.store.forget(node["id"]))
        snap = _run(app_main._node_snapshot(node, time.time()))
        self.assertEqual(snap.get("collected_by"), "host-agent")
        self.assertEqual(snap["sections"]["system"]["data"]["hostname"], "vibe-host")
        self.assertNotIn(LOCAL_HOSTNAME, str(snap["sections"]["system"]["data"]))


class UnreachableRemoteNodesInheritNothing(unittest.TestCase):
    def test_dead_ssh_endpoint_reports_empty_sections(self):
        node = {"id": "test-node-ssh", "name": "test-node-ssh", "host": "192.168.50.202",
                "ssh_user": "root", "mode": "ssh", "enabled": 1}
        app_main._ssh_backoff.clear()
        self.addCleanup(app_main._ssh_backoff.clear)
        with mock.patch.object(app_main, "_tcp_open", return_value=False):
            snap = _run(app_main._node_snapshot(node, time.time()))
        for name in SECTIONS:
            section = snap["sections"][name]
            self.assertEqual(section["status"], "unavailable", f"{name} status")
            self.assertEqual(section["reason"], "endpoint_unreachable",
                             f"{name} must say the host is down, not that a tool is missing")
            self.assertEqual(section["data"], {}, f"{name} carries local data")
        self.assertNotIn(LOCAL_HOSTNAME, str(snap["sections"]))
        self.assertIn("192.168.50.202", snap["sections"]["system"]["source"])

    def test_unknown_mode_is_refused_rather_than_measured_locally(self):
        """A mode the scheduler does not implement must never fall back to local.

        `agent-poll` (hyphen) is the typo this exists for: it looks like
        agent_poll and used to be collected in-process against this container.
        """
        for bad in ("agent-poll", "ssh_poll", "host-agent", "localagent"):
            node = {"id": "typo-node", "name": "typo-node", "host": "192.168.50.9",
                    "mode": bad, "enabled": 1}
            snap = _run(app_main._node_snapshot(node, time.time()))
            for name in SECTIONS:
                section = snap["sections"][name]
                self.assertEqual(section["status"], "error", f"{name} for mode {bad!r}")
                self.assertEqual(section["data"], {},
                                 f"{name} for mode {bad!r} carries local numbers")
            self.assertIn("unknown collection mode", snap["sections"]["system"]["message"])
            self.assertNotIn(LOCAL_HOSTNAME, str(snap["sections"]))

    def test_every_mode_the_scheduler_dispatches_is_a_known_one(self):
        """The gate list and the dispatch branches must not drift apart."""
        node = {"id": "any-node", "host": "192.168.50.9", "mode": "agent-poll", "enabled": 1}
        snap = _run(app_main._node_snapshot(node, time.time()))
        self.assertTrue(KNOWN_MODES, "no modes are declared known")
        for mode in KNOWN_MODES:
            self.assertIn(mode, ("local", "ssh", "ping", "snmp", "agent_poll", "agent_push"))
        self.assertEqual(snap["sections"]["system"]["reason"], "not_configured")


class LiveSshNodeStillReadsNothingLocal(unittest.TestCase):
    """`_ssh_gate` only covers a *dead* endpoint.

    With the ssh path alive, three collectors fell back to data that can only
    come from this machine and labelled it with the remote transport:
      * gpus    -> `/proc/driver/nvidia` (this container really does expose four
                   GPU entries, so an ssh host without nvidia-smi inherited them)
      * thermals-> `/sys/class/hwmon`, `/sys/class/thermal`, `/proc/driver/nvidia`
      * services-> the psutil process table
    Each now refuses the local fallback and says why.
    """

    SSH_NODE = {"id": "test-node-ssh", "name": "test-node-ssh", "host": "192.168.50.1",
                "ssh_user": "root", "mode": "ssh", "enabled": 1}

    def test_gpus_do_not_inherit_the_collectors_nvidia_proc_entries(self):
        from app.collectors import gpus as gc
        if not os.path.isdir("/proc/driver/nvidia/gpus"):
            self.skipTest("no /proc/driver/nvidia here; nothing to leak")

        async def exec_on(node, cmd, timeout=3.5):
            return 1, "", "nvidia-smi: command not found"

        with mock.patch("app.collectors.transport.exec_on", exec_on):
            out = asyncio.run(gc.collect_gpus(dict(self.SSH_NODE))).as_dict()
        self.assertNotEqual(out["status"], "ok")
        self.assertEqual(out["data"]["gpus"], [],
                         "the collector's own GPUs must not appear as the ssh host's")
        self.assertIn("refusing to attribute", out["message"])

    def test_thermals_do_not_inherit_the_collectors_hwmon(self):
        from app.collectors import thermals as tc
        local_temps = os.path.isdir("/sys/class/hwmon") or os.path.isdir("/sys/class/thermal")

        async def exec_on(node, cmd, timeout=3.5):
            return 1, "", "sensors: command not found"

        with mock.patch.object(tc, "exec_on", exec_on):
            out = asyncio.run(tc.collect_thermals(dict(self.SSH_NODE))).as_dict()
        if local_temps:
            self.assertEqual(out["data"]["sensors"], [],
                             "this machine's sensors must not be the remote host's")
        self.assertNotEqual(out["status"], "ok")

    def test_services_do_not_inherit_the_local_process_table(self):
        from app.collectors import services as sc

        async def exec_on(node, cmd, timeout=3.5):
            return 1, "", "System has not been booted with systemd as init system (PID 1)."

        with mock.patch.object(sc, "exec_on", exec_on):
            out = asyncio.run(sc.collect_services(dict(self.SSH_NODE), [])).as_dict()
        self.assertEqual(out["status"], "unavailable")
        self.assertEqual(out["reason"], "tool_missing")
        self.assertEqual(out["data"]["services"], [])
        self.assertIn("run host-agent.py", out["message"])

    def test_local_nodes_keep_the_fallbacks(self):
        """The guards are ssh-only: a local node still gets its process table."""
        from app.collectors import services as sc

        async def exec_on(node, cmd, timeout=3.5):
            return 1, "", "System has not been booted with systemd as init system (PID 1)."

        node = {"id": "test-node", "host": "127.0.0.1", "mode": "local"}
        with mock.patch.object(sc, "exec_on", exec_on):
            out = asyncio.run(sc.collect_services(node, [])).as_dict()
        self.assertEqual(out["status"], "ok")
        self.assertEqual(out["data"]["mode"], "process")


class TokenRoundTrip(unittest.TestCase):
    """register -> minted token -> push accepted; a wrong token is refused.

    This is what `ai-dev` and `vibe-workspace` are missing right now: both are
    `agent_poll` with no token, so /api/health lists them under
    `nodes_missing_token` and every section reads `unauthorized`.
    """

    @classmethod
    def setUpClass(cls):
        cls._ctx = TestClient(app)
        cls.client = cls._ctx.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls._ctx.__exit__(None, None, None)

    def _fresh(self, node_id: str, **extra) -> None:
        self.client.delete(f"/api/nodes/{node_id}")
        body = {"id": node_id, "name": node_id, "host": "192.168.50.121",
                "mode": "agent_push", **extra}
        self.assertEqual(self.client.post("/api/nodes", json=body).status_code, 200)

    def test_register_mints_a_token_the_agent_can_push_with(self):
        self._fresh("rt-register")
        resp = self.client.post("/api/nodes/rt-register/register",
                                json={"server": "https://192.168.50.1:8543"})
        self.assertEqual(resp.status_code, 200, resp.text)
        body = resp.json()
        token = body["token"]
        self.assertTrue(token, "register returned no token")
        self.assertEqual(body["server"], "https://192.168.50.1:8543")
        # the command is the one the operator pastes onto the host
        self.assertIn("--register", body["command"])
        # the token rides in the environment, not in argv: /proc/<pid>/cmdline is
        # world-readable, so a --token flag would publish it to every account on
        # the monitored host while the install runs.
        self.assertIn("WP_NODE_TOKEN=", body["command"])
        self.assertNotIn("--token", body["command"])
        self.assertIn("node-id", body["command"])
        self.assertIn("/agent.py", body["command"])
        # ...and the token it carries is the one the collector now expects
        self.assertIn(token, body["command"])
        good = self.client.post("/api/agent/push?node_id=rt-register",
                                json={"ts": time.time(), "sections": {}},
                                headers={"X-Node-Token": token})
        self.assertEqual(good.status_code, 200, good.text)
        bad = self.client.post("/api/agent/push?node_id=rt-register",
                               json={"ts": time.time(), "sections": {}},
                               headers={"X-Node-Token": token + "x"})
        self.assertEqual(bad.status_code, 403, bad.text)
        anon = self.client.post("/api/agent/push?node_id=rt-register",
                                json={"ts": time.time(), "sections": {}})
        self.assertEqual(anon.status_code, 403)
        self.client.delete("/api/nodes/rt-register")

    def test_register_keeps_an_existing_token_when_none_is_minted(self):
        """Re-printing the install command must not silently rotate the token."""
        self._fresh("rt-keep")
        first = self.client.post("/api/nodes/rt-keep/register", json={}).json()["token"]
        again = self.client.post("/api/nodes/rt-keep/register",
                                 json={"token": first}).json()["token"]
        self.assertEqual(again, first)
        self.assertEqual(self.client.post("/api/agent/push?node_id=rt-keep",
                                          json={"ts": time.time(), "sections": {}},
                                          headers={"X-Node-Token": first}).status_code, 200)
        self.client.delete("/api/nodes/rt-keep")

    def test_a_supplied_token_is_stored_not_just_echoed(self):
        """An operator who brings their own secret must get a working node.

        `register` used to skip persisting when `token` was supplied, so it
        handed back an install command quoting a value the collector had never
        learned: the agent pushed, got 403 forever, and nothing on the dashboard
        said why.
        """
        self._fresh("rt-supplied")
        supplied = "operator-chosen-secret-not-generated-here"
        body = self.client.post("/api/nodes/rt-supplied/register",
                                json={"token": supplied}).json()
        self.assertEqual(body["token"], supplied)
        self.assertIn(supplied, body["command"])
        push = self.client.post("/api/agent/push?node_id=rt-supplied",
                                json={"ts": time.time(), "sections": {}},
                                headers={"X-Node-Token": supplied})
        self.assertEqual(push.status_code, 200,
                         "register returned a token the collector does not accept")
        self.client.delete("/api/nodes/rt-supplied")

    def test_editing_host_and_mode_keeps_the_minted_token(self):
        """The modal PUTs back a row whose agent_token is the "***" placeholder.

        If upsert_node() treated that placeholder as a value, the node's real
        token would be overwritten with "***" and every push would come back 403
        with no visible cause — the SECRET_KEEP bug class, re-checked for the
        agent token because switching a node to agent mode is exactly the edit
        this deployment now needs.
        """
        self._fresh("rt-edit")
        token = self.client.post("/api/nodes/rt-edit/register", json={}).json()["token"]
        row = next(n for n in self.client.get("/api/nodes").json()["nodes"]
                   if n["id"] == "rt-edit")
        self.assertEqual(row["agent_token"], "***", "the API must not echo the token")
        edited = {k: v for k, v in row.items()
                  if not k.endswith("_set") and k != "has_agent_token" and k != "telemetry"}
        edited["mode"] = "agent_poll"
        edited["host"] = "192.168.50.121"
        r = self.client.put("/api/nodes/rt-edit", json=edited)
        self.assertEqual(r.status_code, 200, r.text)
        self.assertEqual(r.json()["node"]["mode"], "agent_poll")
        # the stored token is unchanged: the push still authorises
        push = self.client.post("/api/agent/push?node_id=rt-edit",
                                json={"ts": time.time(), "sections": {}},
                                headers={"X-Node-Token": token})
        self.assertEqual(push.status_code, 200,
                         "editing host/mode must not wipe the node token")
        self.client.delete("/api/nodes/rt-edit")

    def test_health_names_the_nodes_still_needing_a_token(self):
        self._fresh("rt-missing")
        body = self.client.get("/api/health").json()
        self.assertTrue(body["auth"]["require_node_token"])
        self.assertIn("rt-missing", body["auth"]["nodes_missing_token"])
        self.client.post("/api/nodes/rt-missing/register", json={})
        body = self.client.get("/api/health").json()
        self.assertNotIn("rt-missing", body["auth"]["nodes_missing_token"])
        self.client.delete("/api/nodes/rt-missing")

    def test_agent_source_is_served_and_stdlib_only(self):
        resp = self.client.get("/agent.py")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("def collect_gpus", resp.text)
        self.assertIn("--register", resp.text)
        # no third-party import may sneak in: the host needs only python3
        for name in ("import requests", "import numpy", "import pynvml"):
            self.assertNotIn(name, resp.text,
                             "the served agent must stay stdlib-only: the host runs python3 only")
        self.assertIn("except ImportError", resp.text,
                      "psutil must remain an optional import, not a hard dependency")


def tearDownModule():
    try:
        os.unlink(_TMP_DB.name)
    except OSError:
        pass


if __name__ == "__main__":
    unittest.main(verbosity=2)
