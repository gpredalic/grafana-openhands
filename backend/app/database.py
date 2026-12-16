"""SQLite persistence for the node registry, pinned services and BMC settings.

Only *configuration* is persisted — telemetry lives in memory so nothing on the
dashboard can ever be a stale hard-coded number.
"""
from __future__ import annotations

import json
import os
import socket
import sqlite3
import time
from pathlib import Path

import aiosqlite

from .config import DB_PATH, SNMP_PORT, mkdirs

# Seed template for the node registry. Node ids, names and modes are fixed
# identity; the host addresses are NOT baked here — they are deployment
# configuration resolved at seed time by _resolve_node_hosts() from WP_* env
# vars (the app/config.py convention). The template carries only neutral
# placeholders (loopback for the local node, empty for the remote nodes) so a
# fresh install never ships a real LAN address: the operator points each node
# at its real host via env or the stack.env the installer writes.
#
# The default node id is env-driven (WP_DEFAULT_NODE_ID, defaulting to this
# machine's hostname) so a fresh install never ships a deployment-specific
# hostname. The remote seed nodes (ai-dev, vibe-workspace) are generic examples
# the operator renames or removes in the UI.
def _default_node_id() -> str:
    return os.environ.get("WP_DEFAULT_NODE_ID", "").strip() or socket.gethostname()


def _default_nodes() -> list[dict]:
    """Seed rows for the node registry, resolved at call (seed) time.

    The default node id is read from WP_DEFAULT_NODE_ID (or the machine hostname)
    here, not at import, so a test or a late env change is honoured.
    """
    node_id = _default_node_id()
    return [
        {
            "id": node_id,
            "name": node_id,
            "host": "",
            "mode": "local",
            "is_default": 1,
            "enabled": 1,
            "description": "Primary workstation node (local telemetry)",
            "bmc_host": "",
            "bmc_user": "",
            "bmc_password": "",
            "bmc_interface": "lanplus",
            "redfish_url": "",
            "agent_token": "",
            "agent_port": 8091,
        },
        {
            "id": "ai-dev",
            "name": "ai-dev",
            "host": "",
            "mode": "agent_poll",
            "is_default": 0,
            "enabled": 1,
            "description": "Incus VM — ai-dev (dashboard polls host-agent.py on :8091)",
            "bmc_host": "",
            "bmc_user": "",
            "bmc_password": "",
            "bmc_interface": "lanplus",
            "redfish_url": "",
            "agent_token": "",
            "agent_port": 8091,
        },
        {
            "id": "vibe-workspace",
            "name": "vibe-workspace",
            "host": "",
            "mode": "agent_poll",
            "is_default": 0,
            "enabled": 1,
            "description": "Incus VM — vibe-workspace (host-agent.py, push or poll)",
            "bmc_host": "",
            "bmc_user": "",
            "bmc_password": "",
            "bmc_interface": "lanplus",
            "redfish_url": "",
            "agent_token": "",
            "agent_port": 8091,
        },
    ]


# node id -> (env var, neutral default). The default is the address a fresh
# install uses when the operator has not set one yet: loopback for the local
# node, empty for the remote nodes (the collector then reports them unreachable
# until WP_NODE_*_HOST is set). None of these defaults is a real LAN address.
# The local node's env key is WP_NODE_LOCAL_HOST (generic, not deployment-specific).
_NODE_HOST_ENV = {
    "ai-dev": ("WP_NODE_AI_DEV_HOST", ""),
    "vibe-workspace": ("WP_NODE_VIBE_HOST", ""),
}


def _local_host_env_key(node_id: str) -> str:
    """Env key for the local node's host: WP_NODE_LOCAL_HOST (generic)."""
    return "WP_NODE_LOCAL_HOST"


