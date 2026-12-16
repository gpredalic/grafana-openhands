/** Shapes mirroring the FastAPI collectors. Nothing here is ever faked: a
 *  section that could not be read arrives with status !== "ok" and a message. */

export type CollectorStatus = "ok" | "unavailable" | "error" | "stale" | "unauthorized";

/** Why a section reports `unavailable`. Mirrors backend `CollectorResult.reason`.
 *  A missing local tool and a host that is simply down were both labelled
 *  "TOOL MISSING", which sent operators to install packages on a dead node. */
export type UnavailableReason = "tool_missing" | "endpoint_unreachable" | "not_configured" | "no_data_yet";

export interface Collector<T> {
  status: CollectorStatus;
  source: string;
  message: string;
  data: T;
  attempted: string[];
  reason?: UnavailableReason | string;
}

export interface NodeSnapshot {
  node_id: string;
  ts: number;
  received_at?: number;
  duration_ms?: number;
  collected_by?: string;
  stale?: boolean;
  agent?: { hostname?: string; version?: string; psutil?: boolean; collected_at?: number };
  sections: Partial<Record<SectionKey, Collector<unknown>>>;
  /** Threshold rules that fired, evaluated once by the collector. */
  alerts?: Alert[];
}

export type Severity = "ok" | "warn" | "crit";

export interface Alert {
  rule: string;
  severity: Severity;
  metric: string;
  label: string;
  value: number | string;
  warn: number | string;
  crit: number | string;
  unit: string;
  note?: string;
}

/** Threshold table published by the collector; the UI paints from this and
 *  never hardcodes a number, so colours and alert rows cannot disagree. */
export type Thresholds = Partial<Record<
  | "thermal_warn" | "thermal_crit" | "vram_warn" | "vram_crit"
  | "util_warn" | "util_crit" | "power_warn" | "power_crit"
  | "mem_warn" | "mem_crit" | "swap_warn" | "swap_crit"
  | "load_warn" | "load_crit" | "disk_warn" | "disk_crit"
  | "fan_crit_low_rpm" | "uptime_warn_low",
  number
>>;

export interface NodeHealth {
  severity: Severity;
  alerts: Alert[];
  age_seconds: number;
}

export type SectionKey = "system" | "thermals" | "gpus" | "bmc" | "incus" | "services";

export interface CoreLoad {
  id: number;
  pkg_core: number;
  load: number;
  freq: number | null;
}

export interface ZfsPool {
  name: string;
  health: string;
  size?: string;
  alloc?: string;
  free?: string;
  cap?: string;
  frag?: string;
  errors?: string;
  kstat_state?: string;
  mountpoint?: string;
  size_bytes?: number;
  used_bytes?: number;
  free_bytes?: number;
  cap_percent?: number;
  io?: Record<string, number>;
}

export interface ZfsSection {
  pools: ZfsPool[];
  arc: {
    size?: number;
    max?: number;
    percent?: number;
    hits?: number;
    misses?: number;
    iohits?: number;
    demand_data_hits?: number;
    demand_data_misses?: number;
    evictions?: number;
  };
  datasets: Record<string, string>[];
  source: string;
  last_error?: string;
}

export interface SystemData {
  hostname: string;
  kernel: string;
  os: string;
  distro: string;
  arch: string;
  cpu_model: string;
  cpu_governor: string | null;
  cpu_count_logical: number;
  cpu_count_physical: number;
  cpu_load_percent: number;
  cpu_breakdown: Record<string, number>;
  cores: CoreLoad[];
  loadavg: number[];
  uptime_seconds: number;
  uptime_pretty: string;
  boot_time: number;
  memory: {
    total: number;
    used: number;
    available: number;
    free: number;
    percent: number;
    cached: number;
    shared: number;
    buffers: number;
  };
  swap: { total: number; used: number; free: number; percent: number };
  mounts: {
    device: string;
    mountpoint: string;
    fstype: string;
    total: number;
    used: number;
    free: number;
    percent: number;
  }[];
  nvme: {
    name: string;
    model: string;
    serial: string;
    firmware: string;
    state: string;
    size: number | null;
  }[];
  disks_io: { read_bytes: number; write_bytes: number; read_count: number; write_count: number };
  net_io: { tx_bytes: number; rx_bytes: number };
  process_count: number;
  zfs: ZfsSection;
  transport: string;
}

export interface ThermalSensor {
  chip: string;
  label: string;
  temp_c: number | null;
  high_c: number | null;
  critical_c: number | null;
  category: "cpu_package" | "motherboard" | "vrm" | "nvme" | "gpu" | "other";
}

export interface ThermalData {
  sensors: ThermalSensor[];
  chips: string[];
  grouped?: Record<string, number>;
  peaks?: Record<string, number>;
  transport?: string;
}

export interface Gpu {
  index: number;
  name: string;
  uuid?: string | null;
  bus?: string;
  temp_c: number | null;
  mem_temp_c?: number | null;
  util_percent: number | null;
  mem_used_mib: number | null;
  mem_total_mib: number | null;
  mem_percent?: number | null;
  power_w: number | null;
  power_limit_w?: number | null;
  fan_percent: number | null;
  sm_clock_mhz?: number | null;
  sm_clock_max_mhz?: number | null;
  pcie_gen?: number | null;
  pcie_width?: number | null;
  driver_version?: string | null;
  power_state?: string | null;
  source: string;
  processes?: { pid: string; mem_mib: number | null; name: string }[];
}

