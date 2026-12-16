"""The backend collector's Incus section must survive the same payload shapes.

`host-agent.py` and `app/collectors/incus.py` parse the same `incus …
--format=json` output, and `incus query` reports failures as a JSON **array**
of error objects. The collector already guarded the `state`/`info` payloads with
`isinstance`; the agent did not, and neither guarded the snapshot count, so an
`incus snapshot list` error (`[{"type":"error","code":404}]`) was counted as one
real snapshot — invented data on the Incus card.

These are the collector-side counterparts to the agent tests in
test_host_agent_blackwell_metrics.py: same shapes, same expectations, so the
card cannot say one thing when the host is polled and another when it pushes.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import asyncio
import json
import os
import sys
import unittest
from unittest import mock

BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND not in sys.path:
    sys.path.insert(0, BACKEND)

from app.collectors import incus as ic  # noqa: E402

LIST_OK = json.dumps([
    {"name": "ai-dev", "status": "Running", "type": "virtual-machine",
     "project": "default", "architecture": "x86_64",
     "network": {"address": [{"family": "4", "address": "192.168.50.121/24"}]}},
])
ERROR_ARRAY = json.dumps([{"type": "error", "code": 403, "message": "not authorized"}])
STATE_OK = json.dumps({"cpu": {"usage": 42}, "memory": {"usage": 1024},
                       "disk": {"read_bytes": 1, "write_bytes": 2},
                       "network": {"rx_bytes": 3, "tx_bytes": 4}})
SNAPS_OK = json.dumps([{"name": "snap-1"}, {"name": "snap-2"}])
INFO_OK = json.dumps({"config": {"limits.memory": "64GiB"},
                      "image": {"fingerprint": "abc"},
                      "devices": {"gpu0": {"type": "gpu"}}})

NODE = {"id": "test-node", "host": "127.0.0.1", "mode": "local"}


def _collect(responses):
    """`responses` maps a command signature substring -> (rc, out, err)."""
    async def exec_on(node, cmd, timeout=3.5):
        # most specific first: `incus snapshot list` also contains "list"
        joined = " ".join(cmd)
        if "snapshot list" in joined:
            key = "snapshot"
        elif "query" in joined:
            key = "state"
        elif " info " in joined:
            key = "info"
        elif "list" in joined:
            key = "list"
        else:
            return 1, "", f"{cmd[0]}: unhandled in test"
        return responses.get(key, (1, "", "unhandled"))
    with mock.patch.object(ic, "exec_on", exec_on), mock.patch.object(ic, "which", lambda n: "/usr/bin/incus"):
        ic._SLOW.clear()
        result = asyncio.run(ic.collect_incus(dict(NODE))).as_dict()
    ic._SLOW.clear()
    return result


class ErrorArraysAreNotData(unittest.TestCase):
    def test_state_error_array_leaves_numbers_unset(self):
        out = _collect({"list": (0, LIST_OK, ""), "state": (0, ERROR_ARRAY, ""),
                        "snapshot": (0, ERROR_ARRAY, ""), "info": (0, ERROR_ARRAY, "")})
        self.assertNotIn("AttributeError", json.dumps(out))
        inst = out["data"]["instances"][0]
        self.assertIsNone(inst["memory_usage_bytes"])
        self.assertIsNone(inst["cpu_seconds"])
        self.assertEqual(inst["snapshots"], 0,
                         "an incus error array must not be counted as a snapshot")
        self.assertEqual(inst["snapshot_names"], [])

    def test_real_snapshots_are_still_counted(self):
        out = _collect({"list": (0, LIST_OK, ""), "state": (0, STATE_OK, ""),
                        "snapshot": (0, SNAPS_OK, ""), "info": (0, INFO_OK, "")})
        inst = out["data"]["instances"][0]
        self.assertEqual(inst["snapshots"], 2)
        self.assertEqual(inst["snapshot_names"], ["snap-1", "snap-2"])
        self.assertEqual(inst["memory_usage_bytes"], 1024)
        self.assertEqual(inst["gpu_devices"], ["gpu0"])

    def test_malformed_inventory_is_an_error_not_zero_instances(self):
        out = _collect({"list": (0, json.dumps({"metadata": {}}), "")})
        self.assertNotEqual(out["status"], "ok")
        self.assertEqual(out["data"]["instances"], [])

    def test_snapshot_rows_that_are_not_objects_are_ignored(self):
        junk = json.dumps([{"name": "real"}, "junk", None, {"nope": 1}])
        out = _collect({"list": (0, LIST_OK, ""), "state": (0, STATE_OK, ""),
                        "snapshot": (0, junk, ""), "info": (0, INFO_OK, "")})
        inst = out["data"]["instances"][0]
        self.assertEqual(inst["snapshots"], 1)
        self.assertEqual(inst["snapshot_names"], ["real"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