def _resolve_node_hosts(nodes: list[dict]) -> list[dict]:
    """Return a copy of the seed rows with host addresses read from WP_* env.

    Resolved at seed time (not at import) so init_db() — and any test that sets
    the env first — sees the live configuration rather than a stale snapshot.
    """
    local_id = _default_node_id()
    out = []
    for node in nodes:
        row = dict(node)
        if node["id"] == local_id:
            env_key, default = _local_host_env_key(node["id"]), "127.0.0.1"
        else:
            env_key, default = _NODE_HOST_ENV.get(node["id"], ("", ""))
        row["host"] = os.environ.get(env_key, default).strip()
        out.append(row)
    return out

# Requested pins for the workstation service drawer (keyed by the default node,
# resolved at seed time).
def _default_pinned() -> dict[str, list[str]]:
    return {
        _default_node_id(): [
            "qwen38-flash-next",
            "incus",
            "incus.socket",
            "docker",
            "openhands",
        ]
    }

SCHEMA = """
CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    host TEXT NOT NULL DEFAULT '',
    mode TEXT NOT NULL DEFAULT 'local',
    is_default INTEGER NOT NULL DEFAULT 0,
    enabled INTEGER NOT NULL DEFAULT 1,
    description TEXT NOT NULL DEFAULT '',
    ssh_port INTEGER NOT NULL DEFAULT 22,
    ssh_user TEXT NOT NULL DEFAULT '',
    bmc_host TEXT NOT NULL DEFAULT '',
    bmc_user TEXT NOT NULL DEFAULT '',
    bmc_password TEXT NOT NULL DEFAULT '',
    bmc_interface TEXT NOT NULL DEFAULT 'lanplus',
    redfish_url TEXT NOT NULL DEFAULT '',
    redfish_user TEXT NOT NULL DEFAULT '',
    redfish_password TEXT NOT NULL DEFAULT '',
    agent_token TEXT NOT NULL DEFAULT '',
    agent_port INTEGER NOT NULL DEFAULT 8091,
    ping_port INTEGER NOT NULL DEFAULT 0,
    ping_probe TEXT NOT NULL DEFAULT 'auto',
    snmp_host TEXT NOT NULL DEFAULT '',
    snmp_port INTEGER NOT NULL DEFAULT 161,
    snmp_version TEXT NOT NULL DEFAULT '2c',
    snmp_community TEXT NOT NULL DEFAULT '',
    snmp_v3_user TEXT NOT NULL DEFAULT '',
    snmp_v3_auth_protocol TEXT NOT NULL DEFAULT 'SHA',
    snmp_v3_auth_password TEXT NOT NULL DEFAULT '',
    snmp_v3_priv_protocol TEXT NOT NULL DEFAULT 'AES',
    snmp_v3_priv_password TEXT NOT NULL DEFAULT '',
    updated_at REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS pinned_services (
    node_id TEXT NOT NULL,
    unit TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (node_id, unit)
);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
"""

COLUMNS = [
    "id", "name", "host", "mode", "is_default", "enabled", "description",
    "ssh_port", "ssh_user", "bmc_host", "bmc_user", "bmc_password",
    "bmc_interface", "redfish_url", "redfish_user", "redfish_password",
    "agent_token", "agent_port",
    "ping_port", "ping_probe",
    "snmp_host", "snmp_port", "snmp_version", "snmp_community",
    "snmp_v3_user", "snmp_v3_auth_protocol", "snmp_v3_auth_password",
    "snmp_v3_priv_protocol", "snmp_v3_priv_password",
    "updated_at",
]


