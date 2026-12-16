/**
 * Presentation-only reading of a collector probe result.
 *
 * The App refuses to show an inferred connection state: every word here comes
 * from what a probe measured (`cause`, `httpStatus`, `coverage`). No network
 * behaviour lives in this file, and a cause the browser cannot measure is never
 * claimed — fetch reports a rejected TLS handshake and a refused socket
 * identically, and the copy says so.
 */
import type { Tone } from "../shared/lib/format";
import type { PolicyCode, ProbeResult } from "../host";

export interface ProbeBadge {
  label: string;
  tone: Tone;
}

export interface ProbeExplanation {
  /** One sentence naming the measured cause. */
  headline: string;
  /** What the measurement implies, in operator terms — only what was measured. */
  notes: string[];
  /** The single next step, when there is one. */
  action?: string;
}

/** Help entries the current measurement actually implicates — pointers, not claims. */
export function relevantHelp(
  probe: ProbeResult | null,
  typedOrigin: string,
  gateCode?: PolicyCode,
): Set<string> {
  const ids = new Set<string>();
  if (gateCode === "mixed-content" || gateCode === "cleartext") ids.add("mixed");
  if (isLoopbackOrigin(typedOrigin)) ids.add("loopback");
  if (probe) {
    for (const id of relatedHelp(probe)) ids.add(id);
  } else {
    ids.add("start");
  }
  return ids;
}

/** Help entries worth opening for a given measurement — links, not claims. */
function relatedHelp(probe: ProbeResult): string[] {
  switch (probe.cause ?? classifyFromDetail(probe)) {
    case "policy":
      return ["mixed", "bridge"];
    case "denied":
      return ["guard"];
    case "protocol":
      return ["start", "why"];
    case "origin":
      return ["scan"];
    case "tls":
      return ["bridge"];
    case "timeout":
      return ["start"];
    default:
      return isLoopbackOrigin(probe.origin ?? "")
        ? ["loopback", "start", "agent"]
        : probe.origin?.startsWith("https:")
          ? // An https origin that gives no answer is either nothing listening or a
            // certificate this browser will not accept; both need checking, so both
            // entries are pointed at without claiming which one it was.
            ["bridge", "cert", "start"]
          : ["start", "bridge"];
  }
}

export function probeBadge(probe: ProbeResult | null): ProbeBadge {
  if (!probe) return { label: "not probed", tone: "idle" };
  switch (probe.state) {
    case "ready":
      return { label: "reachable", tone: "live" };
    case "probing":
      return { label: "probing", tone: "live" };
    case "rejected":
      return { label: "blocked", tone: "warn" };
    case "unreachable":
      if (probe.cause === "denied") return { label: `refused ${probe.httpStatus ?? ""}`.trim(), tone: "crit" };
      if (probe.cause === "timeout") return { label: "no answer", tone: "crit" };
      if (probe.cause === "tls") return { label: "tls rejected", tone: "crit" };
      if (probe.cause === "protocol") return { label: "not a collector", tone: "warn" };
      return { label: "no answer", tone: "crit" };
    default:
      return { label: "unknown", tone: "idle" };
  }
}

/** One-word reading of a per-origin scan result. */
export function scanStateLabel(state: ProbeResult["state"]): string {
  switch (state) {
    case "ready":
      return "answered";
    case "rejected":
      return "blocked";
    case "probing":
      return "probing…";
    case "unknown":
      return "unknown";
    default:
      return "no answer";
  }
}

/**
 * Translate a failed probe into a headline plus the things the operator can act
 * on. The loopback caveat is kept deliberately: a failed 127.0.0.1 probe in this
 * page says nothing about the machine running the collector.
 */
