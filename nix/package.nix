# Workstation Pulse host-agent — Nix package.
#
# WHY A WRAPPER AND NOT `ExecStart=/usr/bin/env python3 …`:
# NixOS has no /usr/bin/env and no /usr/bin/python3, so a unit that execs
# either fails at step EXEC and `Restart=always` turns that into a flap loop
# (this bit the repo once — see backend/tests/test_deploy_consistency.py,
# test_agent_unit_runs_on_nixos). This package fixes it three ways:
#   1. the installed script's `#!/usr/bin/env python3` shebang is rewritten to
#      the nixpkgs interpreter (otherwise the kernel exec fails on NixOS even
#      with a wrapped PATH),
#   2. wrapProgram pins an explicit interpreter + PATH,
#   3. the interpreter is python3.withPackages([psutil]), so the optional psutil
#      import succeeds inside the wrapper (see below).
#
# RUNTIME DEPENDENCIES (read from backend/agent/host-agent.py, not guessed):
#   * The agent is stdlib-only Python: argparse, json, os, platform, re,
#     secrets, shutil, socket, ssl, subprocess, sys, tempfile, threading,
#     time, urllib, http.server. backend/requirements.txt belongs to the
#     *collector* (fastapi/uvicorn/…), not to this agent.
#   * psutil is OPTIONAL (imported in a try/except near the top of the file);
#     without it the agent falls back to /proc for CPU/memory/IO. We still
#     ship it — via python3.withPackages, which is the only supported way to
#     give makeWrapper an interpreter that carries extra packages (a bare
#     `pythonPath` attribute is NOT wired into the wrapper by mkDerivation).
#   * External tools the agent probes with shutil.which: sensors (lm_sensors),
#     zpool/zfs (zfs), ipmitool, incus, systemctl (systemd), nvidia-smi
#     (NVIDIA driver), uptime (coreutils). Missing tools degrade to
#     `unavailable` sections, never to crashes.
#
# nvidia-smi lives in the NVIDIA driver package, which on NixOS is usually
# installed outside the store (hardware.nvidia.package) — hence the PATH
# append of /run/current-system/sw/bin and /run/wrappers/bin below, and the
# optional `nvidiaPackage` input for hosts that want it pinned explicitly.
# The NixOS module auto-wires it from config.hardware.nvidia.package.
# (Source filtering: lib.fileset.toSource below — needs a recent nixpkgs, it
# was experimental before Nix 2.24; older trees keep the clean-source filter.)
{
  lib,
  stdenv,
  python3,
  makeWrapper,
  coreutils,
  gnugrep,
  gawk,
  procps,
  util-linux,
  iproute2,
  systemd,
  lm_sensors,
  zfs,
  ipmitool,
  incus,
  nvidiaPackage ? null,
}:

stdenv.mkDerivation rec {
  pname = "workstation-pulse-agent";
  version = "1.0.0";

  # Only the agent file enters the derivation; the rest of the repo is
  # irrelevant here. lib.fileset keeps exactly backend/agent/host-agent.py
  # (lib.fileset needs a recent nixpkgs — it was experimental before Nix 2.24).
  # fileset.toSource preserves paths relative to `root`, so the file lands at
  # $src/backend/agent/host-agent.py.
  src = lib.fileset.toSource {
    root = ../.;
    fileset = ../backend/agent/host-agent.py;
  };

  nativeBuildInputs = [ makeWrapper ];

  dontBuild = true;

  installPhase = ''
    runHook preInstall

    install -Dm755 $src/backend/agent/host-agent.py $out/bin/workstation-pulse-agent

    # Rewrite the `#!/usr/bin/env python3` shebang to the nixpkgs interpreter:
    # NixOS has no /usr/bin/env, so the kernel would fail the exec before any
    # wrapper PATH could help. The interpreter carries psutil so the agent's
    # optional `import psutil` succeeds even where PYTHONPATH is unset.
    sed -i '1s|^#!/usr/bin/env python3$|#!${(python3.withPackages (ps: [ ps.psutil ])).interpreter}|' \
      $out/bin/workstation-pulse-agent

    # Telemetry utilities the agent probes for (see header comment). All are
    # optional at runtime — the agent reports `unavailable` for whatever is
    # missing — but shipping them means a default install reports real data.
    # The python interpreter itself is python3.withPackages([psutil]) so the
    # wrapper runs the agent with psutil importable.
    wrapProgram $out/bin/workstation-pulse-agent \
      --prefix PATH : ${lib.makeBinPath ([
        (python3.withPackages (ps: [ ps.psutil ]))
        coreutils        # uptime, sleep, …
        gnugrep          # grep
        gawk             # awk
        procps           # ps, free, …
        util-linux       # lsblk, …
        iproute2         # ip, ss
        systemd          # systemctl (services section)
        lm_sensors       # sensors (thermals)
        zfs              # zpool / zfs (storage)
        ipmitool         # BMC/IPMI
        incus            # incus (containers)
      ] ++ lib.optional (nvidiaPackage != null) nvidiaPackage)} \
      --suffix PATH : /run/current-system/sw/bin:/run/wrappers/bin

    runHook postInstall
  '';

  meta = with lib; {
    description = "Workstation Pulse host-agent: single-file telemetry collector that pushes to the dashboard";
    homepage = "https://github.com/example/workstation-pulse";
    # No LICENSE file ships in this repo; set the real license when one is added.
    license = licenses.unfree;
    platforms = platforms.linux;
    mainProgram = "workstation-pulse-agent";
  };
}