def _connect_sync() -> sqlite3.Connection:
    mkdirs()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _migrate(conn: sqlite3.Connection) -> None:
    """Add columns introduced after the first release."""
    existing = {r[1] for r in conn.execute("PRAGMA table_info(nodes)")}
    for column, decl in (("agent_port", "INTEGER NOT NULL DEFAULT 8091"),
                         ("redfish_user", "TEXT NOT NULL DEFAULT ''"),
                         ("redfish_password", "TEXT NOT NULL DEFAULT ''"),
                         # reachability tier: ping by IP, and SNMP MIB polling
                         ("ping_port", "INTEGER NOT NULL DEFAULT 0"),
                         ("ping_probe", "TEXT NOT NULL DEFAULT 'auto'"),
                         ("snmp_host", "TEXT NOT NULL DEFAULT ''"),
                         ("snmp_port", "INTEGER NOT NULL DEFAULT 161"),
                         ("snmp_version", "TEXT NOT NULL DEFAULT '2c'"),
                         ("snmp_community", "TEXT NOT NULL DEFAULT ''"),
                         ("snmp_v3_user", "TEXT NOT NULL DEFAULT ''"),
                         ("snmp_v3_auth_protocol", "TEXT NOT NULL DEFAULT 'SHA'"),
                         ("snmp_v3_auth_password", "TEXT NOT NULL DEFAULT ''"),
                         ("snmp_v3_priv_protocol", "TEXT NOT NULL DEFAULT 'AES'"),
                         ("snmp_v3_priv_password", "TEXT NOT NULL DEFAULT ''")):
        if column not in existing:
            conn.execute(f"ALTER TABLE nodes ADD COLUMN {column} {decl}")


def _harden_file_permissions() -> None:
    """Keep the DB owner-only even when launched outside the systemd units.

    The units set UMask=0077, but `./run.sh`, tests and the nohup fallback do not,
    and this file holds BMC/Redfish passwords plus per-node agent tokens. SQLite
    journal/WAL siblings inherit the same restriction.
    """
    for suffix in ("", "-journal", "-wal", "-shm"):
        path = Path(f"{DB_PATH}{suffix}")
        if path.exists():
            try:
                os.chmod(path, 0o600)
            except OSError:
                pass


def _precreate_db_file() -> None:
    """sqlite creates the DB with the process umask, so touch it 0600 first."""
    try:
        Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
        os.open(str(DB_PATH), os.O_RDWR | os.O_CREAT, 0o600)
    except OSError:
        pass


def init_db() -> None:
    """Create schema and seed the node registry on first run."""
    _precreate_db_file()
    conn = _connect_sync()
    try:
        conn.executescript(SCHEMA)
        _migrate(conn)
        count = conn.execute("SELECT COUNT(*) FROM nodes").fetchone()[0]
        if count == 0:
            now = time.time()
            # Host addresses come from WP_* env at seed time, never from a
            # literal baked into this file.
            for node in _resolve_node_hosts(_default_nodes()):
                row = {c: node.get(c, "") for c in COLUMNS}
                row["updated_at"] = now
                row.setdefault("ssh_port", 22)
                row["ssh_port"] = 22
                row["redfish_user"] = ""
                row["redfish_password"] = ""
                # NOT NULL integer columns cannot take ""; a seeded node has no
                # ping port (0 = "use WP_PING_DEFAULT_PORT") and defaults to 161.
                row["ping_port"] = node.get("ping_port", 0)
                row["ping_probe"] = node.get("ping_probe") or "auto"
                row["snmp_port"] = node.get("snmp_port", SNMP_PORT)
                row["snmp_version"] = node.get("snmp_version") or "2c"
                row["snmp_v3_auth_protocol"] = node.get("snmp_v3_auth_protocol") or "SHA"
                row["snmp_v3_priv_protocol"] = node.get("snmp_v3_priv_protocol") or "AES"
                placeholders = ",".join("?" for _ in COLUMNS)
                conn.execute(
                    f"INSERT INTO nodes ({','.join(COLUMNS)}) VALUES ({placeholders})",
                    [row[c] for c in COLUMNS],
                )
            for node_id, units in _default_pinned().items():
                for pos, unit in enumerate(units):
                    conn.execute(
                        "INSERT OR IGNORE INTO pinned_services (node_id, unit, position) VALUES (?,?,?)",
                        (node_id, unit, pos),
                    )
        conn.commit()
    finally:
        conn.close()
    # -wal/-journal/-shm siblings are created during the session above.
    _harden_file_permissions()


