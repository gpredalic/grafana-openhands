"""What host-agent.py reports when it actually runs on Blackwell.

The dashboard's `test-node` card is currently `mode: local`, so it
shows this container: AMD EPYC 7401P, no GPUs (`nvidia-smi failed`). Real
Blackwell numbers only arrive when the stdlib agent runs on the box itself, so
the agent's own hardware paths have to be right *before* anyone registers it.

These tests feed the agent the output formats its tools document (CSV rows from
`nvidia-smi --format=csv,noheader,nounits`, `zpool list -H -o …`, lm-sensors
`-j`) and assert the payload shape the collector expects. The fixtures are
input shapes, not measurements of the real machine: nothing here claims Blackwell
has these values, only that the parser reads them correctly.

The extended nvidia-smi query was mapped positionally and started one column off
at clocks.sm — fan.speed sits between power.limit and clocks.sm — so the agent
would have published a fan percentage as an SM clock and the driver version as a
max clock. That is what the first test class pins.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import importlib.util
import json
import pathlib
import sys
import unittest
from unittest import mock

BACKEND = pathlib.Path(__file__).resolve().parents[2] / "backend"
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

AGENT = BACKEND / "agent" / "host-agent.py"

# Four GPUs, as `--format=csv,noheader,nounits` emits them: one line per GPU,
# "index, name, temp, util, memUsed, memTotal, power, fan".
SMI_SIMPLE = "\n".join([
    "0, FIXTURE-GPU-MODEL, 32, 0, 1284, 97871, 42.9, 29",
    "1, FIXTURE-GPU-MODEL, 31, 0, 4, 97871, 39.5, 27",
    "2, FIXTURE-GPU-MODEL, 33, 100, 61148, 97871, 512.4, 61",
    "3, FIXTURE-GPU-MODEL, 34, 100, 60980, 97871, 498.1, 58",
])

# index, uuid, temperature.gpu, temperature.memory, utilization.gpu, memory.used,
# memory.total, power.draw, power.limit, fan.speed, clocks.sm, clocks.max.sm,
# driver_version, pcie.link.gen.current, pcie.link.width.current
SMI_WIDE = "\n".join([
    "0, GPU-00000000-0000-0000-0000-0000000000a1, 32, 34, 0, 1284, 97871, 42.9, 600.00,"
    " 29, 1005, 2999, 570.172.08, 5, 16",
    "1, GPU-00000000-0000-0000-0000-0000000000a2, 31, 33, 0, 4, 97871, 39.5, 600.00,"
    " 27, 1005, 2999, 570.172.08, 5, 16",
    "2, GPU-00000000-0000-0000-0000-0000000000a3, 33, 36, 100, 61148, 97871, 512.4, 600.00,"
    " 61, 2572, 2999, 570.172.08, 5, 16",
    "3, GPU-00000000-0000-0000-0000-0000000000a4, 34, 37, 100, 60980, 97871, 498.1, 600.00,"
    " 58, 2565, 2999, 570.172.08, 5, 16",
])

ZPOOL_LIST = (
    "nvme-zfs\tONLINE\t7.75T\t6.10T\t1.65T\t78%\t12%\t0\n"
    "bpool\tONLINE\t2.00G\t1.10G\t900M\t54%\t16%\t0\n"
)

INCUS_LIST = json.dumps([
    {"name": "ai-dev", "status": "Running", "type": "virtual-machine",
     "architecture": "x86_64", "project": "default",
     "network": {"address": [{"family": "4", "address": "192.168.50.121/24"}]}},
    {"name": "vibe-workspace", "status": "Stopped", "type": "virtual-machine",
     "architecture": "x86_64", "project": "default", "network": {}},
])
INCUS_STATE = json.dumps({"cpu": {"usage": 1234567890},
                          "memory": {"usage": 17179869184},
                          "disk": {"read_bytes": 10, "write_bytes": 20},
                          "network": {"rx_bytes": 30, "tx_bytes": 40}})
INCUS_INFO = json.dumps({"config": {"limits.memory": "64GiB", "limits.cpu": "16"},
                         "image": {"fingerprint": "abc123"},
                         "devices": {"gpu0": {"type": "gpu"}, "root": {"type": "disk"}}})
INCUS_SNAPS = json.dumps([{"name": "snap-1"}, {"name": "snap-2"}])

# The key names here are the ones *both* parsers in this repo read
# (`readings["temp"] / ["temp_high"] / ["temp_max"]` in
# app/collectors/thermals.py and in host-agent.py). lm-sensors itself could not
# be run here (no `sensors` binary in this sandbox, upstream source unreachable),
# so this fixture is a shape contract between the collector and the agent, not a
# captured real reading — the point being that the two must never disagree.
SENSORS_JSON = json.dumps({
    "k10temp-pci-00c3": {"Tctl": {"temp": 45.2, "temp_high": 80.0, "temp_max": None},
                         "Tdie": {"temp": 43.0, "temp_high": None, "temp_max": 90.0}},
    "nvme-pci-0100": {"Composite": {"temp": 39.2, "temp_high": None, "temp_max": 89.5}},
    "w8997d-pci-00c4": {"NotASensor": "just a string"},
})


def _load_agent(name="wp_agent_test"):
    spec = importlib.util.spec_from_file_location(name, AGENT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


class NvidiaCounters(unittest.TestCase):
    """4 GPUs, each with the extended fields in the right slots."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_agent()

    def _collect(self):
        def fake_run(cmd, timeout=4.0, env=None):
            joined = " ".join(cmd)
            if "temperature.memory" in joined:
                return 0, SMI_WIDE, ""
            if "--query-compute-apps" in joined:
                return 0, "", "N/A"
            if "nvidia-smi" in joined:
                return 0, SMI_SIMPLE, ""
            return 127, "", f"{cmd[0]}: command not found"

        with mock.patch.object(self.mod, "has", lambda tool: tool == "nvidia-smi"), \
             mock.patch.object(self.mod, "run", fake_run):
            return self.mod.collect_gpus({})

    def test_four_gpus_are_reported(self):
        out = self._collect()
        self.assertEqual(out["status"], "ok", out["message"])
        self.assertEqual(out["source"], "nvidia-smi")
        gpus = out["data"]["gpus"]
        self.assertEqual(len(gpus), 4, "all four GPUs must appear")
        self.assertEqual(out["data"]["count"], 4)
        self.assertEqual([g["index"] for g in gpus], [0, 1, 2, 3])
        for g in gpus:
            self.assertEqual(g["name"], "FIXTURE-GPU-MODEL")
            self.assertIsNotNone(g["temp_c"])
            self.assertIsNotNone(g["power_w"])

    def test_extended_fields_land_in_the_right_columns(self):
        gpus = {g["index"]: g for g in self._collect()["data"]["gpus"]}
        g2 = gpus[2]
        self.assertEqual(g2["sm_clock_mhz"], 2572.0)
        self.assertEqual(g2["sm_clock_max_mhz"], 2999.0)
        self.assertEqual(g2["power_limit_w"], 600.0)
        self.assertEqual(g2["driver_version"], "570.172.08")
        self.assertEqual(g2["pcie_gen"], 5.0)
        self.assertEqual(g2["pcie_width"], 16.0)
        self.assertEqual(g2["mem_temp_c"], 36.0)
        self.assertEqual(g2["uuid"], "GPU-00000000-0000-0000-0000-0000000000a3")
        self.assertEqual(g2["fan_percent"], 61.0)
        # the regression: mapped positionally from power.limit onward, a clock
        # held the fan speed and the max clock held the driver version string
        self.assertNotEqual(g2["sm_clock_mhz"], 61.0)
        self.assertIsInstance(g2["sm_clock_max_mhz"], float)

    def test_aggregate_totals_match_the_four_cards(self):
        out = self._collect()["data"]
        self.assertEqual(out["total_power_w"], round(42.9 + 39.5 + 512.4 + 498.1, 1))
        self.assertEqual(out["max_temp_c"], 34)
        self.assertEqual(out["avg_util_percent"], 50.0)
        for g in out["gpus"]:
            self.assertEqual(round(g["mem_percent"], 1),
                             round(100.0 * g["mem_used_mib"] / g["mem_total_mib"], 1))

    def test_payload_shape_matches_the_series_keys(self):
        """orchestrator._iter_series reads index/temp_c/util_percent/power_w/…"""
        gpus = self._collect()["data"]["gpus"]
        for key in ("index", "temp_c", "util_percent", "power_w", "mem_used_mib",
                    "mem_percent", "fan_percent", "name"):
            self.assertIn(key, gpus[0], f"gpu series key {key} missing from the agent payload")

    def test_no_gpu_is_reported_as_unavailable_not_zero_gpus(self):
        with mock.patch.object(self.mod, "has", lambda tool: False), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            out = self.mod.collect_gpus({})
        self.assertEqual(out["status"], "unavailable")
        self.assertEqual(out["data"]["gpus"], [])
        self.assertIn("nvidia-smi not installed", out["message"])


