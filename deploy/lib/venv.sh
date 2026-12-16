#!/usr/bin/env bash
# Shared Python-environment helpers for the Workstation Pulse installers and run.sh.
#
#   source deploy/lib/venv.sh
#   wp_venv_dir="$PREFIX/venv"
#   wp_venv_create "$wp_venv_dir" "$PREFIX/backend/requirements.txt"
#   PY="$(wp_venv_python "$wp_venv_dir")"
#
# Why an isolated venv. Ubuntu 24.04 (and Debian 12+) ship /usr/bin/python3 with
# `EXTERNALLY-MANAGED` in its stdlib dir, per PEP 668. Any `pip install` aimed at
# that interpreter — including `pip install --user`, which most people reach for
# first in a rootless install — is refused outright:
#
#   error: externally-managed-environment
#   × This environment is externally managed
#
# Reproduced here (verified, not assumed) with a stdlib tree carrying the marker:
#   $ mkdir -p /tmp/extpy/lib && cp -a /usr/local/lib/python3.13/. /tmp/extpy/lib/python3.13/
#   $ printf '[externally-managed]\nError = ...\n' > /tmp/extpy/lib/python3.13/EXTERNALLY-MANAGED
#   $ PYTHONHOME=/tmp/extpy python3 -m pip install --user psutil   -> exit 1, the error above
#   $ PYTHONHOME=/tmp/extpy python3 -m venv /tmp/venv_ext && /tmp/venv_ext/bin/python -m pip install psutil
#     -> exit 0   (pip exempts a running venv: running_under_virtualenv() short-circuits
#                  the marker check, so the venv is the fix, not a workaround flag)
# `--break-system-packages` would also silence it, and is deliberately not used: it
# lets pip overwrite files the distro's package manager owns.
#
# The venv is created with --system-site-packages on purpose: the stack has
# historically run on distro/system packages, and a host that already has
# fastapi/uvicorn installed (or has no network for a first pip run) must keep
# working after this change. Packages installed into the venv shadow the system
# ones; nothing is written outside the venv.
#
# host-agent.py is NOT part of this: it is stdlib-only by design (guarded by
# backend/tests/test_agent_stdlib_only.py) and must never need a venv, pip, or
# network package access on a monitored machine.

# Print the interpreter inside a venv, or nothing when it does not exist.
wp_venv_python() { # $1 = venv dir
  local p="$1/bin/python"
  [[ -x "$p" ]] && printf '%s' "$p"
}

# True when the *system* interpreter refuses pip installs (PEP 668).
wp_python_is_externally_managed() { # $1 = interpreter
  local py="${1:-python3}"
  [[ -n "${VIRTUAL_ENV:-}" ]] && return 1
  "$py" - <<'PY' 2>/dev/null
import os, sys, sysconfig
raise SystemExit(0 if (sys.prefix == sys.base_prefix and os.path.isfile(
    os.path.join(sysconfig.get_path("stdlib"), "EXTERNALLY-MANAGED"))) else 1)
PY
}

# True when every collector dependency already imports. pysnmp is deliberately
# not in this list: requirements.txt carries it, but the collector runs without it
# (the SNMP tier falls back to the net-snmp CLI and reports reason=tool_missing),
# so a host that cannot fetch it must still install and start.
wp_deps_importable() { # $1 = interpreter
  local py="${1:-python3}"
  "$py" -c 'import fastapi, uvicorn, psutil, aiosqlite, websockets, httpx' >/dev/null 2>&1
}

# Report optional tiers the chosen interpreter can or cannot serve.
wp_optional_deps_report() { # $1 = interpreter
  local py="${1:-python3}"
  if "$py" -c 'import pysnmp' >/dev/null 2>&1; then
    wp_venv_log "SNMP tier: pysnmp available"
  else
    wp_venv_log "SNMP tier: pysnmp not importable — snmp-mode nodes will report"
    wp_venv_log "  reason=tool_missing unless the net-snmp CLI is installed."
  fi
  if command -v snmpget >/dev/null 2>&1; then
    wp_venv_log "SNMP tier: net-snmp CLI present ($(command -v snmpget))"
  fi
}

