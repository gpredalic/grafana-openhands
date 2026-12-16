"""Secrets stored for a node survive the dashboard's read-modify-write cycle.

The modal GETs a node (with bmc_password/agent_token redacted to a placeholder)
and PUTs the whole object back. If upsert_node() treats that placeholder as a
real value, editing an unrelated field silently destroys the credential and the
BMC/agent auth breaks with no visible cause.
"""

from __future__ import annotations

import asyncio
import os
import sys
import tempfile
import unittest

BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND not in sys.path:
    sys.path.insert(0, BACKEND)

_TMP_DB = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_TMP_DB.close()
os.environ["WP_DB_PATH"] = _TMP_DB.name

from app import database as db  # noqa: E402


def _run(coro):
    return asyncio.run(coro)


class SecretRoundTrip(unittest.TestCase):
    def setUp(self):
        db.init_db()

    def _node(self, **extra):
        payload = {"id": "rt-node", "name": "rt-node", "host": "10.0.0.9", "mode": "local"}
        payload.update(extra)
        return _run(db.upsert_node(payload))

    def test_placeholder_roundtrip_preserves_secrets(self):
        self._node(bmc_password="real-bmc", agent_token="real-token", redfish_password="real-rf")
        redacted = {n["id"]: n for n in _run(db.list_nodes())}["rt-node"]
        self.assertEqual(redacted["bmc_password"], db.SECRET_KEEP)
        self.assertTrue(redacted["bmc_password_set"])
        # exactly what the modal sends back when the operator edits only the host
        edited = dict(redacted)
        for key in ("bmc_password_set", "redfish_password_set", "has_agent_token"):
            edited.pop(key, None)
        edited["host"] = "10.0.0.10"
        _run(db.upsert_node(edited))
        saved = _run(db.get_node("rt-node"))
        self.assertEqual(saved["host"], "10.0.0.10")
        self.assertEqual(saved["bmc_password"], "real-bmc")
        self.assertEqual(saved["agent_token"], "real-token")
        self.assertEqual(saved["redfish_password"], "real-rf")

    def test_empty_string_keeps_and_null_clears(self):
        self._node(bmc_password="first")
        _run(db.upsert_node({"id": "rt-node", "bmc_password": ""}))
        self.assertEqual(_run(db.get_node("rt-node"))["bmc_password"], "first")
        _run(db.upsert_node({"id": "rt-node", "bmc_password": None}))
        self.assertEqual(_run(db.get_node("rt-node"))["bmc_password"], "")

    def test_new_value_replaces(self):
        self._node(agent_token="old")
        _run(db.upsert_node({"id": "rt-node", "agent_token": "new"}))
        self.assertEqual(_run(db.get_node("rt-node"))["agent_token"], "new")

    def test_real_secret_is_never_the_placeholder(self):
        # a value that *is* "***" is indistinguishable from "unchanged", which is
        # the one documented limitation; assert it round-trips as keep, not wipe
        self._node(bmc_password="real")
        _run(db.upsert_node({"id": "rt-node", "bmc_password": db.SECRET_KEEP}))
        self.assertEqual(_run(db.get_node("rt-node"))["bmc_password"], "real")


if __name__ == "__main__":
    unittest.main()
