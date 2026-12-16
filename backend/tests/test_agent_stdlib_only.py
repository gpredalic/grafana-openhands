"""The host agent must run on any Linux box with nothing installed.

`host-agent.py` is copied onto monitored hosts by hand (or by the one-line
registration in the UI) with no venv, no pip and no requirements file. A bare
import of a third-party module at top level would make the whole agent die on
those hosts with a confusing ImportError, so this test enforces two things:
every import is stdlib, and the one optional dependency (psutil) degrades to a
working /proc-based collection when it is absent.
"""
from __future__ import annotations

import ast
import importlib.util
import pathlib
import sys
import unittest

AGENT = pathlib.Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"


def _imports(path: pathlib.Path) -> set[str]:
    tree = ast.parse(path.read_text(), filename=str(path))
    found: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            found.update(a.name.split(".")[0] for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            found.add(node.module.split(".")[0])
    found.discard("__future__")
    return found


def _load_agent(block_psutil: bool):
    spec = importlib.util.spec_from_file_location("wp_host_agent", AGENT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)

    class Blocker:
        def find_module(self, name, path=None):
            return None

        def find_spec(self, name, path=None, target=None):
            if name == "psutil":
                raise ImportError("psutil blocked by test")
            return None

    hook = Blocker()
    if block_psutil:
        # A meta_path hook is not enough: another test module may already have
        # imported psutil, and `import psutil` would then hit the sys.modules
        # cache without ever consulting finders. Evict it for the duration.
        cached = {name: m for name, m in sys.modules.items()
                  if name == "psutil" or name.startswith("psutil.")}
        for name in cached:
            del sys.modules[name]
        sys.meta_path.insert(0, hook)
    try:
        spec.loader.exec_module(mod)
    finally:
        if block_psutil:
            sys.meta_path.remove(hook)
            sys.modules.update(cached)
    return mod


class StdlibOnly(unittest.TestCase):
    def test_every_import_is_stdlib_or_declared_optional(self):
        optional = {"psutil"}  # guarded by try/except ImportError at import time
        non_std = _imports(AGENT) - set(sys.stdlib_module_names)
        self.assertLessEqual(non_std, optional,
                             f"host-agent.py must be stdlib-only, found: {sorted(non_std)}")

    def test_agent_imports_and_collects_without_psutil(self):
        if importlib.util.find_spec("psutil") is None:
            self.skipTest("psutil not installed here, cannot prove the fallback")
        mod = _load_agent(block_psutil=True)
        self.assertIsNone(mod.psutil, "psutil leaked past the ImportError guard")

        class Args:
            node_id = "stdlib-probe"
            interval = 1.5
            bmc_host = bmc_user = bmc_password = ""
            bmc_interface = "lanplus"
            redfish_url = redfish_user = redfish_password = ""
            pin = "systemd-journald"

        agent = mod.Agent(Args())
        snap = agent.collect()
        system = snap["sections"]["system"]
        self.assertEqual(system["status"], "ok",
                         f"collection failed without psutil: {system.get('message')}")
        self.assertIn("/proc", system["source"],
                      "expected the /proc fallback source when psutil is absent")
        data = system["data"]
        self.assertTrue(data.get("hostname"), "hostname missing from /proc fallback")
        self.assertTrue(data.get("cores"), "per-core load missing from /proc fallback")
        self.assertTrue(any(c.get("load") is not None for c in data["cores"]),
                        "per-core load values missing from /proc fallback")
        self.assertTrue(data["memory"].get("total"), "RAM totals missing from /proc fallback")
        self.assertIn("psutil not installed", system.get("message", ""),
                      "the degradation is not reported to the UI")


if __name__ == "__main__":
    unittest.main(verbosity=2)