# Create the venv and install the collector's requirements into it.
# Prints an actionable line and returns non-zero when the host cannot do it,
# rather than leaving a half-built environment behind.
wp_venv_create() { # $1 = venv dir, $2 = requirements file
  local dir="$1" reqs="$2" base="${WP_PYTHON_BASE:-python3}" out rc flags=()
  # --system-site-packages keeps the pre-venv behaviour working: a host that
  # already has the packages (distro, user site, or an earlier install) reuses
  # them instead of re-downloading, and pip will not reinstall what is satisfied.
  # Set WP_VENV_ISOLATED=1 for a hermetic environment that carries its own copy of
  # every requirement, independent of what the host's python has.
  [[ "${WP_VENV_ISOLATED:-0}" == "1" ]] || flags+=(--system-site-packages)
  if [[ -x "$dir/bin/python" ]]; then
    return 0
  fi
  command -v "$base" >/dev/null 2>&1 || { wp_venv_log "no $base on this host — install Python 3.12+"; return 1; }
  if ! out="$("$base" -m venv "${flags[@]}" "$dir" 2>&1)"; then
    # The usual cause on Debian/Ubuntu is a missing python3-venv (ensurepip), and
    # the raw traceback does not say so; surface the package to install instead.
    wp_venv_log "could not create the venv at $dir"
    printf '%s\n' "$out" | grep -iE "ensurepip|No module named|Command '['" | head -3 | sed "s/^/$(wp_venv_prefix)  /" >&2
    wp_venv_log "  fix: sudo apt install python3-venv  (Debian/Ubuntu)" >&2
    wp_venv_log "       sudo dnf install python3-pip    (Fedora/RHEL)" >&2
    wp_venv_log "  or point the install at an existing environment: WP_PYTHON=/path/to/python" >&2
    rm -rf "$dir"
    return 1
  fi
  if [[ ! -x "$dir/bin/python" ]]; then
    wp_venv_log "venv created but $dir/bin/python is missing — refusing to continue"
    return 1
  fi
  if [[ ! -f "$reqs" ]]; then
    wp_venv_log "no requirements file at $reqs; skipping the dependency install"
    return 0
  fi
  if ! out="$("$dir/bin/python" -m pip install --quiet --disable-pip-version-check -r "$reqs" 2>&1)"; then
    rc=$?
    wp_venv_log "pip install -r $reqs failed inside the venv (exit $rc)"
    printf '%s\n' "$out" | tail -3 | sed "s/^/$(wp_venv_prefix)  /" >&2
    if wp_deps_importable "$dir/bin/python"; then
      wp_venv_log "  the system packages already satisfy the imports — continuing with those"
      return 0
    fi
    wp_venv_log "  this host has no usable fastapi/uvicorn/psutil and no way to fetch them." >&2
    wp_venv_log "  offline option: copy wheels next to the install and run" >&2
    wp_venv_log "    $dir/bin/python -m pip install --no-index --find-links /path/to/wheels -r $reqs" >&2
    return 1
  fi
  "$dir/bin/python" -c 'import fastapi, uvicorn, psutil, aiosqlite, websockets, httpx' >/dev/null 2>&1 || {
    wp_venv_log "venv built, but the collector imports still fail under $dir/bin/python" >&2
    return 1
  }
  return 0
}

# Overridable so run.sh keeps its own prefix in messages.
wp_venv_prefix() { printf '%s' "${WP_VENV_LOG_PREFIX:-[venv]}"; }
wp_venv_log() { printf '%s %s\n' "$(wp_venv_prefix)" "$*"; }

# Resolve the interpreter to run the collector with, without creating anything.
# Precedence: an explicit WP_PYTHON, then a venv shipped with this install, then
# the caller's own venv, then the system interpreter. Always prints a candidate;
# returns 1 when the preferred one does not exist, so callers can complain with
# the path that is missing rather than silently starting something else.
wp_resolve_python() { # $1 = tree root that may hold venv/ or .venv/
  local root="$1" cand fallback=""
  if [[ -n "${WP_PYTHON:-}" ]]; then
    if [[ -x "$WP_PYTHON" ]]; then printf '%s' "$WP_PYTHON"; return 0; fi
    cand="$(command -v "$WP_PYTHON" 2>/dev/null || true)"
    [[ -n "$cand" ]] && { printf '%s' "$cand"; return 0; }
    fallback="$WP_PYTHON"
  fi
  for cand in "$root/venv/bin/python" "$root/.venv/bin/python" \
              "${HOME:-}/.local/share/workstation-pulse/venv/bin/python"; do
    [[ -x "$cand" ]] && { printf '%s' "$cand"; return 0; }
  done
  if [[ -n "${VIRTUAL_ENV:-}" && -x "$VIRTUAL_ENV/bin/python" ]]; then
    printf '%s' "$VIRTUAL_ENV/bin/python"; return 0
  fi
  fallback="${fallback:-${WP_PYTHON_BASE:-python3}}"
  # Record/return an absolute path: stack.env and the systemd ExecStart rewrite
  # both exec this value directly, and systemd does no PATH lookup on ExecStart.
  if [[ "$fallback" != */* ]] && command -v "$fallback" >/dev/null 2>&1; then
    fallback="$(command -v "$fallback")"
  fi
  printf '%s' "$fallback"
  [[ ! -x "$fallback" ]] && return 1
  return 0
}
