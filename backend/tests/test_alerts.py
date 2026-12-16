"""Threshold rules are evaluated once, server-side, over real snapshot shapes."""
from __future__ import annotations

import unittest

from app import alerts
from app.config import THRESHOLDS


def snapshot(**sections) -> dict:
    return {"sections": {k: v for k, v in sections.items()}}


def ok(data: dict) -> dict:
    return {"status": "ok", "data": data}


class SeverityBasics(unittest.TestCase):
    def test_higher_is_worse_boundaries(self):
        self.assertEqual(alerts.severity_for(69.9, 70, 88), "ok")
        self.assertEqual(alerts.severity_for(70, 70, 88), "warn")
        self.assertEqual(alerts.severity_for(88, 70, 88), "crit")

    def test_missing_value_is_not_an_alert(self):
        self.assertEqual(alerts.severity_for(None, 70, 88), "ok")


class ThermalRules(unittest.TestCase):
    def test_gpu_temperature_breaches_at_configured_crit(self):
        snap = snapshot(gpus=ok({"gpus": [{"index": 0, "name": "RTX 5090", "temp_c": 91.0}]}))
        fired = alerts.evaluate(snap)
        self.assertEqual([a["rule"] for a in fired], ["thermal"])
        self.assertEqual(fired[0]["severity"], "crit")
        self.assertEqual(fired[0]["metric"], "gpus.gpu0.temp")

    def test_hotspot_below_crit_is_only_a_warning(self):
        snap = snapshot(gpus=ok({"gpus": [{"index": 0, "temp_c": 74.0}]}))
        self.assertEqual(alerts.evaluate(snap)[0]["severity"], "warn")

    def test_sensor_limits_override_configured_thresholds(self):
        # lm-sensors advertises its own high/critical per sensor; honour them.
        snap = snapshot(thermals=ok({"sensors": [
            {"label": "Tctl", "temp_c": 95.0, "high_c": 100.0, "critical_c": 105.0},
        ]}))
        self.assertEqual(alerts.evaluate(snap), [])

    def test_sensor_without_limits_uses_configured_thresholds(self):
        snap = snapshot(thermals=ok({"sensors": [{"label": "NVMe", "temp_c": 90.0}]}))
        fired = alerts.evaluate(snap)
        self.assertEqual(fired[0]["crit"], THRESHOLDS["thermal_crit"])


