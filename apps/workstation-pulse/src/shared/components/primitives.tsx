import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { motion } from "framer-motion";

import { collectorNoticeHeading, healthFromStatus, toneVar, type Tone } from "../lib/format";

/* ------------------------------------------------------------------ *
 * Scroll root — the scroll surface a card's entrance animation anchors to.
 *
 *   `animation-timeline: view()` needs a scroll viewport to anchor to, and
 *   it anchors to the nearest ancestor scroll container. Two things go wrong
 *   when that is not measured:
 *     * a docked Canvas pane that fits its height declares overflow:auto but
 *       has scrollHeight == clientHeight, so `view()` has nothing to anchor
 *       to and the card is stuck at the animation's `from` state (opacity: 0)
 *       — invisible;
 *     * the standalone SPA scrolls the document, the Canvas App scrolls an
 *       inner container, so the anchor has to be found, not assumed.
 *
 *   This context is computed once at the dashboard root and read by every
 *   card, so a 1.5s tick never re-measures the DOM.
 * ------------------------------------------------------------------ */
interface ScrollRootState {
  /* the element that actually scrolls (null = the document scrolls) */
  container: HTMLElement | null;
  /* true only when that element has more content than it can show */
  scrollable: boolean;
}

const NO_SCROLL_ROOT: ScrollRootState = { container: null, scrollable: false };

/** Provided by the dashboard root (App.tsx / Dashboard.tsx) with the value
 *  `useScrollRoot` measured. Every BentoCard reads it to choose its entrance
 *  path, so a 1.5s tick never re-measures the DOM. */
export const ScrollRootContext = createContext<ScrollRootState>(NO_SCROLL_ROOT);

/** Find the nearest scrollable ancestor (a Canvas pane) or null (the SPA
 *  scrolls the document). Re-measures on resize so a pane that is docked
 *  narrow, then widened, re-anchors correctly. */
export function useScrollRoot(ref: React.RefObject<HTMLDivElement | null>): ScrollRootState {
  const [state, setState] = useState<ScrollRootState>(NO_SCROLL_ROOT);

  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) {
        setState(NO_SCROLL_ROOT);
        return;
      }
      /* walk up for an element that both declares overflow and actually has
         content to scroll. A pane that fits its height is NOT a scroll
         surface for view() purposes. */
      let node: HTMLElement | null = el.parentElement;
      while (node && node !== document.body) {
        const style = getComputedStyle(node);
        if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 8) {
          setState({ container: node, scrollable: true });
          return;
        }
        node = node.parentElement;
      }
      /* no scrolling ancestor: the document is the surface, and it scrolls
         only if the page itself is taller than the viewport */
      setState({
        container: null,
        scrollable:
          document.documentElement.scrollHeight > document.documentElement.clientHeight + 8,
      });
    };

    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    /* a Canvas pane that grows or shrinks its content re-measures on layout */
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
    if (ro && ref.current) ro.observe(ref.current);
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [ref]);

  return state;
}

/** Read the scroll surface the dashboard root measured. Falls back to the
 *  document when a card is rendered outside a Dashboard (a unit test). */
export function useScrollRootState(): ScrollRootState {
  return useContext(ScrollRootContext);
}

/* ------------------------------------------------------------------ *
 * Sparkline — canvas, DPR aware, redraws on every telemetry tick.
 *
 *   Editorial rendering: a single hairline-weight stroke with a very faint
 *   fill. No glow, no extrusion — the data is the decoration.
 * ------------------------------------------------------------------ */
interface SparkProps {
  points: [number, number][];
  height?: number;
  min?: number;
  max?: number;
  tone?: Tone;
  fill?: boolean;
  strokeWidth?: number;
  showDot?: boolean;
  className?: string;
}

