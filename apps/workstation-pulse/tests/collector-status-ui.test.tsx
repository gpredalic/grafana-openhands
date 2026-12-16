/* The collector reports five statuses and each one needs a distinct, honest
   affordance in the UI. A `stale` reading in particular must be visibly NOT
   live: it is real hardware data from an older poll (a host-agent whose push
   aged out, or a BMC whose last good reading is being replayed while a failed
   probe is on back-off), and a thermal card that renders it like a live gauge
   invites the operator to trust a number nobody measured this tick. */
import { act } from "react";
import { createRoot } from "react-dom/client";
import type * as React from "react";
import { describe, expect, it } from "vitest";

import {
  collectorStatusLabel,
  healthFromStatus,
  statusLabel,
} from "../src/shared/lib/format";
import { CollectorNotice } from "../src/shared/components/primitives";

const MESSAGES: Record<string, string> = {
  ok: "",
  error: "BMC unreachable (ConnectError); next full probe in ~20s",
  unavailable: "incus CLI is not installed on this host",
  stale: "last agent push 47s ago (>40s TTL)",
  unauthorized: "agent token missing or rejected",
};

function renderNode(node: React.ReactElement) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(node));
  return {
    text: () => host.textContent ?? "",
    unmount: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

describe("collector status vocabulary", () => {
  const statuses = ["ok", "error", "unavailable", "stale", "unauthorized"] as const;

  it("has a label and a tone for every status the backend can emit", () => {
    for (const s of statuses) {
      expect(statusLabel[s], `no label for ${s}`).toBeTruthy();
      expect(healthFromStatus(s), `no tone for ${s}`).toBeTruthy();
    }
  });

  it("never paints a non-live status with the live tone", () => {
    expect(healthFromStatus("ok")).toBe("live");
    for (const s of ["error", "unavailable", "stale", "unauthorized"]) {
      expect(healthFromStatus(s), `${s} must not read as live`).not.toBe("live");
    }
  });

  it("renders stale as a warning distinct from a hardware error", () => {
    expect(healthFromStatus("stale")).toBe("warn");
    expect(healthFromStatus("error")).toBe("crit");
    expect(statusLabel.stale).toBe("STALE");
  });

  it("renders the back-off wait so the operator knows when data returns", () => {
    const view = renderNode(
      <CollectorNotice status="error" source="ipmitool/redfish"
                       message={MESSAGES.error} attempted={["ipmitool/redfish (paused)"]} />,
    );
    expect(view.text()).toMatch(/next full probe in ~20s/);
    expect(view.text()).toMatch(/Collection error/i);
    view.unmount();
  });

  it("surfaces the agent age on a stale feed", () => {
    const view = renderNode(
      <CollectorNotice status="stale" source="host-agent" message={MESSAGES.stale} attempted={[]} />,
    );
    expect(view.text()).toMatch(/last agent push 47s ago/);
    expect(view.text()).toMatch(/Stale feed/i);
    view.unmount();
  });

  it("shows the commands that were attempted, including a paused one", () => {
    const view = renderNode(
      <CollectorNotice status="unavailable" source="incus"
                       message={MESSAGES.unavailable} attempted={["incus list --format=json"]} />,
    );
    expect(view.text()).toMatch(/commands attempted/i);
    expect(view.text()).toMatch(/incus list --format=json/);
    view.unmount();
  });

  it("stays silent when everything is fine", () => {
    const view = renderNode(<CollectorNotice status="ok" source="lm-sensors" message="" />);
    expect(view.text()).toBe("");
    view.unmount();
  });

  /* Every reason the backend can attach to `unavailable` needs its own words.
     A host that is simply down used to render as "TOOL MISSING", which sent
     operators to `apt install` on a machine nobody could reach. */
  it("names the actual availability problem instead of blaming a missing tool", () => {
    expect(collectorStatusLabel("unavailable", "endpoint_unreachable")).toBe("HOST DOWN");
    expect(collectorStatusLabel("unavailable", "tool_missing")).toBe("TOOL MISSING");
    expect(collectorStatusLabel("unavailable", "not_configured")).toBe("NOT CONFIGURED");
    expect(collectorStatusLabel("unavailable", "no_data_yet")).toBe("NO AGENT YET");
  });

  it("does not invent a reason-specific label for other statuses", () => {
    expect(collectorStatusLabel("stale", "endpoint_unreachable")).toBe("STALE");
    expect(collectorStatusLabel("unauthorized")).toBe("UNAUTHORIZED");
  });

  it("falls back to a neutral label when the reason is unknown", () => {
    expect(collectorStatusLabel("unavailable")).toBe("NO DATA");
    expect(collectorStatusLabel("unavailable", "disk_full")).toBe("NO DATA");
  });

  it("paints an unreachable host as a fault and an unprobed BMC as a gap", () => {
    expect(healthFromStatus("unavailable", "endpoint_unreachable")).toBe("crit");
    expect(healthFromStatus("unavailable", "not_configured")).toBe("warn");
    expect(healthFromStatus("unavailable", "no_data_yet")).toBe("warn");
    expect(healthFromStatus("unavailable", "tool_missing")).toBe("idle");
  });

  it("renders the reason in the notice heading", () => {
    const view = renderNode(
      <CollectorNotice
        status="unavailable"
        reason="endpoint_unreachable"
        source="host-agent"
        message="192.168.50.121:8091 refused the connection"
      />,
    );
    expect(view.text()).toMatch(/Host unreachable/i);
    expect(view.text()).toMatch(/192\.168\.50\.121:8091 refused the connection/);
    view.unmount();
  });

  it("keeps the generic status vocabulary labels intact", () => {
    expect(statusLabel.unavailable).toBe("NO DATA");
    expect(statusLabel.ok).toBe("LIVE");
  });
});