class ZfsPools(unittest.TestCase):
    """The `nvme-zfs` pool has to reach the dashboard as a pool, not a warning."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_agent()

    def test_pools_parsed_from_zpool_list(self):
        warnings: list[str] = []

        def fake_run(cmd, timeout=4.0, env=None):
            if cmd[0] == "zpool" and "list" in cmd:
                return 0, ZPOOL_LIST, ""
            if cmd[0] == "zpool" and "status" in cmd:
                return 0, "", ""
            if cmd[0] == "zfs":
                return 0, "nvme-zfs\tfilesystem\t6.1T\t1.6T\t1.0T\t/srv/nvme-zfs\tONLINE", ""
            return 127, "", f"{cmd[0]}: command not found"

        with mock.patch.object(self.mod, "has", lambda t: t in ("zpool", "zfs")), \
             mock.patch.object(self.mod, "run", fake_run), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            zfs = self.mod.collect_zfs({}, warnings)

        self.assertEqual(warnings, [], "a healthy pool must not raise warnings")
        names = {p["name"]: p for p in zfs["pools"]}
        self.assertIn("nvme-zfs", names)
        pool = names["nvme-zfs"]
        self.assertEqual(pool["health"], "ONLINE")
        self.assertEqual(pool["cap"], "78%")
        self.assertEqual(pool["frag"], "12%")
        self.assertEqual(zfs["source"], "zpool list -H")
        # the orchestrator builds zfs.<pool>.cap series by stripping '%'
        for field in ("cap", "frag"):
            self.assertIsInstance(float(str(pool[field]).strip().rstrip("%")), float)

    def test_missing_zfs_invents_nothing(self):
        with mock.patch.object(self.mod, "has", lambda t: False), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            zfs = self.mod.collect_zfs({}, [])
        self.assertEqual(zfs["pools"], [])
        self.assertEqual(zfs["source"], "")

    def test_unsupported_errors_property_does_not_discard_capacity(self):
        """ZFS 2.3+ (NixOS) rejects `errors` in `zpool list -o`, which used to
        fail the whole query and leave size/alloc/free/cap/frag empty on zroot.

        The primary query must ask only for the standard properties; the errors
        column is fetched separately and its failure tolerated.
        """
        warnings: list[str] = []
        calls: list[list[str]] = []
        standard = "zroot\tONLINE\t7.75T\t6.10T\t1.65T\t78%\t12%\n"

        def fake_run(cmd, timeout=4.0, env=None):
            calls.append(list(cmd))
            if cmd[0] == "zpool" and "list" in cmd:
                props = cmd[cmd.index("-o") + 1]
                if "errors" in props:
                    # ZFS 2.3+: "cannot list non-existent property 'errors'"
                    return 1, "", "cannot list non-existent property 'errors'"
                return 0, standard, ""
            if cmd[0] == "zpool" and "status" in cmd:
                return 0, "", ""
            return 127, "", f"{cmd[0]}: command not found"

        with mock.patch.object(self.mod, "has", lambda t: t in ("zpool", "zfs")), \
             mock.patch.object(self.mod, "run", fake_run), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            zfs = self.mod.collect_zfs({}, warnings)

        self.assertEqual(warnings, [], "a healthy pool must not raise warnings")
        self.assertEqual(zfs["source"], "zpool list -H")
        pool = zfs["pools"][0]
        self.assertEqual(pool["name"], "zroot")
        self.assertEqual(pool["health"], "ONLINE")
        # the regression: capacity fields were empty strings from the kstat
        # fallback because the errors property killed the primary query
        self.assertEqual(pool["size"], "7.75T")
        self.assertEqual(pool["alloc"], "6.10T")
        self.assertEqual(pool["free"], "1.65T")
        self.assertEqual(pool["cap"], "78%")
        self.assertEqual(pool["frag"], "12%")
        # the primary query must no longer request `errors`
        primary = [c for c in calls if "list" in c and "-o" in c][0]
        self.assertNotIn("errors", primary[primary.index("-o") + 1])

    def test_separate_errors_fetch_is_tolerated_when_it_fails(self):
        warnings: list[str] = []

        def fake_run(cmd, timeout=4.0, env=None):
            if cmd[0] == "zpool" and "list" in cmd:
                props = cmd[cmd.index("-o") + 1]
                if "errors" in props:
                    return 1, "", "cannot list non-existent property 'errors'"
                return 0, "zroot\tONLINE\t7.75T\t6.10T\t1.65T\t78%\t12%\n", ""
            if cmd[0] == "zpool" and "status" in cmd:
                return 0, "", ""
            return 127, "", f"{cmd[0]}: command not found"

        with mock.patch.object(self.mod, "has", lambda t: t in ("zpool", "zfs")), \
             mock.patch.object(self.mod, "run", fake_run), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            zfs = self.mod.collect_zfs({}, warnings)

        self.assertEqual(warnings, [])
        pool = zfs["pools"][0]
        self.assertEqual(pool["cap"], "78%", "capacity must survive a failed errors fetch")
        # the errors column is simply absent when its fetch fails — the UI
        # renders nothing for a missing value, which is honest
        self.assertNotIn("errors", pool)

    def test_errors_column_lands_when_supported(self):
        warnings: list[str] = []

        def fake_run(cmd, timeout=4.0, env=None):
            if cmd[0] == "zpool" and "list" in cmd:
                props = cmd[cmd.index("-o") + 1]
                if "errors" in props:
                    return 0, "zroot\t0\n", ""
                return 0, "zroot\tONLINE\t7.75T\t6.10T\t1.65T\t78%\t12%\n", ""
            if cmd[0] == "zpool" and "status" in cmd:
                return 0, "", ""
            return 127, "", f"{cmd[0]}: command not found"

        with mock.patch.object(self.mod, "has", lambda t: t in ("zpool", "zfs")), \
             mock.patch.object(self.mod, "run", fake_run), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            zfs = self.mod.collect_zfs({}, warnings)

        self.assertEqual(warnings, [])
        self.assertEqual(zfs["pools"][0]["errors"], "0")


class IncusInstances(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mod = _load_agent()

    def test_instances_state_limits_and_gpu_passthrough(self):
        def fake_run(cmd, timeout=4.0, env=None):
            joined = " ".join(cmd)
            if "snapshot" in joined:
                return 0, INCUS_SNAPS, ""
            if "info" in joined:
                return 0, INCUS_INFO, ""
            if "state" in joined:
                return 0, INCUS_STATE, ""
            if "list" in joined:
                return 0, INCUS_LIST, ""
            return 1, "", "incus: unknown"

        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run", fake_run):
            out = self.mod.collect_incus({})

        self.assertEqual(out["status"], "ok", out["message"])
        by_name = {i["name"]: i for i in out["data"]["instances"]}
        self.assertEqual(set(by_name), {"ai-dev", "vibe-workspace"})
        ai = by_name["ai-dev"]
        self.assertEqual(ai["status"], "RUNNING")
        self.assertEqual(ai["memory_usage_bytes"], 17179869184)
        self.assertEqual(ai["cpu_seconds"], 1234567890)
        self.assertEqual(ai["limits_memory"], "64GiB")
        self.assertEqual(ai["gpu_devices"], ["gpu0"])
        self.assertEqual(ai["ipv4"], ["192.168.50.121/24"])
        self.assertEqual(ai["snapshots"], 2)
        summary = out["data"]["summary"]
        self.assertEqual(summary["total"], 2)
        self.assertEqual(summary["running"], 1)
        self.assertEqual(summary["virtual_machines"], 2)

    def test_incus_error_payload_does_not_crash_the_section(self):
        """`incus query` answers failures with a JSON ARRAY, not an object.

        The agent used to call .get() straight on the parsed result — the same
        AttributeError class that broke the services card — so one stopped
        instance or a permissions error would have killed the whole Incus
        section instead of leaving that instance's numbers null.
        """
        def fake_run(cmd, timeout=4.0, env=None):
            joined = " ".join(cmd)
            # incus writes its error envelope to stdout as a JSON array; whether
            # the exit code is 0 depends on the call, and rc=0 with an array body
            # is the shape that used to take the whole section down.
            if "state" in joined:
                return 0, json.dumps([{"type": "error", "code": 403,
                                       "message": "not authorized"}]), ""
            if "snapshot" in joined:
                return 0, json.dumps([{"type": "error", "code": 404}]), ""
            if "info" in joined:
                return 0, json.dumps([{"type": "error", "code": 404}]), ""
            if "list" in joined:
                return 0, INCUS_LIST, ""
            return 1, "", "incus: unknown"

        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run", fake_run):
            out = self.mod.collect_incus({})
        self.assertEqual(out["status"], "ok", out["message"])
        self.assertNotIn("AttributeError", json.dumps(out))
        for inst in out["data"]["instances"]:
            self.assertIsNone(inst["memory_usage_bytes"],
                              "a failed state query must leave the numbers unset")
            self.assertEqual(inst["snapshots"], 0)

    def test_incus_list_returning_a_non_list_is_an_honest_error(self):
        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, json.dumps({"metadata": {}}), "")):
            out = self.mod.collect_incus({})
        self.assertEqual(out["status"], "error")
        self.assertEqual(out["data"]["instances"], [])

    def test_incus_series_keys_match_the_orchestrator(self):
        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, INCUS_LIST, "")):
            out = self.mod.collect_incus({})
        for inst in out["data"]["instances"]:
            for key in ("name", "memory_usage_bytes", "cpu_seconds"):
                self.assertIn(key, inst)


class Thermals(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mod = _load_agent()

    def test_lm_sensors_output_is_classified(self):
        def fake_run(cmd, timeout=4.0, env=None):
            return (0, SENSORS_JSON, "") if "-j" in cmd else (1, "", "sensors: nope")
        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run", fake_run), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            out = self.mod.collect_thermals({})
        self.assertEqual(out["status"], "ok", out["message"])
        cats = set(out["data"]["peaks"])
        self.assertIn("cpu_package", cats)   # k10temp Tctl
        self.assertIn("nvme", cats)          # nvme Composite
        self.assertEqual(out["data"]["peaks"]["cpu_package"], 45.2)
        # a body that is not a sensor dict ("NotASensor": "just a string") must
        # be skipped, not crash the section
        self.assertNotIn("other", out["data"]["grouped"])

    def test_agent_and_collector_agree_on_the_same_sensors_payload(self):
        """Two parsers, one contract: the agent may not drift from the collector.

        If they disagree, the same host shows different thermals depending on
        whether it is measured in-process or reported by the agent — and the
        `measured on <hostname>` honesty the UI depends on loses its meaning.
        """
        from app.collectors import thermals as tc
        import asyncio

        async def exec_on(node, cmd, timeout=3.5):
            return (0, SENSORS_JSON, "") if "-j" in cmd else (1, "", "sensors: nope")

        node = {"id": "parity", "host": "127.0.0.1", "mode": "local"}
        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, SENSORS_JSON, "")), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False), \
             mock.patch.object(tc, "exec_on", exec_on), \
             mock.patch.object(tc, "which", lambda n: "/usr/bin/sensors"), \
             mock.patch.object(tc.os.path, "isdir", lambda p: False):
            agent_out = self.mod.collect_thermals({})
            collector_out = asyncio.run(tc.collect_thermals(node)).as_dict()
        agent = {(s["chip"], s["label"], s["temp_c"]) for s in agent_out["data"]["sensors"]}
        coll = {(s["chip"], s["label"], s["temp_c"]) for s in collector_out["data"]["sensors"]}
        self.assertTrue(agent, "the agent read no sensors at all")
        self.assertEqual(agent, coll)

    def test_a_non_dict_sensor_body_is_skipped_not_fatal(self):
        """lm-sensors nests a plain string under a chip on some kernels."""
        payload = json.dumps({"acpitz-virtual-0": {"temp1": "not-a-dict"},
                              "k10temp-pci-00c3": {"Tctl": {"temp": 44.0}}})
        with mock.patch.object(self.mod, "has", lambda t: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, payload, "")), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            out = self.mod.collect_thermals({})
        self.assertEqual(out["status"], "ok", out["message"])
        self.assertNotIn("AttributeError", json.dumps(out))
        self.assertEqual([s["chip"] for s in out["data"]["sensors"]], ["k10temp-pci-00c3"])

    def test_no_sensors_is_reported_honestly(self):
        with mock.patch.object(self.mod, "has", lambda t: False), \
             mock.patch.object(self.mod.os.path, "isdir", lambda p: False):
            out = self.mod.collect_thermals({})
        self.assertEqual(out["status"], "unavailable")
        self.assertEqual(out["data"]["sensors"], [])
        self.assertIn("lm-sensors", out["message"])


class AgentIdentitySurface(unittest.TestCase):
    """The agent must stay a single stdlib file and still name its own host."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_agent()

    def test_snapshot_carries_the_measured_hostname_and_transport(self):
        class Args:
            node_id = "test-node"
            server = ""
            token = ""
            interval = 1.5
            port = 8091
            agent_host = "127.0.0.1"
            bmc_host = bmc_user = bmc_password = ""
            bmc_interface = "lanplus"
            redfish_url = redfish_user = redfish_password = ""
            pin = "incus,docker"
            no_serve = True

        agent = self.mod.Agent(Args())
        snap = agent.collect()
        hostname = self.mod.socket.gethostname()
        self.assertEqual(snap["agent"]["hostname"], hostname)
        system = snap["sections"]["system"]
        self.assertEqual(system["status"], "ok", system.get("message"))
        self.assertEqual(system["data"]["transport"], f"agent:{hostname}")
        self.assertEqual(system["data"]["hostname"], hostname,
                         "the payload must name the box the agent ran on")

    def test_sections_cover_every_card_the_dashboard_draws(self):
        self.assertEqual(self.mod.SECTIONS,
                         ("system", "thermals", "gpus", "bmc", "incus", "services"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
