"""The services card crashed on the payload `systemctl --output=json` really sends.

Live on test-node: the services section was `error` with
`AttributeError: 'list' object has no attribute 'get'`.

Cause: the collector assumed `{"units": […]}`. systemd >= 254 dumps the *table*
instead — a top-level ARRAY of row objects keyed by the mangled column headers
(`table_to_json_regular` in src/shared/format-table.c) — so the `.get("units",
payload …)` default handed a list straight to `_normalise_unit`, which called
`.get()` on it.

These tests pin the shapes the collector can meet (array of rows, the
`{"units": […]}` dict, and genuinely malformed JSON) and require the last one to
be reported honestly instead of raising: a section that says `error` with a
reason beats a traceback swallowed into a partial dict.
"""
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

from app.collectors import services as svc  # noqa: E402

# Exactly what `systemctl list-units --type=service --all --output=json` prints on
# systemd 25x: one object per row keyed by the mangled table headers, including a
# leading "" glyph column on some rows.
ARRAY_ROWS = [
    {"": "●", "unit": "ssh.service", "load": "loaded", "active": "active",
     "sub": "running", "description": "OpenBSD secure shell daemon"},
    {"": " ", "unit": "docker.service", "load": "loaded", "active": "active",
     "sub": "running", "description": "Docker Application Container Engine"},
    {"unit": "wp-collector.service", "load": "loaded", "active": "failed",
     "sub": "failed", "description": "Workstation Pulse collector"},
]

# The other shape in the wild: long property names under "units".
UNITS_DICT = {"units": [
    {"id": "incus.service", "load_state": "loaded", "active_state": "active",
     "sub_state": "running", "description": "Incus - daemon", "unit_file_state": "enabled",
     "main_pid": "4021", "memory_current": "134217728", "n_restarts": "0"},
]}

LOCAL_NODE = {"id": "test-node", "name": "test-node",
              "host": "127.0.0.1", "mode": "local", "enabled": 1}


def _fake_exec(json_out, table_out=None, json_err="", rc=0):
    """Stand in for the transport: answer the --output=json call, then the table call."""
    calls: list[list[str]] = []

    async def exec_on(node, cmd, timeout=3.5):
        calls.append(list(cmd))
        if "--output=json" in cmd:
            return rc, json_out, json_err
        if table_out is None:
            return 1, "", "systemctl: table output unavailable"
        return 0, table_out, ""

    return exec_on, calls


def _collect(exec_on, node=None, pinned=()):
    with mock.patch.object(svc, "exec_on", exec_on):
        result = asyncio.run(svc.collect_services(node or dict(LOCAL_NODE), list(pinned)))
    return result.as_dict()


