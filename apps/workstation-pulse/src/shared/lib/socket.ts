import { useEffect, useRef } from "react";

import { pulse } from "./store";
import type { HelloPayload, TickPayload } from "./types";

interface Options {
  nodeIds: string[];
  windowSeconds: number;
}

/* Transport is host-pluggable: the standalone app talks to its own origin, the
   Agent Canvas App injects the collector service (Sidecar) origin on globalThis. */
export function transportOrigin(): string {
  const injected = (globalThis as Record<string, unknown>).__WP_TRANSPORT__;
  const origin = (injected as { origin?: unknown } | undefined)?.origin;
  if (typeof origin === "string" && /^https?:\/\//.test(origin)) return origin.replace(/\/+$/, "");
  return location.origin;
}

/**
 * The telemetry socket for an origin. Kept separate from the hook so the
 * scheme rule (https -> wss, http -> ws) is testable and so a reachability
 * check opens exactly the URL this app would open, not a hand-written copy.
 */
export function telemetrySocketUrl(origin: string, windowSeconds: number, nodeIds: string[] = []): string {
  const proto = origin.startsWith("https:") ? "wss" : "ws";
  const host = new URL(origin).host;
  const query = `window=${windowSeconds}${nodeIds.length ? `&nodes=${nodeIds.join(",")}` : ""}`;
  return `${proto}://${host}/ws/telemetry?${query}`;
}

/** Single resilient /ws/telemetry subscription for the whole app. */
export function useTelemetrySocket({ nodeIds, windowSeconds }: Options) {
  const socketRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const key = nodeIds.join(",") + "|" + windowSeconds;

  useEffect(() => {
    let closed = false;

    const connect = () => {
      if (closed) return;
      pulse.setLink(retryRef.current ? "reconnecting" : "connecting");
      const url = telemetrySocketUrl(transportOrigin(), windowSeconds, nodeIds);
      const ws = new WebSocket(url);
      socketRef.current = ws;

      ws.onopen = () => {
        retryRef.current = 0;
        pulse.setLink("open");
      };
      ws.onmessage = (event) => {
        let msg: { type: string; data: unknown };
        try {
          msg = JSON.parse(event.data as string);
        } catch {
          return;
        }
        if (msg.type === "hello") pulse.applyHello(msg.data as HelloPayload);
        else if (msg.type === "tick") pulse.applyTick(msg.data as TickPayload);
      };
      ws.onclose = () => {
        if (closed) return;
        pulse.setLink("reconnecting");
        retryRef.current += 1;
        const delay = Math.min(8000, 600 * retryRef.current);
        setTimeout(connect, delay);
      };
      ws.onerror = () => ws.close();
    };

    connect();
    pulse.startStalenessTimer();
    return () => {
      closed = true;
      socketRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return socketRef;
}

/* Admin credential for a collector bound to a network interface. When the
   collector is loopback-only the guard is off and nothing is sent. The token
   travels in a header (never the URL, so it stays out of access logs), and it
   is held in sessionStorage only: an operator pastes it once per tab rather
   than baking a shared secret into the served bundle. */
const ADMIN_KEY = "wp.admin.token";

export function adminToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(ADMIN_KEY, token);
    else sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    /* private-mode storage failures must not break the dashboard */
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = adminToken();
  // HeadersInit may be a Headers instance or an array of pairs; normalise it so
  // the admin header can be merged without lying about the type.
  const headers: Record<string, string> = {};
  new Headers(init?.headers ?? undefined).forEach((value, key) => {
    headers[key] = value;
  });
  headers["content-type"] ??= "application/json";
  if (token) headers["x-admin-token"] = token;
  const res = await fetch(`${transportOrigin()}${path}`, { ...init, headers });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { detail: text };
  }
  if (!res.ok) {
    const detail = (body as { detail?: unknown })?.detail;
    const message =
      typeof detail === "string" ? detail : detail ? JSON.stringify(detail) : `HTTP ${res.status}`;
    throw new AdminRequiredError(res.status, message);
  }
  return body as T;
}

/**
 * Guarded-route failures come in two kinds, and the fix is different for each:
 * 401/403 means a token exists and this tab has not supplied the right one, so
 * offer the field; 503 means the collector itself has no WP_ADMIN_TOKEN, and
 * pasting anything is pointless — the operator has to configure the server.
 */
export class AdminRequiredError extends Error {
  status: number;
  needsAdmin: boolean;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.needsAdmin =
      status === 401 ||
      (status === 403 && /(admin|WP_ADMIN_TOKEN)/i.test(message));
  }
}
