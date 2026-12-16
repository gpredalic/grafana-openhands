"""The SQLite registry holds BMC/Redfish passwords, so the file must be owner-only.

Runs init_db in a subprocess under a deliberately loose umask: launch paths without
`UMask=0077` (./run.sh, nohup, dev) must still not leave the registry world-readable.
"""

from __future__ import annotations

import os
import subprocess
import sys
import tempfile
import textwrap
import unittest

# this file is <repo>/backend/tests/test_db_permissions.py
BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

_SNIPPET = textwrap.dedent(
    f"""
    import sys
    sys.path.insert(0, {BACKEND!r})
    from app import database as db
    db.init_db()
    db.init_db()
    """
)


def _modes(path: str) -> dict[str, int]:
    out = {}
    for suffix in ("", "-journal", "-wal", "-shm"):
        candidate = f"{path}{suffix}"
        if os.path.exists(candidate):
            out[suffix or ".db"] = os.stat(candidate).st_mode & 0o777
    return out


class DbFilePermissions(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="wp-perm-")
        self.db_path = os.path.join(self.tmp, "wp.db")
        self.script = os.path.join(self.tmp, "init.py")
        with open(self.script, "w") as fh:
            fh.write(_SNIPPET)

    def tearDown(self):
        subprocess.run(["rm", "-rf", self.tmp], check=False)

    def _init(self) -> None:
        # `umask 002` (group/world writable allowed) then a plain interpreter run.
        subprocess.run(
            ["bash", "-c", f"umask 002 && {sys.executable} {self.script}"],
            check=True,
            env={**os.environ, "WP_DB_PATH": self.db_path},
        )

    def test_fresh_db_is_owner_only_despite_loose_umask(self):
        self._init()
        modes = _modes(self.db_path)
        self.assertIn(".db", modes, "init_db did not create the database")
        for name, mode in modes.items():
            self.assertEqual(mode, 0o600, f"{name} is {oct(mode)}, expected 0o600")

    def test_preexisting_loose_db_is_tightened(self):
        self._init()
        os.chmod(self.db_path, 0o644)
        self.assertEqual(os.stat(self.db_path).st_mode & 0o777, 0o644)
        self._init()
        self.assertEqual(os.stat(self.db_path).st_mode & 0o777, 0o600)


if __name__ == "__main__":
    unittest.main(verbosity=2)
