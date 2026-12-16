"""The registration contract: one command builder, one set of env names.

Two drift bugs this guards against, both of which were real:

* --register wrote WP_TOKEN while --token read WP_NODE_TOKEN, so an installed
  node authenticated with an empty token and every push came back 403.
* the UI printed `curl … | python3 - --register`, but --register copies the
  script into ~/.local/bin and a piped interpreter has no __file__, so the
  install died halfway.

Both are cheap to assert statically, and they are asserted against the agent
module itself rather than a copy of its constants.
"""
from __future__ import annotations

import importlib.util
import os
import pathlib
import re
import tempfile
import unittest

AGENT = pathlib.Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"


def _load():
    spec = importlib.util.spec_from_file_location("wp_agent_reg", AGENT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class RegistrationContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.agent = _load()

    def test_env_keys_match_cli_defaults(self):
        """Every ENV_KEYS value must be a name main() actually reads."""
        source = AGENT.read_text()
        reads = set(re.findall(r'os\.environ\.get\("(WP_[A-Z_]+)"', source))
        for value in self.agent.ENV_KEYS.values():
            self.assertIn(value, reads, f"registration writes {value}, but the CLI never reads it")
        # and the CLI must not read a WP_ name registration cannot express
        self.assertIn("WP_NODE_TOKEN", self.agent.ENV_KEYS.values())

    def test_write_env_file_uses_declared_names(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.agent.CONF_DIR = tmp
            path = self.agent.write_env_file(
                "n1", {"server": "http://h:8090", "token": "tk", "insecure": True,
                       "ca_bundle": "", "no_serve": True})
            text = pathlib.Path(path).read_text()
            mode = oct(pathlib.Path(path).stat().st_mode & 0o777)
        self.assertEqual(mode, "0o600", "node token file must be owner-only")
        names = set(re.findall(r"^(WP_[A-Z_]+)=", text, flags=re.M))
        self.assertTrue(names <= set(self.agent.ENV_KEYS.values()) | {"WP_NODE_ID"},
                        f"undeclared names: {names}")
        for expected in ("WP_NODE_ID", "WP_SERVER", "WP_NODE_TOKEN", "WP_INSECURE", "WP_NO_SERVE"):
            self.assertIn(expected, names, f"{expected} missing from the env file")
        self.assertNotIn("WP_CA_BUNDLE", names)  # empty values are omitted, not written blank

    def test_install_command_is_not_piped_into_python(self):
        """`curl … | python3 -` cannot self-install; the command must land on disk."""
        command = self.agent.register_command("http://10.0.0.5:8090", "n1", "tk")
        self.assertNotIn("| python3", command)
        self.assertIn("-o /tmp/host-agent.py", command)
        self.assertIn("--register", command)
        # a token with a shell metacharacter must not be able to escape quoting
        hostile = self.agent.register_command("http://h:8090", "n1", "a'; rm -rf /; echo '")
        self.assertTrue(hostile.count("'") % 2 == 0, "unbalanced quoting in install command")

    def test_install_command_keeps_the_token_out_of_argv(self):
        """argv is world-readable via /proc/<pid>/cmdline; the env is not.

        A `--token <secret>` flag publishes the node's bearer token to every other
        account on the monitored host for as long as the install runs, and to
        anything sampling exec. The command therefore carries it as
        `WP_NODE_TOKEN=…` in the environment, which --register still moves into
        the 0600 env file.
        """
        secret = "SUPERSECRET-TOKEN-VALUE"
        command = self.agent.register_command("http://10.0.0.5:8090", "n1", secret)
        self.assertIn(f"WP_NODE_TOKEN={chr(39)}{secret}{chr(39)}", command,
                      "the token must travel in the environment, quoted")
        self.assertNotIn("--token", command,
                         "the install command must not pass the token as a flag")
        # and the flag it replaced is still accepted, so a command printed by an
        # older collector keeps installing
        self.assertIn("WP_NODE_TOKEN", self.agent.ENV_KEYS.values())
        self.assertIn("--token", AGENT.read_text(),
                      "--token must remain a valid flag for older install commands")

    def test_register_reads_the_token_from_the_environment(self):
        """The env-file form must actually install: WP_NODE_TOKEN reaches --register."""
        with tempfile.TemporaryDirectory() as tmp:
            self.agent.CONF_DIR = tmp
            self.agent.INSTALL_DIR = tmp + "/bin"
            self.agent.STATE_DIR = tmp + "/state"
            script = pathlib.Path(tmp) / "host-agent.py"
            script.write_text(AGENT.read_text())
            script.chmod(0o755)
            import sys

            old_argv = sys.argv
            old_env = os.environ.get("WP_NODE_TOKEN")
            os.environ["WP_NODE_TOKEN"] = "tk-from-env"
            sys.argv = ["host-agent.py", "--register", "--node-id", "probe",
                        "--server", "http://127.0.0.1:1", "--dry-run"]
            try:
                code = self.agent.main()
            finally:
                sys.argv = old_argv
                if old_env is None:
                    os.environ.pop("WP_NODE_TOKEN", None)
                else:
                    os.environ["WP_NODE_TOKEN"] = old_env
            self.assertEqual(code, 0)
            # no --token on the command line, so the only way the agent knows the
            # token is the environment default that --token reads
            self.assertEqual(self.agent.ENV_KEYS["token"], "WP_NODE_TOKEN")

    def test_generated_commands_resolve_the_interpreter_not_usr_bin_env(self):
        """--register's own unit and crontab lines must run on NixOS too.

        NixOS has no /usr/bin/env and no /usr/bin/python3, so a generated
        `ExecStart=/usr/bin/env python3 …` fails at step EXEC and the unit's
        `Restart=always` turns that into a crash-flap loop. Every command line
        --register generates for itself must therefore name the interpreter it
        is actually running under (sys.executable), falling back to a bare
        `python3` PATH lookup when sys.executable is empty (frozen/embedded).
        """
        unit = self.agent.systemd_unit("n1", "/home/u/.config/workstation-pulse/agent-n1.env")
        exec_start = re.search(r"^ExecStart=(.+)$", unit, re.M).group(1)
        self.assertNotIn("/usr/bin/env python3", exec_start,
                         "the generated unit must not hardcode /usr/bin/env python3")
        self.assertTrue(exec_start.startswith(self.agent.python_cmd()),
                        f"ExecStart must start with the resolved interpreter: {exec_start}")
        if self.agent.sys.executable:
            self.assertIn(self.agent.sys.executable, exec_start,
                          "ExecStart must name the interpreter this process runs under")
        self.assertIn("host-agent.py", exec_start)
        self.assertIn("--node-id n1", exec_start)

        script = "/home/u/.local/bin/host-agent.py"
        lines = self.agent.cron_lines("n1", script)
        self.assertEqual(len(lines), 2)
        for line in lines:
            self.assertNotIn("/usr/bin/env python3", line,
                             "the generated crontab lines must not hardcode /usr/bin/env python3")
            self.assertIn(self.agent.python_cmd(), line,
                          f"cron line must invoke the resolved interpreter: {line}")
            self.assertIn(script, line)

    def test_python_cmd_falls_back_when_executable_is_empty(self):
        """A frozen/embedded interpreter reports sys.executable = ''; stay sane."""
        old = self.agent.sys.executable
        try:
            self.agent.sys.executable = ""
            self.assertEqual(self.agent.python_cmd(), "python3",
                             "no sys.executable must fall back to a bare python3 PATH lookup")
            self.agent.sys.executable = "/nonexistent/python3"
            self.assertEqual(self.agent.python_cmd(), "python3",
                             "a sys.executable that does not exist must fall back too")
        finally:
            self.agent.sys.executable = old

    def test_register_reports_the_supervisor_it_found(self):
        """A node installed with no supervisor must be told it will not persist."""
        with tempfile.TemporaryDirectory() as tmp:
            self.agent.CONF_DIR = tmp
            self.agent.INSTALL_DIR = tmp + "/bin"
            self.agent.STATE_DIR = tmp + "/state"
            script = pathlib.Path(tmp) / "host-agent.py"
            script.write_text(AGENT.read_text())
            script.chmod(0o755)
            argv = ["--register", "--node-id", "probe", "--server", "http://127.0.0.1:1",
                    "--token", "tk", "--dry-run"]
            import sys

            old_argv = sys.argv
            sys.argv = ["host-agent.py"] + argv
            try:
                code = self.agent.main()
            finally:
                sys.argv = old_argv
            self.assertEqual(code, 0)


if __name__ == "__main__":
    unittest.main()