export interface GpuData {
  gpus: Gpu[];
  count?: number;
  total_power_w?: number;
  max_temp_c?: number;
  avg_util_percent?: number;
  transport?: string;
}

export interface BmcSensor {
  name: string;
  value: number | null;
  raw: string;
  unit: string;
  state: string;
  entity?: string;
  kind: "fan" | "temperature" | "power" | "discrete" | "other";
}

export interface BmcData {
  config?: Record<string, string>;
  sensors: BmcSensor[];
  fans: BmcSensor[];
  temperatures: BmcSensor[];
  power: BmcSensor[];
  health: Record<string, string | null>;
  summary: {
    fan_min_rpm?: number | null;
    fan_max_rpm?: number | null;
    fan_count: number;
    temp_max_c?: number | null;
    temp_count: number;
    power_total_w?: number | null;
    power_count: number;
    health: string;
  };
}

export interface IncusInstance {
  name: string;
  status: string;
  type: string;
  project: string;
  architecture?: string | null;
  created_at?: string;
  ipv4: string[];
  ipv6: string[];
  memory_usage_bytes: number | null;
  cpu_seconds: number | null;
  disk_read_bytes?: number | null;
  disk_write_bytes?: number | null;
  network_rx_bytes?: number | null;
  network_tx_bytes?: number | null;
  snapshots: number;
  snapshot_names?: string[];
  profiles?: string[];
  limits_memory?: string | null;
  limits_cpu?: string | null;
  image?: string | null;
  gpu_devices?: string[];
}

export interface IncusData {
  instances: IncusInstance[];
  summary: {
    total: number;
    running: number;
    stopped: number;
    memory_bytes: number;
    snapshots: number;
    containers: number;
    virtual_machines: number;
  };
  transport?: string;
}

export interface ServiceRow {
  id: string;
  name: string;
  load_state?: string | null;
  active_state: string;
  sub_state: string;
  unit_file_state?: string | null;
  description: string;
  main_pid: number | null;
  memory_bytes: number | null;
  cpu_percent?: number | null;
  n_restarts?: number | null;
  started_at: number | null;
  pinned: boolean;
  source: string;
}

export interface ServicesData {
  services: ServiceRow[];
  mode: string;
  summary: {
    total: number;
    active: number;
    inactive: number;
    failed: number;
    pinned: string[];
  };
  transport?: string;
}

export interface LogEntry {
  ts: string;
  host?: string;
  unit?: string;
  level: string;
  message: string;
}

export interface NodeConfig {
  id: string;
  name: string;
  host: string;
  mode: "local" | "ssh" | "agent_push" | "agent_poll";
  is_default: number;
  enabled: number;
  description: string;
  ssh_port: number;
  ssh_user: string;
  bmc_host: string;
  bmc_user: string;
  /** null = clear the stored value; "" = keep it. */
  bmc_password: string | null;
  bmc_password_set?: boolean;
  bmc_interface: string;
  redfish_url: string;
  redfish_user: string;
  /** null = clear the stored value; "" = keep it. */
  redfish_password: string | null;
  redfish_password_set?: boolean;
  agent_token: string;
  agent_token_set?: boolean;
  has_agent_token?: boolean;
  agent_port: number;
  updated_at?: number;
  telemetry?: {
    last_ts?: number;
    sections: Partial<Record<SectionKey, CollectorStatus>>;
    /** Why each `unavailable` section is unavailable (missing tool vs dead host). */
    reasons?: Partial<Record<SectionKey, UnavailableReason | string>>;
    /** True when the node reported usable data on the most recent frame. */
    live?: boolean;
    history_keys: number;
  };
}

/** key -> [timestamp, value][] */
export type SeriesMap = Record<string, [number, number][]>;
export type SummaryMap = Record<string, { min: number; max: number; avg: number; last: number; samples: number }>;

export interface TickPayload {
  snapshots: Record<string, NodeSnapshot>;
  series: Record<string, Record<string, [number, number]>>;
  health?: Record<string, NodeHealth>;
  thresholds?: Thresholds;
  nodes: number;
  clients: number;
  tick_seconds: number;
  history_seconds: number;
  backfill_seconds?: number;
  /** coarse-ring bucket width, so the UI can say what a long range is drawn at */
  coarse_seconds?: number;
  /** enabled vs actually-reporting nodes, measured by the backend each tick */
  coverage?: FleetCoverage;
}

export interface FleetCoverage {
  enabled: number;
  /** snapshots the backend holds for this client's nodes (ever-collected) */
  collected: number;
  /** nodes that reported usable data on the frame just broadcast */
  live: number;
  live_nodes: string[];
  silent_nodes: string[];
}

export interface HelloPayload {
  window: number;
  tick_seconds: number;
  history_seconds: number;
  backfill_seconds?: number;
  coarse_seconds?: number;
  nodes: Pick<NodeConfig, "id" | "name" | "mode" | "is_default">[];
  backfill: Record<
    string,
    { snapshot: NodeSnapshot | null; points: SeriesMap; summary: SummaryMap; resolution?: "full" | "coarse" }
  >;
  resubscribe?: boolean;
}