class ArrayShapeIsTheRealOne(unittest.TestCase):
    """The regression: an array of rows must parse, not raise."""

    def test_array_of_rows_parses_into_units(self):
        exec_on, _ = _fake_exec(json.dumps(ARRAY_ROWS))
        out = _collect(exec_on, pinned=["docker"])
        self.assertEqual(out["status"], "ok", out["message"])
        self.assertEqual(out["source"], "systemctl")
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertEqual(sorted(by_id), ["docker.service", "ssh.service",
                                         "wp-collector.service"])
        self.assertEqual(by_id["ssh.service"]["load_state"], "loaded")
        self.assertEqual(by_id["ssh.service"]["active_state"], "active")
        self.assertEqual(by_id["ssh.service"]["sub_state"], "running")
        self.assertEqual(by_id["ssh.service"]["description"], "OpenBSD secure shell daemon")
        # name strips .service; the "" glyph column must not become a field
        self.assertEqual(by_id["ssh.service"]["name"], "ssh")
        self.assertNotIn("", by_id["ssh.service"])
        # summary counts derive from the parsed rows, not from a guess
        self.assertEqual(out["data"]["summary"]["total"], 3)
        self.assertEqual(out["data"]["summary"]["active"], 2)
        self.assertEqual(out["data"]["summary"]["failed"], 1)

    def test_pinned_units_survive_the_array_shape(self):
        exec_on, _ = _fake_exec(json.dumps(ARRAY_ROWS))
        out = _collect(exec_on, pinned=["docker", "wp-collector"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertTrue(by_id["docker.service"]["pinned"])
        self.assertTrue(by_id["wp-collector.service"]["pinned"])
        self.assertFalse(by_id["ssh.service"]["pinned"])
        self.assertEqual(out["data"]["summary"]["pinned"],
                         ["docker.service", "wp-collector.service"])
        # pinned first, then id order — the drawer's sort contract
        self.assertEqual([s["id"] for s in out["data"]["services"]],
                         ["docker.service", "wp-collector.service", "ssh.service"])

    def test_pinned_rows_are_enriched_by_systemctl_show(self):
        """`list-units` JSON carries no MainPID/MemoryCurrent; `systemctl show` does."""
        show_out = ("docker.service\nMainPID=900\nMemoryCurrent=805306368\n"
                    "NRestarts=1\nActiveState=active\nSubState=running\n")
        calls: list[list[str]] = []

        async def exec_on(node, cmd, timeout=3.5):
            calls.append(list(cmd))
            if "show" in cmd:
                return 0, show_out, ""
            if "--output=json" in cmd:
                return 0, json.dumps(ARRAY_ROWS), ""
            return 1, "", "no table"

        out = _collect(exec_on, pinned=["docker"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertTrue(any("show" in c for c in calls),
                        "pinned units must be enriched with systemctl show")
        self.assertEqual(by_id["docker.service"]["memory_bytes"], 805306368)
        self.assertEqual(by_id["docker.service"]["main_pid"], 900)
        self.assertEqual(by_id["docker.service"]["n_restarts"], 1)
        # an unpinned row must not gain values it did not report
        self.assertIsNone(by_id["ssh.service"]["memory_bytes"])


class BackendMemorySentinelIsUnset(unittest.TestCase):
    """The backend collector (agent_poll nodes) parses MemoryCurrent the same way.

    systemd emits MemoryCurrent unsigned: a unit without cgroup accounting yields
    18446744073709551615 (the u64 wrap of -1). A bare `>= 0` check accepts it and
    the card would show ~1.8e19 bytes. Only 0 <= n < 2**63 is real; 0 stays 0.
    """

    def test_mem_bytes_guard(self):
        sentinel = 18446744073709551615  # u64 wrap of -1
        self.assertIsNone(svc._mem_bytes(sentinel))
        self.assertIsNone(svc._mem_bytes(str(sentinel)))
        self.assertIsNone(svc._mem_bytes("[not set]"))
        self.assertIsNone(svc._mem_bytes(-1))
        self.assertIsNone(svc._mem_bytes(None))
        self.assertEqual(svc._mem_bytes(0), 0, "0 is a real measurement, not unset")
        self.assertEqual(svc._mem_bytes("134217728"), 134217728)
        self.assertEqual(svc._mem_bytes(2 ** 63 - 1), 2 ** 63 - 1, "largest real value lands")

    def test_sentinel_via_systemctl_show_is_null(self):
        """A pinned unit whose show reports the sentinel must not gain ~1.8e19 bytes."""
        show_out = ("docker.service\nMainPID=900\nMemoryCurrent=18446744073709551615\n"
                    "NRestarts=1\nActiveState=active\nSubState=running\n")

        async def exec_on(node, cmd, timeout=3.5):
            if "show" in cmd:
                return 0, show_out, ""
            if "--output=json" in cmd:
                return 0, json.dumps(ARRAY_ROWS), ""
            return 1, "", "no table"

        out = _collect(exec_on, pinned=["docker"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertIsNone(by_id["docker.service"]["memory_bytes"],
                          "the u64 wrap of -1 must be treated as unset, not ~1.8e19 bytes")
        # the rest of the row still enriches
        self.assertEqual(by_id["docker.service"]["main_pid"], 900)
        self.assertEqual(by_id["docker.service"]["n_restarts"], 1)

    def test_zero_memory_via_systemctl_show_stays_zero(self):
        show_out = ("docker.service\nMainPID=900\nMemoryCurrent=0\n"
                    "NRestarts=1\nActiveState=active\nSubState=running\n")

        async def exec_on(node, cmd, timeout=3.5):
            if "show" in cmd:
                return 0, show_out, ""
            if "--output=json" in cmd:
                return 0, json.dumps(ARRAY_ROWS), ""
            return 1, "", "no table"

        out = _collect(exec_on, pinned=["docker"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertEqual(by_id["docker.service"]["memory_bytes"], 0,
                         "MemoryCurrent=0 is a real measurement, not unset")


class OtherShapes(unittest.TestCase):
    def test_units_dict_still_parses(self):
        exec_on, _ = _fake_exec(json.dumps(UNITS_DICT))
        out = _collect(exec_on, pinned=["incus"])
        self.assertEqual(out["status"], "ok")
        unit = out["data"]["services"][0]
        self.assertEqual(unit["id"], "incus.service")
        self.assertEqual(unit["load_state"], "loaded")
        self.assertEqual(unit["active_state"], "active")
        self.assertEqual(unit["sub_state"], "running")
        self.assertEqual(unit["memory_bytes"], 134217728)
        self.assertEqual(unit["main_pid"], 4021)
        self.assertEqual(unit["unit_file_state"], "enabled")

    def test_empty_array_falls_back_to_the_table_parse(self):
        """`[]` parses but yields nothing: do not report an empty fleet as truth."""
        exec_on, calls = _fake_exec("[]", table_out=(
            "UNIT               LOAD   ACTIVE SUB    DESCRIPTION\n"
            "getty@tty1.service loaded active running Getty on tty1\n"))
        out = _collect(exec_on)
        self.assertEqual(out["status"], "ok")
        self.assertEqual([s["id"] for s in out["data"]["services"]], ["getty@tty1.service"])
        self.assertTrue(any("--output=json" in c for c in calls))
        self.assertTrue(any("--output=json" not in c for c in calls),
                        "the table parse is the fallback for a shape we cannot use")

    def test_rows_of_junk_report_error_not_a_crash(self):
        exec_on, _ = _fake_exec("[1, 2, \"three\"]")
        out = _collect(exec_on)
        self.assertEqual(out["status"], "error")
        self.assertEqual(out["data"]["services"], [], "no invented services")
        self.assertIn("systemctl", out["message"])

    def test_non_json_output_reports_error(self):
        async def exec_on(node, cmd, timeout=3.5):
            return 0, "not json at all", ""
        out = _collect(exec_on)
        self.assertEqual(out["status"], "error")
        self.assertEqual(out["data"]["services"], [])

    def test_row_that_is_not_an_object_is_ignored_not_fatal(self):
        payload = json.dumps([{"unit": "ok.service", "load": "loaded",
                               "active": "active", "sub": "running"},
                              "junk", None, 5])
        exec_on, _ = _fake_exec(payload)
        out = _collect(exec_on)
        self.assertEqual(out["status"], "ok")
        self.assertEqual([s["id"] for s in out["data"]["services"]], ["ok.service"])


class ProcessFallbackStaysHonest(unittest.TestCase):
    """No systemd as PID 1 (a container): the card says so and shows processes."""

    def test_fallback_reports_process_mode_with_a_note(self):
        async def exec_on(node, cmd, timeout=3.5):
            return 1, "", ("System has not been booted with systemd as init system (PID 1). "
                           "Can't operate.")
        out = _collect(exec_on)
        self.assertEqual(out["status"], "ok")
        self.assertEqual(out["data"]["mode"], "process")
        self.assertEqual(out["source"], "psutil")
        self.assertIn("not PID 1", out["message"])
        for s in out["data"]["services"]:
            self.assertEqual(s["source"], "process")
        # a `bash` running in this container is not a unit called bash.service
        names = {s["id"] for s in out["data"]["services"]}
        self.assertNotIn("bash.service", names)

    def test_ssh_mode_runs_systemctl_through_the_ssh_client(self):
        """Patch one layer lower than exec_on so the ssh wrapping is exercised."""
        node = {"id": "remote", "host": "10.0.0.5", "mode": "ssh", "ssh_user": "root"}
        sent: list[list[str]] = []

        async def run(cmd, timeout=3.5):
            sent.append(list(cmd))
            # over ssh the remote commandline is one quoted argv element
            if "--output=json" in " ".join(cmd):
                return 0, json.dumps(ARRAY_ROWS), ""
            return 1, "", "no table"

        with mock.patch("app.collectors.transport.run", run):
            out = asyncio.run(svc.collect_services(node, ["docker"])).as_dict()
        self.assertEqual(out["status"], "ok")
        self.assertEqual(out["data"]["mode"], "systemd")
        self.assertEqual(sent[0][0], "ssh", "ssh nodes must run systemctl remotely")
        self.assertTrue(any("10.0.0.5" in part for part in sent[0]), sent[0])
        self.assertEqual(out["data"]["transport"], "ssh:root@10.0.0.5")


class UnitRowsNeverRaise(unittest.TestCase):
    """`_unit_rows` is the parser boundary: any payload returns a row list."""

    def test_shapes(self):
        for payload in (None, 5, "string", [], {}, {"units": None}, {"units": {}},
                        [{}], [{"unit": None}]):
            with self.subTest(payload=str(payload)[:24]):
                self.assertIsInstance(svc._unit_rows(payload), list)


class HostAgentParsesTheSameShape(unittest.TestCase):
    """host-agent.py carried the identical line, and it runs on Blackwell itself.

    A fixed collector plus an unfixed agent still shows a broken services card —
    this time an `error: AttributeError` reported by the agent rather than a
    Python traceback in the scheduler.
    """

    @classmethod
    def setUpClass(cls):
        import importlib.util
        import pathlib
        agent = pathlib.Path(BACKEND) / "agent" / "host-agent.py"
        spec = importlib.util.spec_from_file_location("wp_agent_services_shape", agent)
        assert spec and spec.loader
        cls.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.mod)

    def test_agent_unit_rows_accept_array_and_dict(self):
        rows = self.mod._unit_rows(json.loads(json.dumps(ARRAY_ROWS)))
        self.assertEqual([r["id"] for r in rows],
                         ["ssh.service", "docker.service", "wp-collector.service"])
        self.assertEqual(rows[0]["active_state"], "active")
        dict_rows = self.mod._unit_rows(UNITS_DICT)
        self.assertEqual(dict_rows[0]["id"], "incus.service")
        self.assertEqual(dict_rows[0]["load_state"], "loaded")

    def test_agent_collect_services_survives_the_array_shape(self):
        with mock.patch.object(self.mod, "has", lambda tool: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, json.dumps(ARRAY_ROWS), "")):
            out = self.mod.collect_services({"pinned_services": ["docker"]})
        self.assertEqual(out["status"], "ok", out["message"])
        ids = [s["id"] for s in out["data"]["services"]]
        self.assertIn("docker.service", ids)
        self.assertNotIn("AttributeError", json.dumps(out))


class ServicesSummaryCountsOnlyRealFailures(unittest.TestCase):
    """`sub_state == "dead"` is a oneshot unit's resting state, not a failure.

    Live on test-node the summary read total 116, active 53,
    inactive 63, failed 63 — every "failed" unit was actually inactive/dead, so
    the Canvas card showed a false "63 FAILED" warn badge.
    """

    @classmethod
    def setUpClass(cls):
        import importlib.util
        import pathlib
        agent = pathlib.Path(BACKEND) / "agent" / "host-agent.py"
        spec = importlib.util.spec_from_file_location("wp_agent_services_summary", agent)
        assert spec and spec.loader
        cls.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.mod)

    def _rows(self, *specs):
        rows = []
        for unit_id, active, sub in specs:
            rows.append({"unit": unit_id, "load": "loaded", "active": active, "sub": sub,
                         "description": ""})
        return rows

    def _collect(self, rows):
        with mock.patch.object(self.mod, "has", lambda tool: True), \
             mock.patch.object(self.mod, "run",
                               lambda cmd, timeout=4.0, env=None: (0, json.dumps(rows), "")):
            return self.mod.collect_services({"pinned_services": []})

    def test_oneshot_dead_units_are_not_counted_as_failed(self):
        rows = self._rows(
            ("ssh.service", "active", "running"),
            ("docker.service", "active", "running"),
            ("systemd-tmpfiles-setup.service", "inactive", "dead"),
            ("network-online.target", "inactive", "dead"),
            ("wp-collector.service", "inactive", "dead"),
        )
        out = self._collect(rows)
        summary = out["data"]["summary"]
        self.assertEqual(summary["total"], 5)
        self.assertEqual(summary["active"], 2)
        self.assertEqual(summary["inactive"], 3)
        self.assertEqual(summary["failed"], 0,
                         "inactive/dead oneshot units must not be reported as failed")

    def test_genuinely_failed_units_are_counted(self):
        rows = self._rows(
            ("ssh.service", "active", "running"),
            ("wp-collector.service", "failed", "failed"),
            ("broken.service", "failed", "failed"),
            ("systemd-tmpfiles-setup.service", "inactive", "dead"),
        )
        out = self._collect(rows)
        summary = out["data"]["summary"]
        self.assertEqual(summary["failed"], 2)
        self.assertEqual(summary["active"], 1)
        # inactive counts every non-active unit (failed included): 4 total - 1 active
        self.assertEqual(summary["inactive"], 3)

    def test_active_state_failed_counts_even_with_an_other_sub_state(self):
        rows = self._rows(("weird.service", "failed", "auto-restart"),
                          ("ok.service", "active", "running"))
        out = self._collect(rows)
        self.assertEqual(out["data"]["summary"]["failed"], 1)


class ServicesEnrichmentLandsOnNixOs(unittest.TestCase):
    """`systemctl show` enrichment must populate PID/memory/state metadata.

    Live on test-node (NixOS, systemd 25x) every enrichment field —
    unit_file_state, main_pid, memory_bytes, n_restarts, started_at — was null
    across all 116 units. Two causes, both fixed here: the batched
    `systemctl show … id1 id2 …` form relies on systemd echoing a bare unit-name
    line before each KEY=VALUE block to attribute them, a shape not stable across
    systemd builds; and `--value` strips the `KEY=` prefix, so every output line
    fails the parser's "=" check and enrichment silently no-ops. The queries are
    one unit per call, WITHOUT `--value`, and ask for ExecMainStartTimestamp,
    which the old property list never requested.
    """

    @classmethod
    def setUpClass(cls):
        import importlib.util
        import pathlib
        agent = pathlib.Path(BACKEND) / "agent" / "host-agent.py"
        spec = importlib.util.spec_from_file_location("wp_agent_services_enrich", agent)
        assert spec and spec.loader
        cls.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.mod)

    ROWS = json.dumps([
        {"": "●", "unit": "incus-infra.service", "load": "loaded", "active": "active",
         "sub": "running", "description": "Incus infrastructure"},
        {"": " ", "unit": "getty@tty1.service", "load": "loaded", "active": "active",
         "sub": "running", "description": "Getty on tty1"},
        {"unit": "wp-collector.service", "load": "loaded", "active": "active",
         "sub": "running", "description": "Workstation Pulse collector"},
        {"unit": "systemd-tmpfiles-setup.service", "load": "loaded", "active": "inactive",
         "sub": "dead", "description": "Create volatile and removable files"},
    ])

    SHOW = {
        "incus-infra.service": ("Id=incus-infra.service\nActiveState=active\nSubState=running\n"
                                "MainPID=1421\nMemoryCurrent=134217728\nNRestarts=0\n"
                                "UnitFileState=enabled\nDescription=Incus infrastructure\n"
                                "ExecMainStartTimestamp=Mon 2026-12-14 09:12:44 UTC\n"),
        "getty@tty1.service": ("Id=getty@tty1.service\nActiveState=active\nSubState=running\n"
                               "MainPID=987\nMemoryCurrent=4194304\nNRestarts=1\n"
                               "UnitFileState=static\nDescription=Getty on tty1\n"
                               "ExecMainStartTimestamp=Mon 2026-12-14 09:12:40 UTC\n"),
        "wp-collector.service": ("Id=wp-collector.service\nActiveState=active\nSubState=running\n"
                                 "MainPID=2044\nMemoryCurrent=[not set]\nNRestarts=0\n"
                                 "UnitFileState=enabled\nDescription=Workstation Pulse collector\n"
                                 "ExecMainStartTimestamp=Mon 2026-12-14 09:12:50 UTC\n"),
        "systemd-tmpfiles-setup.service": ("Id=systemd-tmpfiles-setup.service\nActiveState=inactive\n"
                                           "SubState=dead\nMainPID=0\nMemoryCurrent=0\nNRestarts=0\n"
                                           "UnitFileState=static\nDescription=Create volatile files\n"
                                           "ExecMainStartTimestamp=\n"),
    }

    @staticmethod
    def _strip_keys(out: str) -> str:
        """What `systemctl show --value` really prints: values only, no `KEY=`.

        The fixture must be flag-sensitive: if the agent ever passes `--value`
        again, the parser's "=" guard skips every line and enrichment silently
        no-ops — exactly the live bug. Emitting value-only output here makes the
        enrichment tests fail instead of passing over the bug.
        """
        trailing_nl = out.endswith("\n")
        lines = [line.split("=", 1)[1] if "=" in line else line
                 for line in out.splitlines()]
        out = "\n".join(lines)
        return out + "\n" if trailing_nl else out

    def _collect(self, show_override=None, pinned=("incus-infra",)):
        calls: list[list[str]] = []

        def fake_run(cmd, timeout=6.0, env=None):
            calls.append(list(cmd))
            if "show" in cmd:
                unit = cmd[-1]
                if show_override is not None and unit in show_override:
                    return show_override[unit][0], show_override[unit][1], show_override[unit][2]
                out = self.SHOW.get(unit, "")
                if "--value" in cmd:
                    out = self._strip_keys(out)
                return 0, out, ""
            if "--output=json" in cmd:
                return 0, self.ROWS, ""
            return 1, "", "no"

        with mock.patch.object(self.mod, "has", lambda tool: True), \
             mock.patch.object(self.mod, "run", fake_run):
            out = self.mod.collect_services({"pinned_services": list(pinned)})
        return out, calls

    def test_enrichment_populates_pid_memory_and_state(self):
        out, calls = self._collect(pinned=("incus-infra", "getty@tty1"))
        self.assertEqual(out["status"], "ok", out["message"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        infra = by_id["incus-infra.service"]
        self.assertEqual(infra["main_pid"], 1421.0)
        self.assertEqual(infra["memory_bytes"], 134217728)
        self.assertEqual(infra["unit_file_state"], "enabled")
        self.assertEqual(infra["n_restarts"], 0.0)
        self.assertEqual(infra["started_at"], "Mon 2026-12-14 09:12:44 UTC")
        # templated unit names must survive the round trip
        getty = by_id["getty@tty1.service"]
        self.assertEqual(getty["main_pid"], 987.0)
        self.assertEqual(getty["unit_file_state"], "static")
        self.assertEqual(getty["started_at"], "Mon 2026-12-14 09:12:40 UTC")

    def test_started_at_is_null_when_the_unit_never_ran(self):
        # Pin the dead unit so its show output is actually parsed: the fixture's
        # ExecMainStartTimestamp is empty, and the parser must map that to null.
        out, _ = self._collect(pinned=("systemd-tmpfiles",))
        by_id = {s["id"]: s for s in out["data"]["services"]}
        tmpfiles = by_id["systemd-tmpfiles-setup.service"]
        self.assertIsNone(tmpfiles["started_at"],
                          "an empty ExecMainStartTimestamp must stay null, not ''")
        # A bare Id= line must not leak into the row: the parser ignores unknown
        # keys, so a unit whose show reports nothing but Id= keeps null fields.
        out, _ = self._collect(pinned=("systemd-tmpfiles",),
                               show_override={"systemd-tmpfiles-setup.service":
                                              (0, "Id=systemd-tmpfiles-setup.service\n", "")})
        by_id = {s["id"]: s for s in out["data"]["services"]}
        tmpfiles = by_id["systemd-tmpfiles-setup.service"]
        self.assertNotIn("Id", tmpfiles, "the Id= line must not leak into the row")
        self.assertIsNone(tmpfiles["started_at"])
        self.assertIsNone(tmpfiles["main_pid"])

    def test_memory_without_cgroup_accounting_stays_null(self):
        """MemoryCurrent=[not set] means no cgroup accounting: null is honest."""
        out, _ = self._collect(pinned=("wp-collector",))
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertIsNone(by_id["wp-collector.service"]["memory_bytes"])
        # the other fields still land
        self.assertEqual(by_id["wp-collector.service"]["main_pid"], 2044.0)
        self.assertEqual(by_id["wp-collector.service"]["unit_file_state"], "enabled")

    def test_unsigned_memory_sentinel_is_treated_as_unset(self):
        """systemd emits MemoryCurrent unsigned: -1 wraps to 2**64-1.

        A unit without cgroup accounting reports 18446744073709551615, which
        passes a bare `num >= 0` check and would land as ~1.8e19 bytes on the
        card. Only 0 <= num < 2**63 is a real measurement; 0 itself is a real
        value and must stay 0, not null.
        """
        base = self.SHOW["incus-infra.service"]
        # the u64 wrap of -1: systemd's "not set" for MemoryCurrent
        out, _ = self._collect(pinned=("incus-infra",),
                               show_override={"incus-infra.service":
                                              (0, base.replace("MemoryCurrent=134217728",
                                                               "MemoryCurrent=18446744073709551615"), "")})
        by_id = {s["id"]: s for s in out["data"]["services"]}
        infra = by_id["incus-infra.service"]
        self.assertIsNone(infra["memory_bytes"],
                          "the u64 wrap of -1 must be treated as unset, not ~1.8e19 bytes")
        # the rest of the row still enriches
        self.assertEqual(infra["main_pid"], 1421.0)
        self.assertEqual(infra["unit_file_state"], "enabled")

        # 0 is a real value (a unit that genuinely uses no memory): must land as 0
        out, _ = self._collect(pinned=("incus-infra",),
                               show_override={"incus-infra.service":
                                              (0, base.replace("MemoryCurrent=134217728",
                                                               "MemoryCurrent=0"), "")})
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertEqual(by_id["incus-infra.service"]["memory_bytes"], 0,
                         "MemoryCurrent=0 is a real measurement, not unset")

        # a normal value still lands unchanged
        out, _ = self._collect(pinned=("incus-infra",))
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertEqual(by_id["incus-infra.service"]["memory_bytes"], 134217728)

    def test_queries_are_per_unit_without_value_flag(self):
        out, calls = self._collect(pinned=("incus-infra",))
        shows = [c for c in calls if "show" in c]
        self.assertTrue(shows, "enrichment must run systemctl show")
        for cmd in shows:
            self.assertNotIn("--value", cmd,
                             "--value strips the KEY= prefix; the parser needs KEY=VALUE lines")
            self.assertIn("--no-pager", cmd)
            self.assertTrue(any(a.startswith("--property=") for a in cmd),
                            "show must request the properties explicitly")
            self.assertEqual(len(cmd[-1].split()), 1, "one unit per call, never batched")
            self.assertIn("ExecMainStartTimestamp", " ".join(cmd),
                          "started_at needs ExecMainStartTimestamp in the property list")

    def test_unpinned_falls_back_to_the_running_units(self):
        """With no pins, enrichment targets the active units — dead oneshot
        units have no PID/memory/start metadata worth a subprocess call."""
        out, calls = self._collect(pinned=())
        shows = {c[-1] for c in calls if "show" in c}
        self.assertEqual(shows, {"incus-infra.service", "getty@tty1.service",
                                 "wp-collector.service"},
                         "the inactive/dead unit must not be queried when unpinned")
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertIsNone(by_id["systemd-tmpfiles-setup.service"]["main_pid"])

    def test_malformed_show_response_degrades_to_nulls(self):
        """A unit whose show fails must not lose the base rows or the section."""
        out, _ = self._collect(show_override={
            "incus-infra.service": (1, "", "Failed to connect to bus"),
        })
        self.assertEqual(out["status"], "ok", out["message"])
        by_id = {s["id"]: s for s in out["data"]["services"]}
        self.assertEqual(len(by_id), 4, "no unit may be lost to an enrichment failure")
        infra = by_id["incus-infra.service"]
        self.assertEqual(infra["active_state"], "active", "base row fields survive")
        self.assertIsNone(infra["main_pid"])
        self.assertIsNone(infra["unit_file_state"])

    def test_show_raising_does_not_lose_the_section(self):
        def fake_run(cmd, timeout=6.0, env=None):
            if "show" in cmd:
                raise RuntimeError("systemctl vanished mid-tick")
            if "--output=json" in cmd:
                return 0, self.ROWS, ""
            return 1, "", "no"

        with mock.patch.object(self.mod, "has", lambda tool: True), \
             mock.patch.object(self.mod, "run", fake_run):
            out = self.mod.collect_services({"pinned_services": []})
        self.assertEqual(out["status"], "ok", out["message"])
        self.assertEqual(len(out["data"]["services"]), 4)
        self.assertTrue(any("systemctl show failed" in a for a in out["attempted"]),
                        "the degradation must be recorded in attempted")


if __name__ == "__main__":
    unittest.main(verbosity=2)
