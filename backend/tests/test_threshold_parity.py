"""Thresholds exist in two languages: backend/app/config.py decides severity,
and frontend/src/lib/format.ts mirrors the same numbers so the very first frame
(before any payload has arrived) is not mis-coloured.

Only the backend evaluates rules, so drift here means the UI colours a value
differently from the alert the same value produced. That is exactly the kind of
disagreement this project set out to remove, so it is asserted, not trusted.
"""
from __future__ import annotations

import re
import unittest
from pathlib import Path

from app.config import THRESHOLDS

ROOT = Path(__file__).resolve().parents[2]
FORMAT_TS = ROOT / "frontend" / "src" / "lib" / "format.ts"
SHARED_FORMAT_TS = ROOT / "apps" / "workstation-pulse" / "src" / "shared" / "lib" / "format.ts"

# Two pairs share a line in the mirror ("thermal_warn: 70, thermal_crit: 88"),
# so match anywhere rather than anchoring to the line start.
PAIR_RE = re.compile(r'\b([a-z][a-z_]*?(?:_warn|_crit_low_rpm|_warn_low|_crit))\s*:\s*([0-9.]+)')


def fallback_table(text: str) -> dict[str, float]:
    block = text[text.index("const FALLBACK"):]
    block = block[: block.index("};")]
    return {k: float(v) for k, v in PAIR_RE.findall(block)}


class ThresholdParity(unittest.TestCase):
    def test_every_rule_key_exists_in_the_frontend_mirror(self):
        self.assertTrue(FORMAT_TS.exists(), f"missing {FORMAT_TS}")
        table = fallback_table(FORMAT_TS.read_text())
        missing = sorted(set(THRESHOLDS) - set(table))
        extra = sorted(set(table) - set(THRESHOLDS))
        self.assertEqual(missing, [], f"backend rules with no UI default: {missing}")
        self.assertEqual(extra, [], f"UI defaults for rules the backend does not run: {extra}")

    def test_values_match_number_for_number(self):
        table = fallback_table(FORMAT_TS.read_text())
        drift = {k: (THRESHOLDS[k], table[k]) for k in THRESHOLDS
                 if float(THRESHOLDS[k]) != float(table.get(k, float("nan")))}
        self.assertEqual(drift, {}, f"threshold drift (backend, frontend): {drift}")

    def test_canvas_mirror_is_identical_to_the_spa_mirror(self):
        """The Canvas app is a copy of the same file; a hand edit there would
        give the two UIs different colours off one collector."""
        if not SHARED_FORMAT_TS.exists():
            self.skipTest("Canvas mirror not synced in this checkout")
        self.assertEqual(fallback_table(SHARED_FORMAT_TS.read_text()),
                         fallback_table(FORMAT_TS.read_text()))

    def test_thresholds_are_all_positive_numbers(self):
        for key, value in THRESHOLDS.items():
            number = float(value)
            self.assertGreaterEqual(number, 0, f"{key} must not be negative")
            self.assertEqual(number, number, f"{key} must not be NaN")

    def test_warn_band_is_below_crit_band(self):
        pairs = [k.split("_warn")[0] for k in THRESHOLDS if k.endswith("_warn")]
        for base in pairs:
            for suffix in ("_crit", "_crit_low_rpm", "_warn_low"):
                crit_key = base + suffix
                if crit_key in THRESHOLDS:
                    self.assertLess(float(THRESHOLDS[base + "_warn"]),
                                    float(THRESHOLDS[crit_key]),
                                    f"{base}: warn must be below {crit_key}")


if __name__ == "__main__":
    unittest.main()