class CapacityRules(unittest.TestCase):
    def test_vram_percent_preferred_over_dividing_mib(self):
        snap = snapshot(gpus=ok({"gpus": [
            {"index": 0, "mem_percent": 98.0, "mem_used_mib": 1, "mem_total_mib": 100},
        ]}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "vram"]
        self.assertEqual(fired[0]["value"], 98.0)

    def test_vram_falls_back_to_used_over_total(self):
        snap = snapshot(gpus=ok({"gpus": [
            {"index": 1, "mem_used_mib": 30700, "mem_total_mib": 32768},
        ]}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "vram"]
        self.assertAlmostEqual(fired[0]["value"], 93.7, places=1)
        self.assertEqual(fired[0]["severity"], "warn")

    def test_zfs_degraded_pool_is_critical(self):
        snap = snapshot(system=ok({"zfs": {"pools": [
            {"name": "nvme-zfs", "health": "DEGRADED", "cap": "55%"},
        ]}}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "zpool"]
        self.assertEqual(fired[0]["severity"], "crit")
        self.assertEqual(fired[0]["label"], "nvme-zfs pool health")

    def test_zfs_capacity_string_is_parsed(self):
        snap = snapshot(system=ok({"zfs": {"pools": [
            {"name": "rpool", "health": "ONLINE", "cap": "93%"},
        ]}}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "zfs_capacity"]
        self.assertEqual(fired[0]["value"], 93.0)
        self.assertEqual(fired[0]["severity"], "crit")

    def test_healthy_zfs_pool_and_normal_load_fire_nothing(self):
        snap = snapshot(system=ok({
            "zfs": {"pools": [{"name": "zroot", "health": "ONLINE", "cap": "5%"}]},
            "loadavg": [2.0, 2.0, 2.0],
            "cpu_count_logical": 48,
            "memory": {"percent": 40.0},
            "swap": {"percent": 0.0},
            "nvme": [{"name": "nvme0", "state": "LIVE"}],
            "uptime_seconds": 90000,
        }))
        self.assertEqual(alerts.evaluate(snap), [])

    def test_nvme_vendor_state_spellings_are_not_alerts(self):
        for state in ("LIVE", "OK", "PASSED", "GOOD", "-", ""):
            snap = snapshot(system=ok({"nvme": [{"name": "nvme0", "state": state}]}))
            self.assertEqual(alerts.evaluate(snap), [], f"state {state!r} alerted")

    def test_degraded_nvme_state_alerts(self):
        snap = snapshot(system=ok({"nvme": [{"name": "nvme0", "state": "CRITICAL WARNING"}]}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "nvme"]
        self.assertEqual(fired[0]["severity"], "crit")


class LoadNormalisation(unittest.TestCase):
    def test_load_is_per_core_so_it_means_the_same_on_any_cpu(self):
        snap = snapshot(system=ok({"loadavg": [40.0, 40.0, 40.0], "cpu_count_logical": 8}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "load"]
        self.assertEqual(fired[0]["value"], 5.0)
        self.assertEqual(fired[0]["severity"], "crit")

    def test_same_absolute_load_is_fine_on_a_big_cpu(self):
        snap = snapshot(system=ok({"loadavg": [40.0, 40.0, 40.0], "cpu_count_logical": 48}))
        self.assertEqual([a for a in alerts.evaluate(snap) if a["rule"] == "load"], [])


class UptimeAndBmc(unittest.TestCase):
    def test_recent_reboot_is_a_warning(self):
        snap = snapshot(system=ok({"uptime_seconds": 120}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "uptime"]
        self.assertEqual(fired[0]["severity"], "warn")
        self.assertEqual(fired[0]["note"], "host rebooted recently")

    def test_failed_fan_is_critical(self):
        snap = snapshot(bmc=ok({"fans": [{"name": "FAN1", "rpm": 0}]}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "fan"]
        self.assertEqual(fired[0]["severity"], "crit")

    def test_healthy_fan_is_quiet(self):
        snap = snapshot(bmc=ok({"fans": [{"name": "FAN1", "rpm": 4200}]}))
        self.assertEqual(alerts.evaluate(snap), [])


class AbsenceIsNotAnAlert(unittest.TestCase):
    """A section that failed to collect is reported by its status, not as a
    thermal/disk alert — otherwise one missing binary becomes five red badges."""

    def test_error_sections_produce_no_rules(self):
        snap = {"sections": {"gpus": {"status": "error", "message": "no nvidia-smi"},
                             "bmc": {"status": "unavailable"}}}
        self.assertEqual(alerts.evaluate(snap), [])

    def test_none_snapshot(self):
        self.assertEqual(alerts.evaluate(None), [])

    def test_non_numeric_values_are_ignored(self):
        snap = snapshot(gpus=ok({"gpus": [{"index": 0, "temp_c": "n/a", "power_w": None}]}))
        self.assertEqual(alerts.evaluate(snap), [])

    def test_results_sorted_worst_first(self):
        snap = snapshot(
            gpus=ok({"gpus": [{"index": 0, "temp_c": 95.0}, {"index": 1, "temp_c": 75.0}]}),
        )
        fired = alerts.evaluate(snap)
        self.assertEqual([a["severity"] for a in fired], ["crit", "warn"])


class OfflineAlerts(unittest.TestCase):
    def test_stale_node_alerts(self):
        alert = alerts.node_offline_alert({}, 40.0, 15.0, 60.0)
        self.assertEqual(alert["rule"], "offline")
        self.assertEqual(alert["severity"], "warn")

    def test_long_silent_node_is_critical(self):
        self.assertEqual(alerts.node_offline_alert({}, 400.0, 15.0, 60.0)["severity"], "crit")

    def test_fresh_node_is_quiet(self):
        self.assertIsNone(alerts.node_offline_alert({}, 4.0, 15.0, 60.0))

    def test_never_seen_node_is_not_alerted_as_offline(self):
        self.assertIsNone(alerts.node_offline_alert({}, None, 15.0, 60.0))


class CollectorShapeContract(unittest.TestCase):
    """Rules must read the keys the collectors actually emit.

    A typo in a field name silently disables a rule, so pin the shapes here
    against the live collector output rather than only against fixtures.
    """

    def test_mount_capacity_rule_matches_emitted_field(self):
        snap = snapshot(system=ok({"mounts": [
            {"device": "/dev/sda1", "mountpoint": "/data", "fstype": "ext4",
             "total": 10, "used": 9, "free": 1, "percent": 92.0},
        ]}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "disk"]
        self.assertEqual(len(fired), 1, "disk rule did not fire on a 92% mount")
        self.assertEqual(fired[0]["metric"], "disk./data")
        self.assertEqual(fired[0]["severity"], "crit")

    def test_zfs_pool_cap_string_matches_emitted_field(self):
        # system.py stores cap as "93%" from `zpool list -H`, not a float
        snap = snapshot(system=ok({"zfs": {"pools": [
            {"name": "nvme-zfs", "health": "ONLINE", "cap": "93%"},
        ]}}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "zfs_capacity"]
        self.assertEqual(fired[0]["value"], 93.0)

    def test_system_memory_percent_is_nested(self):
        snap = snapshot(system=ok({"memory": {"percent": 96.0}}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "memory"]
        self.assertEqual(fired[0]["severity"], "crit")

    def test_swap_rule_reads_nested_swap(self):
        snap = snapshot(system=ok({"swap": {"percent": 88.0}}))
        fired = [a for a in alerts.evaluate(snap) if a["rule"] == "swap"]
        self.assertEqual(fired[0]["severity"], "crit")


class NoDataIsNotHealthy(unittest.TestCase):
    def test_all_sections_unavailable_alerts_crit(self):
        snap = snapshot(**{name: {"status": "unavailable", "data": {}}
                          for name in ("system", "gpus", "bmc")})
        alert = alerts.no_data_alert(snap)
        self.assertEqual(alert["severity"], "crit")
        self.assertEqual(alert["rule"], "no_data")

    def test_one_usable_section_is_enough(self):
        snap = snapshot(system=ok({"memory": {"percent": 10}}),
                        gpus={"status": "unavailable", "data": {}})
        self.assertIsNone(alerts.no_data_alert(snap))

    def test_unauthorized_is_a_warning_the_operator_can_fix(self):
        snap = {
            "sections": {
                name: {"status": "unauthorized", "data": {}} for name in ("system", "gpus")
            }
        }
        alert = alerts.no_data_alert(snap)
        self.assertEqual(alert["severity"], "warn")
        self.assertIn("token", alert["note"])

    def test_stale_still_counts_as_data(self):
        snap = {"sections": {"system": {"status": "stale", "data": {}}}}
        self.assertIsNone(alerts.no_data_alert(snap))

    def test_empty_snapshot_is_not_alerted_here(self):
        # absence of a snapshot at all is the offline rule's job
        self.assertIsNone(alerts.no_data_alert(None))
        self.assertIsNone(alerts.no_data_alert({"sections": {}}))


class WorstSeverity(unittest.TestCase):
    def test_collapses_to_the_most_serious_fired_rule(self):
        fired = [{"severity": "warn"}, {"severity": "crit"}, {"severity": "warn"}]
        self.assertEqual(alerts.worst_severity(fired), "crit")

    def test_no_alerts_means_ok(self):
        self.assertEqual(alerts.worst_severity([]), "ok")


class ThresholdsArePublished(unittest.TestCase):
    def test_config_table_has_every_rule_family(self):
        for key in ("thermal_warn", "thermal_crit", "vram_warn", "vram_crit",
                    "disk_warn", "disk_crit", "mem_warn", "mem_crit", "load_warn",
                    "load_crit", "power_warn", "power_crit", "fan_crit_low_rpm",
                    "uptime_warn_low"):
            self.assertIn(key, THRESHOLDS)

    def test_warn_is_always_below_crit_for_higher_is_worse_rules(self):
        for base in ("thermal", "vram", "mem", "swap", "load", "disk", "power", "util"):
            self.assertLess(THRESHOLDS[f"{base}_warn"], THRESHOLDS[f"{base}_crit"], base)


if __name__ == "__main__":
    unittest.main()
