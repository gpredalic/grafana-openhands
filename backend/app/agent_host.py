"""Loader for the standalone host agent.

`backend/agent/host-agent.py` is a self-contained stdlib script that gets copied
onto monitored hosts, so it is deliberately not a package module. The dashboard
still needs two things from it: the source text (to serve to `curl | python3`)
and `register_command()` (so the UI, the CLI and the tests build one identical
command instead of three drifting templates).
"""
from __future__ import annotations

import importlib.util
import sys

from .config import AGENT_SOURCE

_spec = importlib.util.spec_from_file_location("workstation_pulse_host_agent", AGENT_SOURCE)
if not (_spec and _spec.loader):
    raise ImportError(f"cannot load host agent from {AGENT_SOURCE}")
agent_host = importlib.util.module_from_spec(_spec)
sys.modules[agent_host.__name__] = agent_host
_spec.loader.exec_module(agent_host)
