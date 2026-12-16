import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Plus, Save, Server, ShieldAlert, Trash2, X } from "lucide-react";

import { AdminRequiredError, adminToken, api, setAdminToken, transportOrigin } from "../lib/socket";
import type { NodeConfig } from "../lib/types";

const MODES: { value: NodeConfig["mode"]; label: string; hint: string }[] = [
  { value: "local", label: "Local (this machine)", hint: "collectors run inside the FastAPI process" },
  { value: "ssh", label: "SSH into host", hint: "same collectors, wrapped in ssh — needs key auth" },
  { value: "agent_poll", label: "host-agent (dashboard polls)", hint: "agent serves :8091/telemetry.json, backend pulls it" },
  { value: "agent_push", label: "host-agent (agent pushes)", hint: "agent POSTs /api/agent/push every 1.5s" },
];

const EMPTY: Partial<NodeConfig> = {
  name: "",
  host: "",
  mode: "agent_poll",
  description: "",
  enabled: 1,
  ssh_port: 22,
  ssh_user: "",
  agent_port: 8091,
  bmc_host: "",
  bmc_user: "",
  bmc_password: "",
  bmc_interface: "lanplus",
  redfish_url: "",
  redfish_user: "",
  redfish_password: "",
};

export function NodeModal({
  open,
  node,
  onClose,
  onSaved,
}: {
  open: boolean;
  node: NodeConfig | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Partial<NodeConfig>>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [install, setInstall] = useState<{ command?: string; note?: string }>({});
  const [copied, setCopied] = useState(false);
  const [needsAdmin, setNeedsAdmin] = useState(false);
  const [adminDraft, setAdminDraft] = useState("");

  function noteFailure(err: unknown) {
    const message = (err as Error).message;
    setError(message);
    const guarded = err instanceof AdminRequiredError;
    // a 503 has no token to paste; only 401/403 mean "supply the credential"
    setNeedsAdmin(guarded ? err.needsAdmin : /invalid X-Admin-Token/i.test(message));
  }

  function applyAdmin() {
    setAdminToken(adminDraft.trim() || null);
    setAdminDraft("");
    setNeedsAdmin(false);
    setError(null);
  }

  /* The install command is built by the collector (register_command) so the CLI,
     the docs and this modal cannot drift apart, and so the token it mints is the
     one the DB actually holds. */
  async function fetchCommand() {
    if (!node) return;
    setError(null);
    try {
      const res = await api<{ command: string; token: string }>(`/api/nodes/${node.id}/register`, {
        method: "POST",
        body: JSON.stringify({ server: transportOrigin() }),
      });
      setInstall({ command: res.command });
    } catch (err) {
      noteFailure(err);
      setInstall({ note: (err as Error).message });
    }
  }

  async function copyCommand() {
    if (!install.command) return;
    try {
      await navigator.clipboard.writeText(install.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      setInstall({ ...install, note: "clipboard blocked — select the text and copy manually" });
    }
  }

  useEffect(() => {
    if (!open) return;
    setError(null);
    setToken(null);
    setInstall({});
    setCopied(false);
    setForm(
      node
        ? {
            ...node,
            bmc_password: "",
            redfish_password: "",
            agent_token: "",
          }
        : { ...EMPTY },
    );
  }, [open, node]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const set = (key: keyof NodeConfig, value: unknown) => setForm((f) => ({ ...f, [key]: value }));

  async function save() {
    setSaving(true);
    setError(null);
    try {
      if (node) await api(`/api/nodes/${node.id}`, { method: "PUT", body: JSON.stringify(form) });
      else await api("/api/nodes", { method: "POST", body: JSON.stringify(form) });
      onSaved();
      onClose();
    } catch (err) {
      noteFailure(err);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!node) return;
    setError(null);
    try {
      await api(`/api/nodes/${node.id}`, { method: "DELETE" });
      onSaved();
      onClose();
    } catch (err) {
      noteFailure(err);
    }
  }

  async function rotateToken() {
    if (!node) return;
    try {
      const res = await api<{ token: string }>(`/api/nodes/${node.id}/token`, { method: "POST" });
      setToken(res.token);
      setInstall({});
    } catch (err) {
      noteFailure(err);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: "color-mix(in oklab, var(--bg) 65%, transparent)", backdropFilter: "blur(7px)" }}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
            <motion.div
              key="modal"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
              className="neu w-full max-w-3xl p-6 sm:p-8"
            >
              <header className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="label flex items-center gap-1.5">
                    <Server size={12} /> node registry · sqlite
                  </p>
                  <h2 className="mt-1 text-[1.4rem] font-extrabold">
                    {node ? `Edit ${node.name}` : "Add Node / BMC"}
                  </h2>
                  <p className="mt-1 max-w-md text-[0.76rem] font-bold ink-3">
                    {node
                      ? "Secrets are stored server-side; leave a credential blank to keep the existing value."
                      : "Pre-configured nodes stream live the moment an agent or collector can reach them."}
                  </p>
                </div>
                <button onClick={onClose} className="neu-btn h-9 w-9 shrink-0 items-center justify-center" aria-label="close">
                  <X size={16} />
                </button>
              </header>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Node name" value={String(form.name ?? "")} onChange={(v) => set("name", v)} placeholder="my-workstation" />
                <Field label="Host / address" value={String(form.host ?? "")} onChange={(v) => set("host", v)} placeholder="192.168.1.50" />
                <div className="sm:col-span-2">
                  <Field label="Description" value={String(form.description ?? "")} onChange={(v) => set("description", v)} placeholder="AMD Ryzen 9 / 4× RTX PRO Blackwell / ZFS" />
                </div>

                <div className="sm:col-span-2">
                  <span className="label">Collection mode</span>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {MODES.map((m) => (
                      <button
                        key={m.value}
                        onClick={() => set("mode", m.value)}
                        className={`rounded-[16px] p-3 text-left transition-all ${form.mode === m.value ? "neu-inset" : "neu-tile"}`}
                      >
                        <p className="text-[0.8rem] font-extrabold" style={{ color: form.mode === m.value ? "var(--c-live)" : "var(--ink)" }}>
                          {m.label}
                        </p>
                        <p className="mt-0.5 text-[0.68rem] font-bold ink-3">{m.hint}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {(form.mode === "agent_poll" || form.mode === "agent_push") && (
                  <div className="sm:col-span-2 rounded-[18px] p-4 neu-tile">
                    <p className="label flex items-center gap-1.5">
                      <KeyRound size={12} /> host-agent
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <NumberField label="Agent port" value={Number(form.agent_port ?? 8091)} onChange={(v) => set("agent_port", v)} />
                      <div className="flex items-end">
                        <p className="num text-[0.68rem] font-bold ink-3">
                          {node?.agent_token_set || node?.has_agent_token
                            ? "token set — rotate to replace"
                            : "no token: any agent claiming this node id is accepted"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {node && (
                        <button onClick={rotateToken} className="neu-btn px-3 py-1.5 text-[0.7rem]">
                          Rotate token
                        </button>
                      )}
                      {token && (
                        <code className="num rounded-full neu-inset px-3 py-1.5 text-[0.68rem]" style={{ color: "var(--c-warn)" }}>
                          {token}
                        </code>
                      )}
                      {node && !token && (
                        <button onClick={fetchCommand} className="neu-btn px-3 py-1.5 text-[0.7rem]">
                          Get install command
                        </button>
                      )}
                    </div>
                    {install.command ? (
                      <div className="mt-3">
                        <p className="label">paste on {node?.id ?? form.id} — stdlib python3 only, no pip</p>
                        <pre className="num mt-1.5 overflow-x-auto rounded-[16px] p-3 text-[0.66rem] leading-relaxed neu-inset">
                          {install.command}
                        </pre>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button onClick={copyCommand} className="neu-btn px-3 py-1.5 text-[0.7rem]">
                            {copied ? "Copied" : "Copy command"}
                          </button>
                          {copied && <span className="num text-[0.66rem] font-bold ink-3">token is shown once — it is not stored retrievably</span>}
                        </div>
                        <p className="num mt-2 break-all text-[0.64rem] font-bold ink-3">
                          saves the token in ~/.config/workstation-pulse/agent-&lt;node&gt;.env (0600), not in the unit file
                        </p>
                      </div>
                    ) : (
                      <p className="num mt-3 break-all text-[0.66rem] font-bold ink-3">
                        {install.note ?? `Save the node, then “Get install command” mints its token and prints the one-line installer.`}
                      </p>
                    )}
                  </div>
                )}

                {form.mode === "ssh" && (
                  <div className="sm:col-span-2 grid grid-cols-2 gap-3">
                    <Field label="SSH user" value={String(form.ssh_user ?? "")} onChange={(v) => set("ssh_user", v)} placeholder="root" />
                    <NumberField label="SSH port" value={Number(form.ssh_port ?? 22)} onChange={(v) => set("ssh_port", v)} />
                  </div>
                )}

                <div className="sm:col-span-2 mt-2">
                  <p className="label flex items-center gap-1.5">
                    <ShieldAlert size={12} /> BMC / IPMI + Redfish
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="BMC host" value={String(form.bmc_host ?? "")} onChange={(v) => set("bmc_host", v)} placeholder="192.168.1.200" />
                    <Field label="IPMI interface" value={String(form.bmc_interface ?? "lanplus")} onChange={(v) => set("bmc_interface", v)} placeholder="lanplus" />
                    <Field label="BMC user" value={String(form.bmc_user ?? "")} onChange={(v) => set("bmc_user", v)} placeholder="ADMIN" />
                    <Field
                      label={`BMC password${node?.bmc_password_set ? " (stored)" : ""}`}
                      type="password"
                      value={form.bmc_password as string | null}
                      onChange={(v) => set("bmc_password", v)}
                      secretSet={!!node?.bmc_password_set}
                    />
                    <Field label="Redfish URL" value={String(form.redfish_url ?? "")} onChange={(v) => set("redfish_url", v)} placeholder="https://192.168.1.200" />
                    <Field label="Redfish user" value={String(form.redfish_user ?? "")} onChange={(v) => set("redfish_user", v)} placeholder="optional" />
                    <Field
                      label={`Redfish password${node?.redfish_password_set ? " (stored)" : ""}`}
                      type="password"
                      value={form.redfish_password as string | null}
                      onChange={(v) => set("redfish_password", v)}
                      secretSet={!!node?.redfish_password_set}
                    />
                  </div>
                </div>

                <label className="sm:col-span-2 flex items-center gap-3 text-[0.78rem] font-extrabold">
                  <input
                    type="checkbox"
                    checked={Number(form.enabled ?? 1) === 1}
                    onChange={(e) => set("enabled", e.target.checked ? 1 : 0)}
                    className="h-4 w-4 accent-[var(--c-live)]"
                  />
                  collect telemetry for this node
                </label>
              </div>

              {error && (
                <p className="mt-4 rounded-[14px] p-3 text-[0.75rem] font-bold neu-inset" style={{ color: "var(--c-crit)" }}>
                  {error}
                </p>
              )}

              {needsAdmin && (
                <div className="mt-3 rounded-[16px] p-3 neu-tile">
                  <p className="label">Collector is LAN-bound: config changes need the WP_ADMIN_TOKEN</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="password"
                      value={adminDraft}
                      onChange={(e) => setAdminDraft(e.target.value)}
                      placeholder="paste the collector admin credential"
                      aria-label="collector admin credential"
                      className="num min-w-[16rem] flex-1 rounded-[14px] px-3 py-2 text-[0.72rem] font-bold neu-inset"
                    />
                    <button onClick={applyAdmin} className="neu-btn px-3 py-1.5 text-[0.7rem]">Unlock</button>
                    {adminToken() && (
                      <button onClick={() => { setAdminToken(null); setAdminDraft(""); }} className="neu-btn px-3 py-1.5 text-[0.7rem]">
                        Forget
                      </button>
                    )}
                  </div>
                  <p className="num mt-2 text-[0.64rem] font-bold ink-3">
                    kept in sessionStorage for this tab only; sent as X-Admin-Token, never in a URL
                  </p>
                </div>
              )}

              <footer className="mt-6 flex items-center justify-between gap-3">
                {node ? (
                  <button onClick={remove} className="neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]" style={{ color: "var(--c-crit)" }}>
                    <Trash2 size={13} /> Remove node
                  </button>
                ) : (
                  <span className="label">new nodes appear in the selector immediately</span>
                )}
                <div className="flex items-center gap-2">
                  <button onClick={onClose} className="neu-btn px-4 py-2 text-[0.74rem]" style={{ color: "var(--ink-2)" }}>
                    Cancel
                  </button>
                  <button
                    onClick={save}
                    disabled={saving || !form.name}
                    className="neu-btn inline-flex items-center gap-1.5 px-4 py-2 text-[0.74rem]"
                    style={{ color: "var(--c-live)" }}
                  >
                    {node ? <Save size={13} /> : <Plus size={13} />}
                    {saving ? "saving…" : node ? "Save changes" : "Add node"}
                  </button>
                </div>
              </footer>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  secretSet,
}: {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
  placeholder?: string;
  type?: string;
  /* A stored-but-unreadable secret: blank means "keep", explicit clear means drop. */
  secretSet?: boolean;
}) {
  const cleared = value === null;
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        type={type}
        value={cleared ? "" : (value ?? "")}
        placeholder={secretSet && !cleared && !value ? "•••••••• blank keeps it" : placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`neu-field mt-1.5 text-[0.8rem] ${cleared ? "opacity-50 line-through" : ""}`}
        autoComplete="off"
      />
      {secretSet ? (
        <button
          type="button"
          onClick={() => onChange(cleared ? "" : null)}
          className="mt-1 text-[0.68rem] font-extrabold uppercase tracking-wider opacity-70 hover:opacity-100"
        >
          {cleared ? "keep stored value" : "clear stored value"}
        </button>
      ) : null}
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="neu-field num mt-1.5 text-[0.8rem]"
      />
    </label>
  );
}

