"""In-memory per-node time-series ring buffers.

Two resolutions, the way Prometheus/Grafana keep long ranges affordable: a
full-rate ring for the recent window and a downsampled mean-per-step ring for
backfill out to ``BACKFILL_SECONDS``.
"""
from __future__ import annotations

import math
from collections import deque
from dataclasses import dataclass, field

from .config import (
    BACKFILL_SECONDS,
    COARSE_MAXLEN,
    COARSE_STEP_SECONDS,
    HISTORY_SECONDS,
    RING_MAXLEN,
)


@dataclass
class NodeSeries:
    maxlen: int = RING_MAXLEN
    points: dict[str, deque] = field(default_factory=dict)
    coarse_maxlen: int = COARSE_MAXLEN
    coarse_step: float = COARSE_STEP_SECONDS
    history_seconds: int = HISTORY_SECONDS
    backfill_seconds: int = BACKFILL_SECONDS
    # key -> [bucket index, running sum, running count]
    coarse: dict[str, list] = field(default_factory=dict)
    coarse_points: dict[str, deque] = field(default_factory=dict)

    def push(self, key: str, ts: float, value) -> None:
        if value is None:
            return
        try:
            val = float(value)
        except (TypeError, ValueError):
            return
        if not math.isfinite(val):
            return
        buf = self.points.get(key)
        if buf is None:
            buf = deque(maxlen=self.maxlen)
            self.points[key] = buf
        buf.append((round(ts, 3), round(val, 4)))
        self._downsample(key, ts, val)

    def _downsample(self, key: str, ts: float, val: float) -> None:
        bucket = int(ts // self.coarse_step)
        state = self.coarse.get(key)
        if state is None or state[0] != bucket:
            if state is not None and state[2]:
                self._emit_coarse(key, state[0], state[1] / state[2])
            self.coarse[key] = [bucket, val, 1]
            return
        state[1] += val
        state[2] += 1

    def _emit_coarse(self, key: str, bucket: int, mean: float) -> None:
        buf = self.coarse_points.get(key)
        if buf is None:
            buf = deque(maxlen=self.coarse_maxlen)
            self.coarse_points[key] = buf
        point = (bucket * self.coarse_step, round(mean, 4))
        # A bucket can be emitted twice: once when it closes and once by a read
        # that flushes the in-progress one. Overwrite rather than duplicate so
        # the newest mean always wins and timestamps stay unique.
        if buf and buf[-1][0] == point[0]:
            buf[-1] = point
        else:
            buf.append(point)

    def latest(self) -> dict[str, list]:
        """Most recent sample per series key — the cheap 'live dot' payload."""
        return {key: buf[-1] for key, buf in self.points.items() if buf}

    def _flush_pending(self) -> None:
        """Publish the in-progress coarse bucket so reads see the latest step.

        The accumulator is left intact: an open bucket must publish the mean of
        every sample it has received, so repeated reads stay consistent instead
        of each one reporting only the delta since the last read.
        """
        for key, state in self.coarse.items():
            if state[2]:
                self._emit_coarse(key, state[0], state[1] / state[2])

    def _ring_for(self, window_seconds: float) -> tuple[dict[str, deque], str]:
        """Full-rate below the retention horizon, downsampled above it."""
        if window_seconds <= self.history_seconds:
            return self.points, "full"
        self._flush_pending()
        return self.coarse_points, "coarse"

    def history(self, window_seconds: float, now: float, max_points: int = 240) -> dict[str, list]:
        ring, _ = self._ring_for(window_seconds)
        cutoff = now - window_seconds
        out: dict[str, list] = {}
        for key, buf in ring.items():
            pts = [p for p in buf if p[0] >= cutoff]
            if len(pts) > max_points:
                stride = math.ceil(len(pts) / max_points)
                pts = pts[::stride]
                if pts[-1] != buf[-1] and buf and buf[-1][0] >= cutoff:
                    pts[-1] = buf[-1]
            if pts:
                out[key] = pts
        return out

    def resolution(self, window_seconds: float) -> str:
        return self._ring_for(window_seconds)[1]

    def summary(self, window_seconds: float | None = None) -> dict[str, dict]:
        """min/avg/max/last over the requested window — powers card footers.

        The window is sliced from the ring rather than trusting it to match
        retention: a 5m summary must not report 30m of history.
        """
        if window_seconds is None:
            ring: dict[str, list] = self.points
        else:
            base, _ = self._ring_for(window_seconds)
            cutoff = max((p[0] for buf in base.values() for p in buf), default=0.0) - window_seconds
            ring = {k: [p for p in buf if p[0] >= cutoff] for k, buf in base.items()}
        out: dict[str, dict] = {}
        for key, buf in ring.items():
            if not buf:
                continue
            vals = [p[1] for p in buf]
            out[key] = {
                "min": round(min(vals), 2),
                "max": round(max(vals), 2),
                "avg": round(sum(vals) / len(vals), 2),
                "last": vals[-1],
                "samples": len(vals),
            }
        return out


class TelemetryStore:
    """Latest snapshot plus series buffers for every known node."""

    def __init__(self) -> None:
        self._series: dict[str, NodeSeries] = {}
        self._snapshots: dict[str, dict] = {}

    def series(self, node_id: str) -> NodeSeries:
        if node_id not in self._series:
            self._series[node_id] = NodeSeries()
        return self._series[node_id]

    def set_snapshot(self, node_id: str, snapshot: dict) -> None:
        self._snapshots[node_id] = snapshot

    def snapshot(self, node_id: str) -> dict | None:
        return self._snapshots.get(node_id)

    def all_snapshots(self) -> dict[str, dict]:
        return dict(self._snapshots)

    def forget(self, node_id: str) -> None:
        self._series.pop(node_id, None)
        self._snapshots.pop(node_id, None)

    def nodes(self) -> list[str]:
        return sorted(self._snapshots)