export function Sparkline({
  points,
  height = 46,
  min,
  max,
  tone = "live",
  fill = true,
  strokeWidth = 1.5,
  showDot = true,
  className = "",
}: SparkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(260);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w > 0) setWidth(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const values = points.map((p) => p[1]);
    if (values.length < 2) {
      ctx.strokeStyle = "color-mix(in oklab, " + toneVar[tone] + " 30%, transparent)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(2, height / 2);
      ctx.lineTo(width - 2, height / 2);
      ctx.stroke();
      return;
    }

    const lo = min ?? Math.min(...values);
    const hiRaw = max ?? Math.max(...values);
    const hi = hiRaw === lo ? lo + 1 : hiRaw;
    const padY = Math.max(2, height * 0.12);
    const usable = height - padY * 2;
    const x = (i: number) => (i / (values.length - 1)) * (width - 2) + 1;
    const y = (v: number) => padY + usable - ((v - lo) / (hi - lo)) * usable;

    const themed = canvas.closest(".wp-root") ?? document.documentElement;
    const color = getComputedStyle(themed).getPropertyValue(
      tone === "live" ? "--c-live" : tone === "ok" ? "--c-ok" : tone === "warn" ? "--c-warn" : tone === "crit" ? "--c-crit" : "--c-idle",
    ).trim() || toneVar[tone];

    /* a single faint wash, no gradient stack */
    if (fill) {
      ctx.beginPath();
      ctx.moveTo(x(0), height);
      values.forEach((v, i) => ctx.lineTo(x(i), y(v)));
      ctx.lineTo(x(values.length - 1), height);
      ctx.closePath();
      ctx.fillStyle = hexA(color, 0.12);
      ctx.fill();
    }

    ctx.beginPath();
    values.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    /* the last sample is the only thing that gets emphasis */
    if (showDot) {
      const lastX = x(values.length - 1);
      const lastY = y(values[values.length - 1]);
      ctx.beginPath();
      ctx.arc(lastX, lastY, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4.6, 0, Math.PI * 2);
      ctx.strokeStyle = hexA(color, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, [points, width, height, min, max, tone, fill, strokeWidth, showDot]);

  return (
    <div ref={wrapRef} className={`relative w-full ${className}`} style={{ height }}>
      <canvas ref={canvasRef} style={{ width: "100%", height }} aria-hidden />
    </div>
  );
}

function hexA(color: string, alpha: number): string {
  const c = color.trim();
  if (c.startsWith("#")) {
    const hex = c.slice(1);
    const full = hex.length === 3 ? hex.split("").map((h) => h + h).join("") : hex;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (c.startsWith("rgb")) {
    const nums = c.match(/[\d.]+/g);
    if (nums && nums.length >= 3) return `rgba(${nums[0]}, ${nums[1]}, ${nums[2]}, ${alpha})`;
  }
  return c;
}

/* ------------------------------------------------------------------ *
 * RadialGauge — a recessed track ring with a single raised arc.
 * ------------------------------------------------------------------ */
interface GaugeProps {
  value: number;
  max: number;
  label: string;
  unit?: string;
  size?: number;
  tone?: Tone;
  digits?: number;
  sublabel?: string;
  arcSpan?: number; // fraction of full circle (0.75 = 270deg)
}

export function RadialGauge({
  value,
  max,
  label,
  unit = "",
  /* the SVG is drawn in this coordinate space but rendered with a clamped
     CSS width, so a 340px pane's single column never gets a 132px ring it
     cannot hold — the ring shrinks with the surface, the numbers stay legible */
  size = 132,
  tone,
  digits = 1,
  sublabel,
  arcSpan = 0.74,
}: GaugeProps) {
  const resolvedTone: Tone = tone ?? "live";
  const r = size / 2 - 11;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = 90 + (360 * (1 - arcSpan)) / 2;
  const sweep = 360 * arcSpan;
  const frac = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const stroke = 10;

  const arc = (from: number, to: number) => {
    const a0 = ((from - 90) * Math.PI) / 180;
    const a1 = ((to - 90) * Math.PI) / 180;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const large = to - from > 180 ? 1 : 0;
    return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
  };

  const gid = useMemo(() => `g-${Math.random().toString(36).slice(2, 8)}`, []);
  const color = toneVar[resolvedTone];

  return (
    <div className="flex flex-col items-center gap-2">
      /* the coordinate space is fixed (so the arc geometry is stable across
         renders), but the rendered box is clamped to the surface it sits in */
      <div
        className="relative"
        /* clamp: never wider than the surface, never smaller than a readable
         * ring. The 132px default is the *design* size, not a hard floor. */
        style={{ width: "min(100%, var(--wp-gauge-size, 132px))", aspectRatio: "1" }}
      >
        /* a flat recessed well, no inner highlight */
        <div className="absolute inset-[10%] rounded-full neu-inset" />
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${size} ${size}`}
          className="relative"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.55" />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>
          <path
            d={arc(startAngle, startAngle + sweep)}
            fill="none"
            stroke="var(--track)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <motion.path
            d={arc(startAngle, startAngle + sweep)}
            fill="none"
            stroke={`url(#${gid})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            /* the arc settles once on mount; a tick only changes the target,
               and the spring interpolates it — no re-enter, no re-render of
               the entrance */
            initial={{ pathLength: 0 }}
            animate={{ pathLength: frac }}
            transition={{ type: "spring", stiffness: 52, damping: 18 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="kpi text-[1.55rem]" style={{ color: "var(--ink)" }}>
            {Number.isFinite(value) ? value.toFixed(digits) : "—"}
            <span className="ml-0.5 text-[0.7rem] font-bold" style={{ color: "var(--ink-3)" }}>
              {unit}
            </span>
          </span>
          {sublabel && <span className="label mt-0.5">{sublabel}</span>}
        </div>
      </div>
      <span className="label text-center">{label}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * LinearBar — a hairline track with a filled rail.
 * ------------------------------------------------------------------ */
export function LinearBar({
  value,
  max = 100,
  tone = "live",
  height = 8,
  label,
  right,
}: {
  value: number;
  max?: number;
  tone?: Tone;
  height?: number;
  label?: string;
  right?: string;
}) {
  const frac = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <div className="w-full">
      {(label || right) && (
        <div className="mb-1 flex items-baseline justify-between gap-2">
          {label && <span className="label">{label}</span>}
          {right && <span className="num text-[0.7rem] font-bold ink-3">{right}</span>}
        </div>
      )}
      <div className="neu-track w-full" style={{ height }}>
        <motion.div
          className="h-full rounded-full"
          /* no glow: the fill is the only signal */
          style={{
            background: `linear-gradient(90deg, color-mix(in oklab, ${toneVar[tone]} 60%, transparent), ${toneVar[tone]})`,
          }}
          /* animate width only; tabular-nums on the label keeps the rail
             from shifting when the readout changes digits */
          animate={{ width: `${frac * 100}%` }}
          transition={{ type: "spring", stiffness: 55, damping: 20 }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * StatusPill — a tinted hairline badge.
 *
 *   Refined from the previous boxed pill: the accent is a tinted hairline
 *   plus a tinted dot, so the badge reads as editorial counter-text rather
 *   than a button. tabular-nums keeps "3 crit · 1 warn" from re-flowing.
 * ------------------------------------------------------------------ */
export function StatusPill({
  tone,
  text,
  pulse: animate = false,
}: {
  tone: Tone;
  text: string;
  pulse?: boolean;
}) {
  return (
    <span
      className="wp-pill"
      style={{
        color: toneVar[tone],
        /* tinted hairline: the accent is the border, not a filled box */
        borderColor: `color-mix(in oklab, ${toneVar[tone]} 45%, var(--hairline))`,
        background: "color-mix(in oklab, var(--track) 80%, transparent)",
      }}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${animate ? "live-dot" : ""}`}
        style={{ background: toneVar[tone] }}
      />
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * BentoCard — the bento surface.
 *
 *   Scroll-driven entrance, GPU-composited, and — the critical part —
 *   tied to scroll position, NOT to data. The animation timeline is the
 *   element's position in the scroll viewport (CSS animation-timeline:
 *   view()), so a 1.5s WebSocket tick that rewrites text inside the card
 *   leaves the animation state untouched: React keeps the same DOM node
 *   and the card is already past its animation-range, so it simply holds
 *   its settled state.
 *
 *   The delay/stagger is expressed as --wp-rise-to (the fraction of the
 *   card's own coverage at which the entrance finishes), which keeps the
 *   stagger purely geometric — no JS timer, no re-render dependency.
 * ------------------------------------------------------------------ */
export function BentoCard({
  children,
  span,
  className = "",
  /* entrance stagger, in seconds — mapped to the animation-range end so
     the reveal cascades down the grid without any JS delay */
  delay = 0,
  id,
}: {
  children: React.ReactNode;
  /* a wp-span-* class from the bento grid vocabulary */
  span?: string;
  className?: string;
  delay?: number;
  id?: string;
}) {
  /* the reveal finishes a little later for each card down the grid */
  const riseTo = Math.min(70, 28 + delay * 120);

  /* Which entrance path the card takes, decided once from the measured
     scroll surface (see the ScrollRootContext comment above):
       * scrollable surface  → view() timeline, anchored to that surface
       * non-scrolling surface → one entrance on mount, so the card is
         never stuck at opacity: 0
     The settle guard below pins the settled state after the entrance runs,
     so a 1.5s tick, a scroll-back, or a re-render can never re-run it. */
  const scrollRoot = useScrollRootState();
  const riseClass = scrollRoot.scrollable ? "wp-rise--scroll" : "wp-rise--mount";

  /* the DOM node is never replaced by a telemetry tick (CardBoundary keeps
     the same key, and React keeps the same node on a text update), so this
     ref survives every tick and records the one entrance that ran */
  const settledRef = useRef(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  /* the entrance is a one-shot reveal: once the animation has finished (or
     the card is already past its view() range), pin the settled state so
     nothing can re-run it */
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    /* jsdom never runs animations, so animationEnd never fires there; the
     * guard still has to be provable in a test, so settle on the animation
     * lifecycle when it exists and on a single post-mount tick otherwise */
    const settle = () => {
      if (settledRef.current) return;
      settledRef.current = true;
      el.classList.add("is-settled");
    };
    if (typeof el.addEventListener === "function") {
      el.addEventListener("animationend", settle);
      el.addEventListener("animationfinish", settle);
    }
    /* a view() animation that is already past its range reports finished
     * immediately; a mount animation fires animationend after its duration */
    const after = setTimeout(settle, 720);
    return () => {
      clearTimeout(after);
      if (typeof el.removeEventListener === "function") {
        el.removeEventListener("animationend", settle);
        el.removeEventListener("animationfinish", settle);
      }
    };
  }, [riseClass]);

  return (
    <div
      id={id}
      /* wp-rise--scroll is the CSS view() animation, anchored to the measured
       * scroll surface; wp-rise--mount is the one-shot entrance for a surface
       * that does not scroll. scroll-rise is kept as a legacy alias. */
      className={`neu wp-card wp-rise ${riseClass} ${span ?? ""} ${className}`}
      /* --wp-rise-to / --wp-rise-delay are CSS custom properties, which
       * React's CSSProperties type does not enumerate — cast the object. */
      style={{ "--wp-rise-to": `${riseTo}%`, "--wp-rise-delay": `${delay * 1000}ms` } as CSSProperties}
      ref={cardRef}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * CardHeader — editorial title block with an optional right-hand control.
 * ------------------------------------------------------------------ */
export function CardHeader({
  title,
  icon,
  right,
  kicker,
}: {
  title: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  kicker?: string;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="flex items-start gap-3">
        {icon && (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[13px] neu-tile"
            style={{ color: "var(--c-live)" }}
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="card-title">{title}</h3>
          {kicker && <p className="kicker mt-1">{kicker}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/** Unavailable / unauthorized / stale / error reporting — never dummy numbers. */
export function CollectorNotice({
  status,
  source,
  message,
  attempted,
  reason,
}: {
  status: string;
  source?: string;
  message?: string;
  attempted?: string[];
  reason?: string;
}) {
  if (status === "ok") return null;
  const tone = healthFromStatus(status, reason);
  return (
    <div className="mt-4 flex flex-col gap-2">
      <div
        /* a hairline inset, tinted only by the dot and the heading */
        className="flex items-start gap-3 rounded-[14px] p-3.5 neu-inset"
      >
        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full" style={{ background: toneVar[tone] }} />
        <div className="min-w-0">
          <p className="text-[0.72rem] font-extrabold uppercase tracking-[0.11em]" style={{ color: toneVar[tone] }}>
            {collectorNoticeHeading(status, reason)}
          </p>
          <p className="mt-1 break-words text-[0.8rem] font-bold" style={{ color: "var(--ink-2)" }}>
            {message || "no data returned"}
          </p>
        </div>
      </div>
      {attempted && attempted.length > 0 && (
        <details className="text-[0.68rem] font-bold ink-3">
          <summary className="cursor-pointer select-none">commands attempted</summary>
          <ul className="mt-1.5 space-y-1 pl-1">
            {attempted.slice(0, 8).map((cmd, i) => (
              <li key={i} className="truncate font-mono normal-case">
                $ {cmd}
              </li>
            ))}
          </ul>
        </details>
      )}
      {source && <p className="label mt-0.5">source: {source}</p>}
    </div>
  );
}

/* Micro KPI block used across cards. */
export function Metric({
  value,
  unit,
  label,
  tone,
  hint,
}: {
  value: string;
  unit?: string;
  label: string;
  tone?: Tone;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      /* the callout size is a custom property the card's own container query
         shrinks on a narrow surface, so a 340px pane never renders a 1.45rem
         number that overflows its column */
      <p
        className="kpi"
        style={{
          color: tone ? toneVar[tone] : "var(--ink)",
          fontSize: "var(--wp-kpi-size, 1.45rem)",
        }}
      >
        {value}
        {unit && <span className="ml-1 text-[0.7rem] font-bold" style={{ color: "var(--ink-3)" }}>{unit}</span>}
      </p>
      <p className="label mt-1 truncate">{label}</p>
      {hint && <p className="num mt-0.5 text-[0.68rem] font-bold ink-3">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Tab bar — the Apple-style segmented control that replaces the single
 * long page. Each tab is a view of the same live store; switching a tab
 * changes which cards render, never the socket or the history buffers.
 * ------------------------------------------------------------------ */
export function TabBar({
  tabs,
  active,
  onPick,
}: {
  tabs: { id: string; label: string; badge?: string; badgeTone?: "warn" | "crit" }[];
  active: string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="wp-tab-scroll" role="tablist" aria-label="dashboard views">
      <div className="wp-tab-group">
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onPick(tab.id)}
              /* aria-controls names the pane this tab shows, so a screen
                 reader announces which view the selection moved to */
              aria-controls={`wp-pane-${tab.id}`}
              className={`wp-tab ${isActive ? "is-active" : ""}`}
              /* the pressed segment is the only thing that changes weight;
                 colour stays reserved for health state */
              style={{ color: isActive ? "var(--ink)" : "var(--ink-2)" }}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`wp-tab-badge ${tab.badgeTone === "crit" ? "is-crit" : tab.badgeTone === "warn" ? "is-warn" : ""}`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Pane — the region a tab's cards live in. Only the active pane is mounted,
 * so a tab switch swaps the card set without touching the store or the
 * socket (both live above this component, at the dashboard root).
 * ------------------------------------------------------------------ */
export function TabPane({
  id,
  active,
  children,
}: {
  id: string;
  active: boolean;
  children: React.ReactNode;
}) {
  /* aria-hidden keeps a non-active pane out of the reading order even when
     it is not yet mounted; the active pane is the only one rendered. */
  return active ? <div id={`wp-pane-${id}`} className="wp-pane" role="tabpanel"> {children} </div> : null;
}
