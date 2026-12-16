"""The SNMP tier: read-only MIB polling of a device that runs no agent.

Two kinds of test, and the difference matters:

* Live-agent tests start a throwaway `snmpd` on loopback and read it for real.
  They prove the OID set, the parsing and the timings, and they skip (rather
  than fake) when no snmpd is installed here.
* Contract tests replace only the transport, never the parser or the payload
  builder, so the honesty rules can be asserted for situations a real agent
  cannot produce on demand: a silent device, a missing client, a bad credential.

Asserted:
  - a silent device cannot push a tick past its budget, and its back-off decays
    like the BMC and ping tiers;
  - a MIB view that hides a table reports that area as unknown, never as 0;
  - the community string and v3 passphrases never reach a payload, an error
    message, a log line, the back-off key, or /metrics;
  - they survive the modal's read-modify-write cycle via SECRET_KEEP, and two
    nodes with different credentials on one device do not share a penalty.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import ast
import asyncio
import logging
import json
import os
import shutil
import socket
import subprocess
import tempfile
import time
import unittest
from unittest import mock

os.environ.setdefault(
    "WP_DB_PATH",
    os.path.join(tempfile.mkdtemp(prefix="wp-snmp-"), "snmp.db"),
)

from app import config, database as db, main as app_main  # noqa: E402
from app import prometheus  # noqa: E402
from app.collectors import reachability, snmp  # noqa: E402
from app.collectors.shell import (  # noqa: E402
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    OK,
    TOOL_MISSING,
    UNAVAILABLE,
)

# Canary secrets: no substring collides with a metric or OID name, so "does the
# secret appear anywhere" is a meaningful assertion.
COMMUNITY = "wp-snmp-canary-7Qx3"
V3_AUTH = "wp-snmp-v3auth-canary-9Zt4"
V3_PRIV = "wp-snmp-v3priv-canary-5Hk8"
V3_USER = "wpv3canary"
BLACKHOLE = "10.255.255.1"

FULL_PORT = 0
BARE_PORT = 0

_FULL_CONF = """agentaddress 127.0.0.1:__PORT__
rocommunity __COMMUNITY__ 127.0.0.1
createUser __V3USER__ SHA "__V3AUTH__" AES "__V3PRIV__"
rwuser __V3USER__ authPriv
sysServices 72
sysLocation "wp-snmp-test"
"""

# A deliberately minimal device: its view hides the host-resources and ucd
# tables, so the collector has to report those areas as unknown.
_BARE_CONF = """agentaddress 127.0.0.1:__PORT__
view bare included 1.3.6.1.2.1.1
view bare included 1.3.6.1.2.1.2
view bare included 1.3.6.1.2.1.31
rocommunity __COMMUNITY__ 127.0.0.1 -V bare
sysServices 2
"""

_full_agent = None
_bare_agent = None


def _agent_ready(port: int) -> bool:
    """Is the throwaway agent answering? A TCP connect cannot tell you.

    SNMP is UDP-only: snmpd bound to 127.0.0.1:11777 refuses TCP outright
    (ECONNREFUSED) while happily serving the same port over UDP, so the probe
    has to be an actual GET. Using pysnmp here also means readiness is proven
    with the same client the collector uses.
    """
    async def check() -> bool:
        try:
            from pysnmp.hlapi.asyncio import (CommunityData, ContextData,
                                              ObjectIdentity, ObjectType,
                                              SnmpEngine, UdpTransportTarget,
                                              get_cmd)
            engine = SnmpEngine()
            transport = await UdpTransportTarget.create(("127.0.0.1", port),
                                                        timeout=0.4, retries=0)
            err, _status, _rid, values = await get_cmd(
                engine, CommunityData(COMMUNITY, mpModel=1), transport,
                ContextData(),
                ObjectType(ObjectIdentity("1.3.6.1.2.1.1.1.0", lookupNames=False)))
            return err is None and bool(values)
        except Exception:  # noqa: BLE001 - readiness only
            return False

    try:
        return asyncio.run(check())
    except RuntimeError:
        return False


def _free_port() -> int:
    """Bind an ephemeral port, hand it back, and hope nothing steals it.

    Chosen rather than hardcoded so a leftover agent from an earlier run can
    never be mistaken for this module's device.
    """
    probe = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    probe.bind(("127.0.0.1", 0))
    port = probe.getsockname()[1]
    probe.close()
    return port


def _start_snmpd(conf_text: str):
    """Launch one private agent; returns (proc, port) or (None, 0)."""
    snmpd = shutil.which("snmpd")
    if not snmpd:
        return None, 0
    port = _free_port()
    tmp = tempfile.mkdtemp(prefix=f"wp-snmpd-{port}-")
    conf = os.path.join(tmp, "snmpd.conf")
    with open(conf, "w", encoding="utf-8") as fh:
        fh.write(conf_text.replace("__PORT__", str(port))
                 .replace("__COMMUNITY__", COMMUNITY)
                 .replace("__V3USER__", V3_USER)
                 .replace("__V3AUTH__", V3_AUTH)
                 .replace("__V3PRIV__", V3_PRIV))
    # -f keeps it in the foreground: by default snmpd double-forks, the Popen
    # handle is the exiting parent, and tearDown could not stop the agent.
    proc = subprocess.Popen([snmpd, "-C", "-c", conf, "-Lf", os.path.join(tmp, "log"),
                             "-r", "-U", "-f"], stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL)
    deadline = time.time() + 10
    while time.time() < deadline and not _agent_ready(port):
        time.sleep(0.25)
    if not _agent_ready(port):
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
        return None, 0
    return proc, port


def setUpModule():  # noqa: N802 - unittest hook
    global _full_agent, _bare_agent, FULL_PORT, BARE_PORT
    if not shutil.which("snmpd"):
        return
    _full_agent, FULL_PORT = _start_snmpd(_FULL_CONF)
    _bare_agent, BARE_PORT = _start_snmpd(_BARE_CONF)
    db.init_db()


def tearDownModule():  # noqa: N802
    for proc in (_full_agent, _bare_agent):
        if not proc:
            continue
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


def require_agent() -> None:
    if _full_agent is None:
        raise unittest.SkipTest(
            "no snmpd to read: install net-snmp (apt install snmpd) to exercise "
            "the real MIB round trips")


def require_bare_agent() -> None:
    if _bare_agent is None:
        raise unittest.SkipTest("no second snmpd available for the restricted-view case")


def node(port: int, **extra) -> dict:
    base = {"id": f"snmp-{port}", "name": f"snmp-{port}", "host": "127.0.0.1",
            "mode": "snmp", "enabled": 1, "is_default": 0,
            "snmp_port": port, "snmp_community": COMMUNITY, "snmp_version": "2c"}
    base.update(extra)
    return base


def v3_node(port: int, auth: str = V3_AUTH, priv: str = V3_PRIV) -> dict:
    return {**node(port), "snmp_version": "3", "snmp_community": "",
            "snmp_v3_user": V3_USER, "snmp_v3_auth_protocol": "SHA",
            "snmp_v3_auth_password": auth, "snmp_v3_priv_protocol": "AES",
            "snmp_v3_priv_password": priv}


class LiveAgentReads(unittest.TestCase):
    """The bounded OID set against a real agent: values, not scaffolding."""

    def setUp(self):
        require_agent()
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)

    def test_scalars_and_tables_come_back_with_real_values(self):
        result = asyncio.run(snmp.collect_snmp(node(FULL_PORT))).as_dict()
        self.assertEqual(result["status"], OK, result["message"])
        data = result["data"]
        self.assertTrue(data["sysDescr"], "sysDescr.0 returned nothing")
        self.assertTrue(data["sysName"])
        self.assertEqual(data["sysLocation"], "wp-snmp-test")
        # sysUpTime is Timeticks (hundredths of a second); the payload converts.
        self.assertGreater(data["sysUpTime_seconds"], 0)
        self.assertGreater(data["memTotal_kb"], 0)
        self.assertIsNotNone(data["load_1m"])
        self.assertGreaterEqual((data["memory"] or {}).get("percent", -1), 0)
        self.assertGreaterEqual(len(data["interfaces"]), 1)

    def test_an_unexposed_table_is_reported_unknown_never_zero(self):
        """hrProcessorTable is lazily built by snmpd (empty ~8s after start,
        populated by ~40s). The collector must report that as *unknown* — a 0
        here would read as an idle CPU on a box we simply have not read."""
        data = asyncio.run(snmp.collect_snmp(node(FULL_PORT))).as_dict()["data"]
        if data.get("processors"):
            self.assertGreaterEqual(data["processors"]["count"], 1)
            self.assertTrue(data["coverage"]["cpu"])
        else:
            self.assertFalse(data["coverage"]["cpu"],
                             "cpu claimed without a processor table")


    def test_up_is_true_and_the_round_trip_has_an_rtt(self):
        result = asyncio.run(snmp.collect_snmp(node(FULL_PORT))).as_dict()
        data = result["data"]
        self.assertTrue(data["up"])
        self.assertIsNotNone(data["rtt_ms"])
        self.assertLess(data["rtt_ms"], config.SNMP_POLL_BUDGET_SECONDS * 1000.0)

    def test_backend_is_reported_as_whatever_was_used(self):
        data = asyncio.run(snmp.collect_snmp(node(FULL_PORT))).as_dict()["data"]
        self.assertIn(data["backend"], ("pysnmp", "net-snmp"))

    def test_cli_backend_reads_the_same_values(self):
        """The net-snmp path is exercised, not just present."""
        require_agent()
        real = snmp.backend_name
        snmp.backend_name = lambda: "net-snmp"
        try:
            result = asyncio.run(snmp.collect_snmp(node(FULL_PORT))).as_dict()
        finally:
            snmp.backend_name = real
        self.assertEqual(result["status"], OK, result["message"])
        data = result["data"]
        self.assertEqual(data["backend"], "net-snmp")
        self.assertTrue(data["sysName"])
        self.assertGreaterEqual(data["memTotal_kb"], 0)
        self.assertGreaterEqual(len(data["interfaces"]), 1)
        self.assertTrue(data["storage"], "hrStorageTable parsed to nothing via the CLI")

    def test_v3_authpriv_round_trip(self):
        result = asyncio.run(snmp.collect_snmp(v3_node(FULL_PORT))).as_dict()
        self.assertEqual(result["status"], OK, result["message"])
        self.assertTrue(result["data"]["sysName"])

    def test_v1_reads_tables_without_getbulk(self):
        """v1 has no GETBULK PDU; the bounded GETNEXT sweep must still run."""
        result = asyncio.run(snmp.collect_snmp(node(FULL_PORT, snmp_version="1"))).as_dict()
        self.assertEqual(result["status"], OK, result["message"])
        data = result["data"]
        self.assertTrue(data["sysName"])
        self.assertGreaterEqual(len(data["read_columns"]), 1,
                                "no table columns were read for v1")

    def test_v1_via_cli_uses_getnext_not_get(self):
        """v1 has no GETBULK, and snmpget cannot walk a table.

        The first cut of the CLI path passed `snmpget` for v1, which parsed
        nothing and silently lost every table while still reporting the node
        `ok` from its scalars — the kind of half-blind green tile this project
        exists to prevent.
        """
        real = snmp.backend_name
        snmp.backend_name = lambda: "net-snmp"
        try:
            result = asyncio.run(snmp.collect_snmp(
                node(FULL_PORT, snmp_version="1"))).as_dict()
        finally:
            snmp.backend_name = real
        data = result["data"]
        self.assertEqual(result["status"], OK, result["message"])
        self.assertTrue(data["sysName"])
        self.assertGreaterEqual(len(data["read_columns"]), 1,
                                "v1 CLI read no table columns at all")

    def test_v3_wrong_passphrase_is_a_credential_problem_not_an_echo(self):
        bad = v3_node(FULL_PORT, auth="wrong-" + V3_PRIV, priv="wrong-" + V3_AUTH)
        result = asyncio.run(snmp.collect_snmp(bad)).as_dict()
        self.assertEqual(result["status"], UNAVAILABLE)
        self.assertNotIn("wrong-", result["message"], "the rejected passphrase was echoed")
        self.assertIn("credential", result["message"].lower())


class LiveCoverageHonesty(unittest.TestCase):
    """What the tier cannot know has to be stated, not filled with zeros."""

    def setUp(self):
        require_bare_agent()
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)

    def test_restricted_view_reports_unknown_areas_as_unknown(self):
        result = asyncio.run(snmp.collect_snmp(node(BARE_PORT))).as_dict()
        self.assertEqual(result["status"], OK, "a device that answers is not down")
        data = result["data"]
        self.assertTrue(data["coverage"]["identity"])
        self.assertTrue(data["coverage"]["interfaces"])
        for hidden in ("cpu", "memory", "disk", "temperature", "load"):
            self.assertFalse(data["coverage"][hidden],
                             f"{hidden} claimed as known on an agent that hides it")
        self.assertEqual(data["storage"], [])
        self.assertIsNone(data.get("memory"))
        self.assertIsNone((data.get("processors") or {}).get("percent_avg"))

    def test_hardware_sections_gate_on_status_not_on_zero(self):
        snap = asyncio.run(snmp.collect_snmp_snapshot(node(BARE_PORT)))
        for name in reachability.HARDWARE_SECTIONS:
            payload = snap["sections"][name]
            self.assertEqual(payload["status"], UNAVAILABLE)
            self.assertEqual(payload["data"], {}, f"{name} carried numbers never read")
        self.assertIn(snmp.SNMP_SECTION, snap["sections"])
        self.assertIn(reachability.REACHABILITY_SECTION, snap["sections"])

    def test_reachability_is_folded_in_without_a_second_probe(self):
        """One poll proves reachability; dialling the host twice per tick is waste."""
        with mock.patch.object(reachability, "probe") as m_probe:
            snap = asyncio.run(snmp.collect_snmp_snapshot(node(BARE_PORT)))
        self.assertEqual(m_probe.call_count, 0, "the SNMP node was also pinged")
        reach = snap["sections"][reachability.REACHABILITY_SECTION]
        self.assertEqual(reach["status"], OK)
        self.assertIsNotNone(reach["data"]["rtt_ms"])


class TimingBudget(unittest.TestCase):
    """A silent device must not stretch the tick — measured, not asserted."""

    def setUp(self):
        snmp._states.clear()
        reachability._states.clear()
        self.addCleanup(snmp._states.clear)
        self.addCleanup(reachability._states.clear)
        self.hole = {"id": "hole", "name": "hole", "host": BLACKHOLE, "mode": "snmp",
                     "enabled": 1, "snmp_port": 161, "snmp_community": COMMUNITY}

    def test_one_failed_poll_is_bounded(self):
        t0 = time.perf_counter()
        asyncio.run(snmp.collect_snmp(self.hole))
        cost = time.perf_counter() - t0
        self.assertLess(cost, config.SNMP_POLL_BUDGET_SECONDS + 0.5,
                        f"a silent device cost {cost:.2f}s "
                        f"(budget {config.SNMP_POLL_BUDGET_SECONDS}s)")

    def test_backoff_window_doubles_to_the_cap(self):
        now = time.time()
        windows = []
        for _ in range(8):
            result = asyncio.run(snmp.collect_snmp(self.hole, now=now)).as_dict()
            self.assertEqual(result["status"], UNAVAILABLE)
            self.assertEqual(result["reason"], ENDPOINT_UNREACHABLE)
            self.assertFalse(result["data"]["up"],
                             "a device that never answered reported itself up")
            self.assertIsNone(result["data"]["rtt_ms"],
                              "an RTT was reported for a device that never replied")
            state = snmp._state(self.hole)
            windows.append(state.window)
            now = state.resume_at + 0.01
        cap = config.SNMP_RETRY_MAX_SECONDS
        self.assertEqual(windows,
                         [min(config.SNMP_RETRY_SECONDS * 2 ** i, cap) for i in range(8)],
                         f"SNMP back-off did not decay: {windows}")
        self.assertEqual(windows[-1], cap)

    def test_inside_the_window_nothing_is_sent(self):
        asyncio.run(snmp.collect_snmp(self.hole))
        with mock.patch.object(snmp, "_pysnmp_get") as m_get, \
             mock.patch.object(snmp, "_pysnmp_bulk") as m_bulk:
            t0 = time.perf_counter()
            result = asyncio.run(snmp.collect_snmp(self.hole)).as_dict()
            cost = time.perf_counter() - t0
        self.assertEqual(m_get.call_count, 0, "polled inside the penalty window")
        self.assertEqual(m_bulk.call_count, 0)
        self.assertLess(cost, 0.05, f"in-window poll cost {cost:.3f}s")
        self.assertIn("(paused)", result["attempted"][0],
                      "attempted list claimed a poll that never ran")

    def test_probe_rate_over_five_minutes_decays(self):
        """Un-backed-off, one silent device is polled 200 times in five minutes."""
        require_agent()
        calls = 0
        real_get = snmp._pysnmp_get

        async def counting(*args, **kwargs):
            nonlocal calls
            calls += 1
            return await real_get(*args, **kwargs)

        target = node(FULL_PORT)
        target["host"] = BLACKHOLE
        with mock.patch.object(snmp, "_pysnmp_get", counting):
            now = time.time()
            horizon = now + 300.0
            costs = []
            while now < horizon:
                t0 = time.perf_counter()
                asyncio.run(snmp.collect_snmp(target, now=now))
                costs.append(time.perf_counter() - t0)
                now += config.TICK_SECONDS
        unbacked = int(300 // config.TICK_SECONDS)
        self.assertLess(calls, unbacked / 10,
                        f"{calls} polls in 5 minutes (would be {unbacked} un-backed-off)")
        self.assertGreater(calls, 1, "back-off must retry, not give up")
        self.assertLess(max(costs), config.TICK_SECONDS,
                        "a silent device cost a whole tick")

    def test_two_silent_devices_fan_out(self):
        a = {"id": "hole-a", "name": "a", "host": BLACKHOLE, "mode": "snmp",
             "enabled": 1, "snmp_port": 161, "snmp_community": COMMUNITY}
        b = {"id": "hole-b", "name": "b", "host": "10.255.255.2", "mode": "snmp",
             "enabled": 1, "snmp_port": 161, "snmp_community": COMMUNITY}
        async def both() -> None:
            await asyncio.gather(snmp.collect_snmp(a), snmp.collect_snmp(b))

        started = time.perf_counter()
        asyncio.run(both())
        elapsed = time.perf_counter() - started
        sequential = config.SNMP_POLL_BUDGET_SECONDS * 2
        self.assertLess(elapsed, sequential * 0.7,
                        f"two silent devices took {elapsed:.2f}s; sequential would be "
                        f"~{sequential:.1f}s — they are being serialised")

    def test_a_device_that_answers_then_stalls_is_still_bounded(self):
        """The dangerous case is not a dead device, it is a half-dead one.

        A GET that succeeds and a table read that never returns would, without a
        poll-level deadline, spend a second full per-request timeout: 0.8 + 0.8 =
        1.6 s, longer than the 1.5 s refresh it is supposed to fit inside. The
        deadline has to bound the whole poll, so the stall costs the budget and
        the node backs off rather than dragging every tick.
        """
        async def stall(*args, **kwargs):
            await asyncio.sleep(config.SNMP_POLL_BUDGET_SECONDS * 10)
            return {}

        hole = {"id": "staller", "name": "staller", "host": "127.0.0.1",
                "mode": "snmp", "enabled": 1, "snmp_port": 1,
                "snmp_community": COMMUNITY}
        with mock.patch.object(snmp, "_pysnmp_get",
                               new=mock.AsyncMock(return_value={
                                   "1.3.6.1.2.1.1.1.0": "half-dead device",
                                   "1.3.6.1.2.1.1.5.0": "staller"})), \
             mock.patch.object(snmp, "_pysnmp_bulk", stall):
            t0 = time.perf_counter()
            result = asyncio.run(snmp.collect_snmp(hole)).as_dict()
            cost = time.perf_counter() - t0
        self.assertLess(cost, config.SNMP_POLL_BUDGET_SECONDS + 0.6,
                        f"a stalling table read cost {cost:.2f}s; the poll budget "
                        f"({config.SNMP_POLL_BUDGET_SECONDS}s) does not bound the "
                        "whole poll")
        self.assertLess(cost, config.TICK_SECONDS,
                        f"poll cost {cost:.2f}s exceeds the {config.TICK_SECONDS}s cadence")
        self.assertEqual(result["status"], UNAVAILABLE)
        self.assertGreater(result["data"]["backoff_seconds"], 0,
                           "a stalled poll must open a back-off window")

    def test_a_device_that_worked_then_went_silent_reads_down(self):
        """The degrade transition, which is the one that lies in a dashboard.

        `up` was derived from "has this endpoint *ever* answered", so a device
        that worked for an hour and then stopped kept reporting up: True with a
        stale RTT, exactly the green tile this project exists to prevent. `up`
        must describe the most recent attempt, and the age must keep growing.
        """
        require_agent()
        good = node(FULL_PORT)
        first = asyncio.run(snmp.collect_snmp(good)).as_dict()
        self.assertEqual(first["status"], OK)
        self.assertTrue(first["data"]["up"])

        # Same endpoint + same credential, now failing (a dead port behind the
        # same state key: force it by clearing the resume window each round).
        async def fail(*args, **kwargs):
            raise snmp.SnmpError("device stopped answering")

        with mock.patch.object(snmp, "_pysnmp_get", fail):
            state = snmp._state(good)
            state.resume_at = 0.0
            second = asyncio.run(snmp.collect_snmp(good)).as_dict()
        self.assertEqual(second["status"], UNAVAILABLE)
        self.assertFalse(second["data"]["up"],
                         "a device whose latest poll failed still reported up")
        self.assertEqual(second["reason"], ENDPOINT_UNREACHABLE)
        # The last good reading is still visible (it is history, not a lie), but
        # it is labelled by its age rather than presented as current.
        self.assertIsNotNone(second["data"]["last_ok_at"])
        self.assertGreaterEqual(second["data"]["last_seen_age_seconds"], 0.0)

    def test_a_live_device_never_enters_a_window(self):
        require_agent()
        asyncio.run(snmp.collect_snmp(node(FULL_PORT)))
        state = snmp._state(node(FULL_PORT))
        self.assertEqual(state.resume_at, 0.0)
        self.assertEqual(state.window, 0.0)


class NoSnmpClient(unittest.TestCase):
    """A missing client is a tool gap, stated without dialling anything."""

    def setUp(self):
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)

    def test_reports_tool_missing_and_probes_nothing(self):
        real = snmp.backend_name
        snmp.backend_name = lambda: "none"
        try:
            with mock.patch.object(snmp, "_cli_get") as m_cli, \
                 mock.patch.object(snmp, "_pysnmp_get") as m_py:
                result = asyncio.run(snmp.collect_snmp(node(161))).as_dict()
            self.assertEqual(m_cli.call_count, 0)
            self.assertEqual(m_py.call_count, 0)
        finally:
            snmp.backend_name = real
        self.assertEqual(result["status"], UNAVAILABLE)
        self.assertEqual(result["reason"], TOOL_MISSING)
        self.assertIn("install", result["message"].lower())

    def test_missing_community_is_not_configured_not_tool_missing(self):
        result = asyncio.run(snmp.collect_snmp({**node(161), "snmp_community": ""})).as_dict()
        self.assertEqual(result["reason"], NOT_CONFIGURED)

    def test_v3_without_a_user_is_not_configured(self):
        result = asyncio.run(snmp.collect_snmp({**node(161), "snmp_version": "3",
                                                "snmp_community": "",
                                                "snmp_v3_user": ""})).as_dict()
        self.assertEqual(result["reason"], NOT_CONFIGURED)


class SecretHandling(unittest.TestCase):
    """The credential rules that already caused real leaks on this project."""

    def _seed(self, **extra):
        payload = {"id": "snmp-secret", "name": "snmp-secret", "host": "10.0.0.9",
                   "mode": "snmp", "snmp_community": COMMUNITY,
                   "snmp_v3_user": V3_USER, "snmp_v3_auth_password": V3_AUTH,
                   "snmp_v3_priv_password": V3_PRIV}
        payload.update(extra)
        return asyncio.run(db.upsert_node(payload))

    def _row(self):
        return {n["id"]: n for n in asyncio.run(db.list_nodes())}["snmp-secret"]

    def test_get_never_returns_the_secret(self):
        self._seed()
        row = self._row()
        for field in ("snmp_community", "snmp_v3_auth_password", "snmp_v3_priv_password"):
            self.assertEqual(row[field], db.SECRET_KEEP, f"{field} was not redacted")
            self.assertTrue(row[f"{field}_set"], f"{field}_set flag missing")
        self.assertNotIn(COMMUNITY, str(row))
        self.assertNotIn(V3_AUTH, str(row))
        self.assertNotIn(V3_PRIV, str(row))

    def test_unrelated_edit_keeps_the_credential(self):
        """The modal GETs the redacted row and PUTs the whole object back."""
        self._seed()
        row = self._row()
        edited = {k: v for k, v in row.items()
                  if not k.endswith("_set") and k != "has_agent_token"}
        edited["host"] = "10.0.0.11"
        asyncio.run(db.upsert_node(edited))
        saved = asyncio.run(db.get_node("snmp-secret"))
        self.assertEqual(saved["host"], "10.0.0.11")
        self.assertEqual(saved["snmp_community"], COMMUNITY)
        self.assertEqual(saved["snmp_v3_auth_password"], V3_AUTH)
        self.assertEqual(saved["snmp_v3_priv_password"], V3_PRIV)

    def test_explicit_null_clears(self):
        self._seed()
        asyncio.run(db.upsert_node({"id": "snmp-secret", "snmp_community": None}))
        self.assertEqual(asyncio.run(db.get_node("snmp-secret"))["snmp_community"], "")

    def test_api_public_node_redacts_every_secret_field(self):
        public = asyncio.run(app_main._public_node({
            "id": "api-node", "name": "api-node", "host": "10.0.0.5", "mode": "snmp",
            "snmp_community": COMMUNITY, "snmp_v3_auth_password": V3_AUTH,
            "snmp_v3_priv_password": V3_PRIV, "bmc_password": "bmc-canary",
            "redfish_password": "rf-canary", "agent_token": "tok-canary"}))
        for secret in (COMMUNITY, V3_AUTH, V3_PRIV, "bmc-canary", "rf-canary", "tok-canary"):
            self.assertNotIn(secret, str(public), f"{secret} leaked through the API")
        for field in ("snmp_community", "snmp_v3_auth_password", "snmp_v3_priv_password"):
            self.assertEqual(public[field], "***", f"{field} not masked")
            self.assertTrue(public[f"{field}_set"])

    def test_redaction_list_is_shared_not_duplicated(self):
        """_public_node used to carry its own copy of the field names."""
        import inspect
        source = inspect.getsource(app_main._public_node)
        self.assertIn("db.SECRET_FIELDS", source,
                      "_public_node no longer redacts from the storage list")
        for field in ("snmp_community", "snmp_v3_auth_password", "snmp_v3_priv_password"):
            self.assertIn(field, db.SECRET_FIELDS)

    def test_no_secret_in_payload_key_or_attempted(self):
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)
        result = asyncio.run(snmp.collect_snmp(v3_node(1))).as_dict()
        blob = str(result)
        for secret in (COMMUNITY, V3_AUTH, V3_PRIV):
            self.assertNotIn(secret, blob, "secret appeared in the payload")
        self.assertNotIn(COMMUNITY, snmp.state_key(node(161)))
        for attempted in result["attempted"]:
            self.assertNotIn(COMMUNITY, attempted)

    def test_no_secret_in_log_lines(self):
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)
        records: list[str] = []

        class Capture(logging.Handler):
            def emit(self, record):
                records.append(record.getMessage())

        handler = Capture()
        loggers = [logging.getLogger(name) for name in ("wp", "wp.snmp", "")]
        for logger in loggers:
            logger.addHandler(handler)
        try:
            asyncio.run(snmp.collect_snmp(node(1)))
            asyncio.run(snmp.collect_snmp({**node(161), "host": "no-such-host.invalid"}))
            asyncio.run(snmp.collect_snmp(v3_node(1)))
        finally:
            for logger in loggers:
                logger.removeHandler(handler)
        joined = "\n".join(records)
        for secret in (COMMUNITY, V3_AUTH, V3_PRIV):
            self.assertNotIn(secret, joined, "secret reached a log line")

    def test_community_never_travels_in_a_url(self):
        """Endpoint strings in the payload carry host:port only."""
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)
        result = asyncio.run(snmp.collect_snmp(node(1))).as_dict()
        self.assertNotIn("@", result["source"])
        self.assertNotIn(COMMUNITY, result["source"])
        self.assertTrue(result["source"].startswith("snmp:"))


class CredentialIsolation(unittest.TestCase):
    def setUp(self):
        require_agent()
        snmp._states.clear()
        self.addCleanup(snmp._states.clear)

    def test_one_bad_credential_does_not_back_off_a_working_one(self):
        bad = node(FULL_PORT, snmp_community="definitely-not-it")
        good = node(FULL_PORT)
        asyncio.run(snmp.collect_snmp(bad))
        asyncio.run(snmp.collect_snmp(bad))
        result = asyncio.run(snmp.collect_snmp(good)).as_dict()
        self.assertEqual(result["status"], OK,
                         "a working node was penalised by another node's bad credential")
        self.assertNotEqual(snmp.state_key(bad), snmp.state_key(good))

    def test_two_nodes_one_device_share_one_backoff(self):
        """Same endpoint + same credential: the penalty is shared, so the probe
        load does not double."""
        hole = {"host": BLACKHOLE, "mode": "snmp", "snmp_community": COMMUNITY,
                "snmp_port": 161, "enabled": 1}
        a = {**hole, "id": "a", "name": "a"}
        b = {**hole, "id": "b", "name": "b"}
        asyncio.run(snmp.collect_snmp(a))
        self.assertEqual(snmp.state_key(a), snmp.state_key(b))
        with mock.patch.object(snmp, "_pysnmp_get") as m_get:
            asyncio.run(snmp.collect_snmp(b))
        self.assertEqual(m_get.call_count, 0,
                         "a second node on the same device re-probed inside the window")


class RegistrationEndpoint(unittest.TestCase):
    """The copy-pasteable registration path, and the modal's read-modify-write.

    These run against the real FastAPI app, not the helpers, because the failure
    this guards is the one that already cost data here: a redacted placeholder
    written back as a real credential.
    """

    @classmethod
    def setUpClass(cls):
        from fastapi.testclient import TestClient
        ctx = TestClient(app_main.app)
        cls.client = ctx.__enter__()
        cls._ctx = ctx

    @classmethod
    def tearDownClass(cls):
        cls._ctx.__exit__(None, None, None)

    def tearDown(self):
        for node_id in ("reg-ping", "reg-snmp", "reg-snmp-edit", "reg-snmp2"):
            self.client.delete(f"/api/nodes/{node_id}")

    def _headers(self) -> dict:
        """Match the app's own guard instead of assuming a loopback bind.

        config.ADMIN_TOKEN is read from the environment at import, so a
        developer who exported WP_ADMIN_TOKEN has the mutating routes guarded;
        sending whatever the server expects keeps the test about redaction
        rather than about how the shell happened to be configured.
        """
        return {"x-admin-token": config.ADMIN_TOKEN} if config.ADMIN_TOKEN else {}

    def _body_of(self, cmd: str) -> dict:
        """The JSON the generated curl config will actually send."""
        line = next(l for l in cmd.splitlines() if l.startswith("data = "))
        quoted = line[len("data = "):]
        return json.loads(ast.literal_eval(quoted))

    def test_post_snmp_node_then_get_hides_the_community(self):
        created = self.client.post("/api/nodes", headers=self._headers(), json={
            "id": "reg-snmp", "name": "reg-snmp", "host": "10.0.0.77",
            "mode": "snmp", "snmp_port": 161, "snmp_community": COMMUNITY,
            "snmp_v3_auth_password": V3_AUTH, "snmp_v3_priv_password": V3_PRIV})
        self.assertEqual(created.status_code, 200, created.text)
        listing = self.client.get("/api/nodes")
        self.assertEqual(listing.status_code, 200)
        self.assertNotIn(COMMUNITY, listing.text, "community leaked through GET /api/nodes")
        self.assertNotIn(V3_AUTH, listing.text, "v3 auth passphrase leaked through GET")
        self.assertNotIn(V3_PRIV, listing.text, "v3 priv passphrase leaked through GET")
        row = [n for n in listing.json()["nodes"] if n["id"] == "reg-snmp"][0]
        self.assertEqual(row["mode"], "snmp")
        self.assertTrue(row["snmp_community_set"],
                        "the UI cannot say 'stored' without the flag")

    def test_editing_an_unrelated_field_keeps_the_community(self):
        """Exactly what the modal does: GET the redacted row, PUT it back."""
        post = self.client.post("/api/nodes", headers=self._headers(), json={
            "id": "reg-snmp-edit", "name": "reg-snmp-edit", "host": "10.0.0.78",
            "mode": "snmp", "snmp_community": COMMUNITY})
        self.assertEqual(post.status_code, 200, post.text)
        row = [n for n in self.client.get("/api/nodes").json()["nodes"]
               if n["id"] == "reg-snmp-edit"][0]
        self.assertEqual(row["snmp_community"], "***")
        row["description"] = "changed for a reason unrelated to credentials"
        saved = self.client.put("/api/nodes/reg-snmp-edit", headers=self._headers(),
                                json=row)
        self.assertEqual(saved.status_code, 200, saved.text)
        stored = asyncio.run(db.get_node("reg-snmp-edit"))
        self.assertEqual(stored["snmp_community"], COMMUNITY,
                         "the placeholder was stored as the credential: the collector "
                         "would now dial \"***\" as the community")
        self.assertEqual(stored["description"], row["description"])

    def test_ping_registration_command_carries_config_only(self):
        cmd = reachability.register_command("http://127.0.0.1:8090", "reg-ping",
                                            "192.168.50.77", 22)
        self.assertIn("/api/nodes", cmd)
        payload = self._body_of(cmd)
        self.assertEqual(payload["mode"], "ping")
        self.assertEqual(payload["host"], "192.168.50.77")
        self.assertEqual(payload["ping_port"], 22)
        # No shell expansion inside the JSON body: a value with a space or quote
        # makes the body invalid JSON (observed as a 422, node never created).
        data_line = next(l for l in cmd.splitlines() if l.startswith("data = "))
        self.assertNotIn("$", data_line, "a shell reference sits inside the body")
        # And the decoded body must actually register.
        created = self.client.post("/api/nodes", headers=self._headers(), json=payload)
        self.assertEqual(created.status_code, 200, created.text)
        self.assertEqual(created.json()["node"]["mode"], "ping")

    def test_snmp_registration_command_never_carries_a_community(self):
        cmd = snmp.register_command("http://127.0.0.1:8090", "reg-snmp2",
                                    "192.168.50.90")
        self.assertNotIn(COMMUNITY, cmd, "the community was inlined into the command")
        payload = self._body_of(cmd)
        self.assertEqual(payload["mode"], "snmp")
        self.assertNotIn("snmp_community", payload,
                         "a credential-bearing field belongs in the modal, not here")

    def test_a_dollar_in_a_field_is_refused_not_silently_expanded(self):
        """A host name containing `$` would be expanded by the shell."""
        with self.assertRaises(ValueError):
            reachability.curl_json("http://h", "/api/nodes", {"host": "$HOSTNAME"})

class SchedulerIntegration(unittest.TestCase):
    """snmp nodes must fan out and count honestly in fleet coverage."""

    def setUp(self):
        require_agent()
        snmp._states.clear()
        reachability._states.clear()
        self._list_nodes = app_main.db.list_nodes
        self._broadcast = app_main.hub.broadcast
        self.nodes = [
            node(FULL_PORT, id="snmp-live", name="snmp-live"),
            {"id": "snmp-hole", "name": "snmp-hole", "host": BLACKHOLE, "mode": "snmp",
             "enabled": 1, "is_default": 0, "snmp_port": 161,
             "snmp_community": COMMUNITY},
        ]

        async def list_nodes(redact: bool = True) -> list[dict]:
            return [dict(n) for n in self.nodes]

        async def noop_broadcast(*a, **k) -> None:
            return None

        app_main.db.list_nodes = list_nodes
        app_main.hub.broadcast = noop_broadcast

        def restore() -> None:
            app_main.db.list_nodes = self._list_nodes
            app_main.hub.broadcast = self._broadcast
            for row in self.nodes:
                app_main.store.forget(row["id"])
            snmp._states.clear()
            reachability._states.clear()

        self.addCleanup(restore)

    def test_tick_stays_within_budget_with_a_silent_device(self):
        started = time.perf_counter()
        asyncio.run(app_main.tick())
        elapsed = time.perf_counter() - started
        self.assertLess(elapsed, config.SNMP_POLL_BUDGET_SECONDS + 1.0,
                        f"tick took {elapsed:.2f}s with a silent SNMP device")

        live = app_main.store.snapshot("snmp-live")
        hole = app_main.store.snapshot("snmp-hole")
        self.assertIsNotNone(live)
        self.assertIsNotNone(hole, "a silent device must still produce a frame")
        self.assertEqual(live["sections"][snmp.SNMP_SECTION]["status"], OK)
        self.assertEqual(hole["sections"][snmp.SNMP_SECTION]["status"], UNAVAILABLE)
        self.assertEqual(hole["sections"][snmp.SNMP_SECTION]["reason"], ENDPOINT_UNREACHABLE)

    def test_coverage_counts_the_silent_device_as_enabled_not_live(self):
        asyncio.run(app_main.tick())
        coverage = app_main._fleet_coverage(self.nodes, time.time())
        self.assertEqual(coverage["enabled"], 2)
        self.assertEqual(coverage["live"], 1, f"silent device counted live: {coverage}")
        self.assertIn("snmp-hole", coverage["silent_nodes"])


class SeriesAndMetrics(unittest.TestCase):
    """The tiers have to be graphable and scrapable, or they are decoration."""

    def setUp(self):
        require_agent()
        snmp._states.clear()
        app_main.store.forget("snmp-metrics")
        self.addCleanup(app_main.store.forget, "snmp-metrics")
        self.addCleanup(snmp._states.clear)

    def test_snmp_series_are_pushed(self):
        row = node(FULL_PORT, id="snmp-metrics", name="snmp-metrics")
        snap = asyncio.run(snmp.collect_snmp_snapshot(row))
        pushed = list(app_main.snapshot_to_series(snap))
        keys = {key for _ts, key, value in pushed if value is not None}
        self.assertIn("snmp.rtt_ms", keys, f"no RTT series; keys were {keys}")
        self.assertIn("snmp.memory_percent", keys, f"no memory series: {keys}")
        self.assertIn("snmp.link.eth0.state", keys,
                      f"no link-state series; the point of SNMP on a switch: {keys}")

    def test_prometheus_exposition_carries_the_tier_without_the_community(self):
        row = node(FULL_PORT, id="snmp-metrics", name="snmp-metrics")
        snap = asyncio.run(snmp.collect_snmp_snapshot(row))
        for ts, key, value in app_main.snapshot_to_series(snap):
            app_main.store.series("snmp-metrics").push(key, ts, value)
        text = prometheus.render_prometheus({"snmp-metrics": snap})
        self.assertIn("wp_snmp_section_status", text)
        self.assertNotIn(COMMUNITY, text, "community reached /metrics")
        # A scrape of a down node must be 0, not absent.
        down = {"node_id": "d", "ts": time.time(),
                "sections": {snmp.SNMP_SECTION: {"status": UNAVAILABLE, "data": {}}}}
        self.assertIn("wp_snmp_section_status", prometheus.render_prometheus({"d": down}))


if __name__ == "__main__":
    unittest.main(verbosity=2)