export function explainProbe(probe: ProbeResult): ProbeExplanation {
  const origin = probe.origin ?? "";

  if (probe.state === "ready") {
    const nodes = probe.info?.nodes?.length ?? 0;
    return {
      headline: `${origin} answered GET /api/health with status ok.`,
      notes: nodes
        ? []
        : ["No nodes are registered on this collector yet — the dashboard will open, but it has nothing to draw."],
    };
  }
  if (probe.state === "probing") {
    return { headline: `GET ${origin}/api/health has not answered yet.`, notes: [] };
  }

  switch (probe.cause ?? classifyFromDetail(probe)) {
    case "policy":
      return {
        headline: `The browser refused to open ${origin} — no request left this page.`,
        notes: [
          "An https page can only reach an https origin: mixed-content blocking stops the fetch and the wss telemetry stream together, so the collector never sees the attempt.",
        ],
        action: "Use the collector's https origin (the TLS bridge), or open Canvas over http on the machine that serves the collector.",
      };
    case "denied": {
      const status = probe.httpStatus ?? 0;
      const notes = [`The collector answered HTTP ${status} on ${origin}/api/health.`];
      if (status === 401 || status === 403) {
        notes.push(
          "Something in front of that origin is demanding a credential before it will answer. /api/health itself is not an admin-guarded route, so this is the TLS bridge or another proxy refusing the request — not the collector asking for the admin token.",
        );
        notes.push(
          "The App keeps no credential of its own. The collector admin token, when a guarded route needs one, is pasted once per tab in the dashboard (Add Node / BMC) and travels only as an X-Admin-Token header — never in a URL.",
        );
        return {
          headline: `${origin} is reachable, but ${status === 401 ? "it asked for a credential" : "it refused the request"}.`,
          notes,
          action: "Check what is terminating TLS on that port; a bridge that requires client auth has to be configured, not worked around here.",
        };
      }
      if (status === 503) {
        notes.push(
          "A 503 here means the collector is bound to a network interface without WP_ADMIN_TOKEN set, so it refuses rather than leaving configuration open. That is a server-side setting; no token will satisfy it.",
        );
        return { headline: `${origin} is reachable but has its admin guard misconfigured.`, notes, action: "Set WP_ADMIN_TOKEN on the collector, or bind it to 127.0.0.1 and front it with the TLS proxy." };
      }
      return { headline: `${origin} answered, but not with a usable health response.`, notes, action: "Check the collector log for what served that status." };
    }
    case "tls":
      return {
        headline: `${origin || "that origin"} rejected the TLS handshake.`,
        notes: [
          "Something is listening on that port — the TCP connection opened — but the browser rejected the certificate.",
          "The local CA that signs the proxy certificate has to be trusted by this browser (caddy trust), and a LAN IP address only verifies if the proxy was installed with that address in WP_LAN_IP so the certificate carries it.",
        ],
        action: "Re-run the proxy install with the address you are pasting, then trust its CA in this browser.",
      };
    case "timeout":
      return {
        headline: `${origin} accepted the connection but never answered within 4s.`,
        notes: ["The port is open; the service behind it is wedged or too slow to reply inside the probe budget."],
        action: "Check the collector process — a stuck tick or an overloaded host shows up here first.",
      };
    case "protocol":
      return {
        headline: `${origin} answered, but not as a healthy collector.`,
        notes: ["The endpoint exists and replied; the body was not a healthy collector status document."],
        action: "Open the collector's own /api/health to see what it is reporting.",
      };
    case "origin":
      return {
        headline: origin ? `“${origin}” is not a usable origin.` : "That is not a usable origin.",
        notes: ["An origin is scheme + host + port, e.g. https://my-workstation:8443. host:port alone is accepted and completed for you."],
      };
    default:
      return {
        headline: `Nothing answered at ${origin} — the browser could not open a connection.`,
        notes: [
          ...(isLoopbackOrigin(origin)
            ? [
                "127.0.0.1 in this page means *this browser's* machine, which is not the machine running the collector, so a failure here says nothing about that host.",
              ]
            : []),
          ...(probe.tlsHint
            ? [
                "The browser reports every transport failure the same way, so this is either nothing listening on that port or a TLS it would not accept — an untrusted local CA, or a certificate without the IP name you pasted. Retest after trusting the bridge's CA; the two look different in devtools.",
              ]
            : []),
        ],
        action: "Start the collector on the machine that serves the dashboard, or point the origin at that machine's address.",
      };
  }
}

/** Last-resort reading of the message text, used only if a probe carries no cause. */
export function classifyFromDetail(probe: ProbeResult): ProbeResult["cause"] {
  const detail = probe.detail ?? "";
  if (/timed out/i.test(detail)) return "timeout";
  if (/mixed content|remote cleartext|not served over http/i.test(detail)) return "policy";
  if (/responded \d{3}|status ok/i.test(detail)) return probe.state === "ready" ? undefined : "denied";
  return undefined;
}

export function isLoopbackOrigin(origin: string): boolean {
  try {
    return /^(127(\.\d+){3}|localhost|\[::1\]|::1)$/.test(new URL(/^https?:/.test(origin) ? origin : `http://${origin}`).hostname);
  } catch {
    return false;
  }
}

export function formatWhen(ts: number | null): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