# Write-only fields. list_nodes() substitutes SECRET_KEEP for a stored value;
# upsert_node() reads it back as "unchanged", so the pair cannot drift apart.
# The SNMP community and the v3 passphrases belong here for the same reason the
# BMC passwords do: the modal PUTs the whole object back, so a literal "***"
# coming from a redacted GET must never be stored as a real credential.
SECRET_FIELDS = ("bmc_password", "redfish_password", "agent_token",
                 "snmp_community", "snmp_v3_auth_password", "snmp_v3_priv_password")
SECRET_KEEP = "***"

# Which redacted secret has a value, so the UI can say "stored" without ever
# seeing it. Names are the field plus `_set`, except the pre-existing agent one.
SECRET_SET_FLAGS = {
    "bmc_password": "bmc_password_set",
    "redfish_password": "redfish_password_set",
    "agent_token": "has_agent_token",
    "snmp_community": "snmp_community_set",
    "snmp_v3_auth_password": "snmp_v3_auth_password_set",
    "snmp_v3_priv_password": "snmp_v3_priv_password_set",
}


async def list_nodes(redact: bool = True) -> list[dict]:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute("SELECT * FROM nodes ORDER BY is_default DESC, name ASC")
        rows = [dict(r) for r in await cur.fetchall()]
    if redact:
        for row in rows:
            _redact(row)
    return rows


def _redact(row: dict) -> None:
    for secret in SECRET_FIELDS:
        row[SECRET_SET_FLAGS[secret]] = bool(row.get(secret))
        row[secret] = SECRET_KEEP if row.get(secret) else ""


async def get_node(node_id: str) -> dict | None:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute("SELECT * FROM nodes WHERE id = ?", (node_id,))
        row = await cur.fetchone()
        return dict(row) if row else None


async def upsert_node(payload: dict) -> dict:
    node_id = payload.get("id") or _slug(payload.get("name") or payload.get("host") or "node")
    existing = await get_node(node_id)
    row = dict(existing or {})
    for key in COLUMNS:
        if key in payload and payload[key] is not None:
            row[key] = payload[key]
    if row.get("agent_port") in ("", None):
        row["agent_port"] = 8091
    else:
        try:
            row["agent_port"] = int(row["agent_port"])
        except (TypeError, ValueError):
            row["agent_port"] = 8091
    # snmp_port/ping_port arrive as strings from the form; 0 for ping_port means
    # "not set", which reachability.py resolves to WP_PING_DEFAULT_PORT.
    if row.get("snmp_port") in ("", None):
        row["snmp_port"] = SNMP_PORT
    else:
        try:
            row["snmp_port"] = int(row["snmp_port"])
        except (TypeError, ValueError):
            row["snmp_port"] = SNMP_PORT
    if row.get("ping_port") in (None, ""):
        row["ping_port"] = 0
    else:
        try:
            row["ping_port"] = int(row["ping_port"])
        except (TypeError, ValueError):
            row["ping_port"] = 0
    if str(row.get("snmp_version") or "").strip().lower().lstrip("v") not in ("1", "2c", "3"):
        row["snmp_version"] = "2c"
    else:
        row["snmp_version"] = str(row["snmp_version"]).strip().lower().lstrip("v")
    if str(row.get("ping_probe") or "").strip().lower() not in ("auto", "tcp", "icmp"):
        row["ping_probe"] = "auto"
    else:
        row["ping_probe"] = str(row["ping_probe"]).strip().lower()
    row["id"] = node_id
    row.setdefault("name", node_id)
    row.setdefault("host", "")
    row.setdefault("mode", "local")
    row.setdefault("is_default", 0)
    row.setdefault("enabled", 1)
    row.setdefault("description", "")
    row.setdefault("ssh_port", 22)
    row.setdefault("ssh_user", "")
    row.setdefault("bmc_host", "")
    row.setdefault("bmc_user", "")
    row.setdefault("bmc_password", "")
    row.setdefault("bmc_interface", "lanplus")
    row.setdefault("redfish_url", "")
    row.setdefault("redfish_user", "")
    row.setdefault("redfish_password", "")
    row.setdefault("agent_token", "")
    row.setdefault("agent_port", 8091)
    row.setdefault("ping_port", 0)
    row.setdefault("ping_probe", "auto")
    row.setdefault("snmp_host", "")
    row.setdefault("snmp_port", SNMP_PORT)
    row.setdefault("snmp_version", "2c")
    row.setdefault("snmp_community", "")
    row.setdefault("snmp_v3_user", "")
    row.setdefault("snmp_v3_auth_protocol", "SHA")
    row.setdefault("snmp_v3_auth_password", "")
    row.setdefault("snmp_v3_priv_protocol", "AES")
    row.setdefault("snmp_v3_priv_password", "")
    row["updated_at"] = time.time()

    # Secrets are write-only through the API. A blank/absent value means "keep what
    # we already had" (the UI never round-trips them); an explicit null means clear,
    # so a rotated or decommissioned credential can actually be removed.
    if existing:
        for secret in SECRET_FIELDS:
            if secret in payload and payload[secret] is None:
                row[secret] = ""
            elif not payload.get(secret) or payload[secret] == SECRET_KEEP:
                # SECRET_KEEP matters: GET hands back the placeholder, and the
                # modal PUTs the whole object, so an untouched "***" must not be
                # stored as a real credential (it would break ipmitool/token auth).
                row[secret] = existing.get(secret) or ""

    values = [row[c] for c in COLUMNS]
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            f"INSERT INTO nodes ({','.join(COLUMNS)}) VALUES ({','.join('?' for _ in COLUMNS)}) "
            f"ON CONFLICT(id) DO UPDATE SET {','.join(c + '=excluded.' + c for c in COLUMNS[1:])}",
            values,
        )
        if row.get("is_default"):
            await db.execute("UPDATE nodes SET is_default = 0 WHERE id <> ?", (node_id,))
        await db.commit()
    return await get_node(node_id)


