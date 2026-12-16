"""Two-resolution time-series storage: full rate recent, downsampled backfill."""
from __future__ import annotations

import unittest

from app.ringbuffer import NodeSeries


def make_series(**overrides) -> NodeSeries:
    params = dict(
        maxlen=100,
        coarse_maxlen=50,
        coarse_step=10.0,
        history_seconds=100,
        backfill_seconds=400,
    )
    params.update(overrides)
    return NodeSeries(**params)


class FullRateRing(unittest.TestCase):
    def test_short_window_uses_full_rate(self):
        s = make_series()
        t0 = 1_000_000.0
        for i in range(20):
            s.push("cpu", t0 + i * 1.5, float(i))
        pts = s.history(60, t0 + 30)
        self.assertEqual(s.resolution(60), "full")
        self.assertEqual(len(pts["cpu"]), 20)

    def test_window_cutoff_drops_old_samples(self):
        s = make_series()
        t0 = 1_000_000.0
        for i in range(40):
            s.push("cpu", t0 + i, 1.0)
        pts = s.history(10, t0 + 39)
        self.assertTrue(all(p[0] >= t0 + 29 for p in pts["cpu"]))

    def test_non_finite_and_none_values_are_ignored(self):
        s = make_series()
        for bad in (None, "not-a-number", float("nan"), float("inf")):
            s.push("cpu", 1_000_000.0, bad)
        self.assertEqual(s.points, {})
        self.assertEqual(s.coarse_points, {})

    def test_max_points_decimates_rather_than_losing_newest(self):
        s = make_series(maxlen=500)
        t0 = 1_000_000.0
        for i in range(400):
            s.push("cpu", t0 + i, float(i))
        pts = s.history(100, t0 + 399, max_points=10)
        self.assertLessEqual(len(pts["cpu"]), 10)
        self.assertEqual(pts["cpu"][-1], (t0 + 399, 399.0))


class CoarseBackfill(unittest.TestCase):
    def test_long_window_falls_back_to_downsampled_ring(self):
        s = make_series()
        t0 = 1_000_000.0
        # 30 buckets of 10s, values 0..299
        for i in range(300):
            s.push("cpu", t0 + i, float(i))
        self.assertEqual(s.resolution(300), "coarse")
        pts = s.history(300, t0 + 299)
        # one point per coarse bucket, means of 10 consecutive samples
        self.assertEqual([p[1] for p in pts["cpu"]][:3], [4.5, 14.5, 24.5])

    def test_in_progress_bucket_is_visible_to_reads(self):
        s = make_series()
        t0 = 1_000_000.0
        for i in range(30):
            s.push("cpu", t0 + i, 1.0)
        s.push("cpu", t0 + 31, 7.0)  # starts a new, still-open bucket
        pts = s.history(300, t0 + 31)
        self.assertEqual(pts["cpu"][-1][1], 7.0)
        # flushing must not fabricate a second point for the same timestamp
        self.assertEqual(len({p[0] for p in pts["cpu"]}), len(pts["cpu"]))

    def test_repeated_flush_updates_bucket_in_place(self):
        s = make_series()
        t0 = 1_000_000.0
        for value in (1.0, 2.0, 3.0):
            s.push("cpu", t0 + 1, value)
            s.history(300, t0 + 1)
        pts = s.history(300, t0 + 1)
        self.assertEqual(len(pts["cpu"]), 1)
        self.assertEqual(pts["cpu"][0][1], 2.0)

    def test_coarse_ring_is_bounded_to_backfill_horizon(self):
        # production derives maxlen from the horizon and step, so memory is
        # capped without a second time-based trim; assert that holds.
        backfill, step = 100, 10.0
        s = make_series(coarse_maxlen=int(backfill / step), backfill_seconds=backfill,
                        coarse_step=step)
        t0 = 1_000_000.0
        for i in range(5000):
            s.push("cpu", t0 + i, float(i))
        pts = s.history(10_000, t0 + 4999)
        self.assertLessEqual(len(pts["cpu"]), int(backfill / step))
        self.assertLessEqual(pts["cpu"][-1][0] - pts["cpu"][0][0], backfill + step)

    def test_latest_always_reports_full_rate(self):
        s = make_series()
        t0 = 1_000_000.0
        for i in range(20):
            s.push("cpu", t0 + i, float(i))
        self.assertEqual(s.latest()["cpu"][1], 19.0)

    def test_summary_honours_the_requested_window_resolution(self):
        # the point of the coarse ring: it still covers the range the full-rate
        # ring has already evicted, at bucket means.
        s = make_series()
        t0 = 1_000_000.0
        for i in range(200):
            s.push("cpu", t0 + i, float(i))
        full, coarse = s.summary(), s.summary(300)
        self.assertEqual(full["cpu"]["samples"], 100)          # maxlen evicted the rest
        self.assertEqual(full["cpu"]["min"], 100.0)
        self.assertEqual(coarse["cpu"]["samples"], 20)         # 200s / 10s buckets
        self.assertEqual(coarse["cpu"]["min"], 4.5)
        self.assertEqual(coarse["cpu"]["max"], 194.5)


class ForgetSemantics(unittest.TestCase):
    def test_forget_clears_both_rings(self):
        from app.ringbuffer import TelemetryStore

        store = TelemetryStore()
        s = store.series("n1")
        t0 = 1_000_000.0
        for i in range(20):
            s.push("cpu", t0 + i, 1.0)
        s.history(10_000, t0 + 19)
        self.assertTrue(s.coarse_points)
        store.forget("n1")
        fresh = store.series("n1")
        self.assertEqual(fresh.points, {})
        self.assertEqual(fresh.coarse_points, {})


if __name__ == "__main__":
    unittest.main()
