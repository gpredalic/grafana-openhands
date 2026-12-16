"""Subprocess helpers shared by every collector.

Collectors degrade loudly instead of inventing data: a missing binary, a
permission error or a timeout becomes a structured CollectorResult that the UI
renders as an explicit "tool unavailable" state.
"""
from __future__ import annotations

import asyncio
import shutil
from dataclasses import dataclass, field

# ok = live data, unavailable = tool/endpoint missing here,
# error = tool present but failing, stale = last push aged out.
OK, UNAVAILABLE, ERROR, STALE = "ok", "unavailable", "error", "stale"

# Why an `unavailable` section is unavailable. The status vocabulary stays as it
# is for compatibility with existing consumers; the extra `reason` field lets
# the UI say "tool not installed" without mislabelling a host that is down.
# Only `tool_missing` justifies that wording, so collectors that mean something
# else (a host-agent that has not pushed yet, a BMC nobody configured) pass an
# explicit reason instead of relying on message inference.
TOOL_MISSING = "tool_missing"                    # the binary is absent here
ENDPOINT_UNREACHABLE = "endpoint_unreachable"    # tool fine, host not answering
NOT_CONFIGURED = "not_configured"                # nothing to dial yet
NO_DATA_YET = "no_data_yet"                      # waiting for the first push


@dataclass
class CollectorResult:
    status: str = OK
    source: str = ""
    message: str = ""
    data: dict = field(default_factory=dict)
    attempted: list[str] = field(default_factory=list)
    reason: str | None = None

    def as_dict(self) -> dict:
        out = {
            "status": self.status,
            "source": self.source,
            "message": self.message,
            "data": self.data,
            "attempted": self.attempted,
        }
        reason = self.reason or (failure_reason(self.message)
                                 if self.status == UNAVAILABLE else "")
        if reason:
            out["reason"] = reason
        return out


def which(name: str) -> str | None:
    return shutil.which(name)


async def run(cmd: list[str], timeout: float = 3.5) -> tuple[int, str, str]:
    """Run *cmd* -> (returncode, stdout, stderr). rc=-1 on timeout, 127 if missing."""
    try:
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
    except FileNotFoundError:
        return 127, "", f"{cmd[0]}: command not found"
    except Exception as exc:
        return 126, "", f"{cmd[0]}: {exc}"

    try:
        out, err = await asyncio.wait_for(proc.communicate(), timeout=timeout)
    except asyncio.TimeoutError:
        try:
            proc.kill()
            await asyncio.wait_for(proc.wait(), timeout=1.0)
        except Exception:
            pass
        return -1, "", f"timed out after {timeout}s"

    rc = proc.returncode if proc.returncode is not None else 0
    return rc, out.decode("utf-8", "replace"), err.decode("utf-8", "replace")


def classify_failure(text: str) -> str:
    """Map a command failure onto `unavailable` vs `error`."""
    low = (text or "").lower()
    if any(n in low for n in _UNAVAILABLE_NEEDLES):
        return UNAVAILABLE
    return ERROR


# Substrings that mean "the thing we dialled is not answering", as opposed to
# "this machine does not have the tool". Kept separate from classify_failure so
# an `unavailable` section can be labelled honestly either way.
_UNREACHABLE_NEEDLES = (
    "could not connect to server",
    "connection refused",
    "name or service not known",
    "network is unreachable",
    "failed to connect",
    "timed out",
    "no route to host",
    "connection reset",
    "unable to resolve",
    "unreachable",
    "not reporting",
)

_UNAVAILABLE_NEEDLES = (
    "command not found",
    "no such file",
    "cannot access",
    "permission denied",
    "not supported",
    "no devices were found",
    "could not connect to server",
    "connection refused",
    "name or service not known",
    "network is unreachable",
    "booted with systemd",
    "failed to connect",
)


def failure_reason(text: str) -> str:
    """Why an `unavailable` result is unavailable: endpoint down vs tool absent."""
    low = (text or "").lower()
    if any(n in low for n in _UNREACHABLE_NEEDLES):
        return ENDPOINT_UNREACHABLE
    return TOOL_MISSING


def read_file(path: str) -> str | None:
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return None