async def delete_node(node_id: str) -> bool:
    async with aiosqlite.connect(DB_PATH) as db:
        cur = await db.execute("DELETE FROM nodes WHERE id = ?", (node_id,))
        await db.execute("DELETE FROM pinned_services WHERE node_id = ?", (node_id,))
        await db.commit()
        return cur.rowcount > 0


async def list_pinned(node_id: str) -> list[str]:
    async with aiosqlite.connect(DB_PATH) as db:
        cur = await db.execute(
            "SELECT unit FROM pinned_services WHERE node_id = ? ORDER BY position ASC", (node_id,)
        )
        return [r[0] for r in await cur.fetchall()]


async def set_pinned(node_id: str, units: list[str]) -> list[str]:
    cleaned = []
    for unit in units:
        unit = (unit or "").strip()
        if unit and unit not in cleaned:
            cleaned.append(unit)
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("DELETE FROM pinned_services WHERE node_id = ?", (node_id,))
        for pos, unit in enumerate(cleaned):
            await db.execute(
                "INSERT INTO pinned_services (node_id, unit, position) VALUES (?,?,?)",
                (node_id, unit, pos),
            )
        await db.commit()
    return cleaned


async def toggle_pinned(node_id: str, unit: str) -> list[str]:
    current = await list_pinned(node_id)
    if unit in current:
        current = [u for u in current if u != unit]
    else:
        current.insert(0, unit)
    return await set_pinned(node_id, current)


async def get_setting(key: str, default=None):
    async with aiosqlite.connect(DB_PATH) as db:
        cur = await db.execute("SELECT value FROM settings WHERE key = ?", (key,))
        row = await cur.fetchone()
        if not row:
            return default
        try:
            return json.loads(row[0])
        except ValueError:
            return row[0]


async def set_setting(key: str, value) -> None:
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            (key, json.dumps(value)),
        )
        await db.commit()


def _slug(text: str) -> str:
    out = []
    for ch in (text or "").strip().lower():
        if ch.isalnum() or ch in "-_":
            out.append(ch)
        else:
            out.append("-")
    return "".join(out).strip("-") or "node"
