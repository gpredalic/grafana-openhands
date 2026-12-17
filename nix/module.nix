# Workstation Pulse — NixOS modules.
#
# Two modules live here:
#   * services.workstation-pulse-agent — the host agent (telemetry push), kept
#     working exactly as before.
#   * services.telemetry-bridge — the host bridge (LAN HTTPS/WSS relay to the
#     collector proxy), packaged as a standard derivation + systemd service so it
#     installs with a single line and needs no manual scripts. It binds a
#     dual-stack wildcard (":8543" — every active interface, IPv4+IPv6, no fixed
#     address) and discovers the collector upstream over the zero-config
#     discovery protocol (mDNS/beacon/Incus/SRV) rather than a hardcoded address.
#     It is fully zero-touch: the discovery secret is auto-generated on first
#     boot, the Incus socket groups are granted when present, and the firewall +
#     mDNS are opened automatically — no manual bridge.env, no manual rules.
#
# The agent module does NOT register or recreate the node: the node already
# exists in the collector DB with its own per-node token. The token is read from
# `environmentFile` (WP_NODE_TOKEN) and the CA bundle from the same file
# (WP_CA_BUNDLE) — never passed on the command line, because argv is
# world-readable through /proc/<pid>/cmdline.
#
# ZERO-CONFIG AGENT: `services.workstation-pulse-agent.enable = true;` with NO
# serverUrl needs no hardcoded IP. When serverUrl is empty the unit omits
# --server entirely, so the agent auto-discovers the collector over the
# zero-config discovery protocol (mDNS/beacon/Incus/SRV, via
# deploy/host-bridge/wp_discovery.py) and enrolls automatically. An explicit
# serverUrl always wins over discovery (passed through verbatim).
{ config, lib, pkgs, ... }:

let
  cfg = config.services.workstation-pulse-agent;
  # Resolve the package at use time. When the operator did not set one, build
  # the flake's package and auto-wire the NVIDIA driver package: on a NixOS GPU
  # host nvidia-smi lives in config.hardware.nvidia.package (inside /nix/store),
  # and without the auto-wire the agent would only find it through the ambient
  # /run/current-system/sw/bin append in the wrapper. `hardware.nvidia.package`
  # exists only when the NVIDIA module is imported, hence the `or null`.
  # An explicit cfg.package is used verbatim: the operator owns its wiring.
  package =
    if cfg.package != null then cfg.package
    else pkgs.callPackage ../nix/package.nix {
      nvidiaPackage = config.hardware.nvidia.package or null;
    };
  # --pin takes one comma-joined value; skip the flag entirely when nothing is
  # pinned so the agent keeps its built-in default pin list. (--pin=v form is
  # what argparse accepts for a single-token value.)
  pinArgs = lib.optional (cfg.pinnedServices != [ ])
    ("--pin=" + lib.concatStringsSep "," cfg.pinnedServices);

  # ---- zero-config agent discovery ---------------------------------------- #
  # The agent is zero-config on NixOS: `services.workstation-pulse-agent.enable
  # = true;` with NO serverUrl needs no hardcoded IP. When serverUrl is empty the
  # unit must NOT pass an empty `--server ""` (that would pin the agent to an
  # empty origin and disable push); instead --server is omitted entirely so the
  # agent auto-discovers the collector over the zero-config discovery protocol
  # (mDNS/beacon/Incus/SRV, via deploy/host-bridge/wp_discovery.py) and enrolls
  # automatically. An explicit serverUrl always wins: it is passed through
  # verbatim and discovery is skipped by the agent.
  agentServerArgs = lib.optional (cfg.serverUrl != "") ["--server" cfg.serverUrl];

  # ---- telemetry-bridge module ------------------------------------------- #
  bridgeCfg = config.services.telemetry-bridge;
  bridgePackage =
    if bridgeCfg.package != null then bridgeCfg.package
    else pkgs.callPackage ../nix/bridge-package.nix { };
  # Discovery is the default: the bridge finds the collector over mDNS/beacon/
  # Incus/SRV. An explicit upstream (bridgeUpstream) overrides discovery for
  # deployments that pin the address.
  # Each lib.optional returns a LIST of args when its condition is true, or an
  # empty list when false. We collect them into one list, drop any nulls (defensive
  # — lib.optional never returns null, but extraArgs could), then flatten the
  # remaining lists into a single argument list. (A bare ++ would fail on a string
  # operand.)
  bridgeArgs =
    lib.flatten (lib.filter (x: x != null) [
      (lib.optional (bridgeCfg.listen != "") ["--listen" bridgeCfg.listen])
      (lib.optional (bridgeCfg.upstream != "") ["--upstream" bridgeCfg.upstream])
      (lib.optional (bridgeCfg.discover) ["--discover"])
      (lib.optionals (bridgeCfg.allow != [ ])
        (lib.flatten (map (cidr: [ "--allow" cidr ]) bridgeCfg.allow)))
      (lib.optional (bridgeCfg.idleTimeout != null)
        ["--idle-timeout" (toString bridgeCfg.idleTimeout)])
      bridgeCfg.extraArgs
    ]);

  # ---- zero-touch networking helpers ------------------------------------- #
  # The published port is parsed from the configured `listen` value (":8543" or
  # "host:port") so the firewall opens exactly what the bridge binds — no
  # hardcoded port. An empty listen (bridge default) falls back to the bridge's
  # own default port.
  bridgeListenPort =
    let
      parts = lib.splitString ":" bridgeCfg.listen;
      last = lib.last parts;
    in
    if bridgeCfg.listen == "" then bridgeCfg.defaultListenPort
    else if builtins.match "[0-9]+" last != null then lib.toInt last
    else bridgeCfg.defaultListenPort;

  # Grant the bridge access to the Incus runtime socket only when the groups
  # actually exist on this host, so enabling the module on a non-Incus box does
  # not fail the unit. `config.users.groups` is the set of groups NixOS knows
  # about (declared or created by a service); incus-admin is created by the
  # Incus module, incus by the incus package's users group.
  incusGroups = lib.optionals bridgeCfg.incusAccess
    (lib.filter (g: builtins.hasAttr g config.users.groups) [ "incus" "incus-admin" ]);

  # Auto-bootstrap the environment file on first boot: generate a random
  # WP_DISCOVERY_SECRET (the shared enrollment secret for the cryptographic
  # discovery layers) if the file is missing, so `enable = true` works with no
  # manual step. Idempotent — an existing file is left untouched. Runs as
  # ExecStartPre, so it executes as root before the bridge drops privileges.
  #
  # The env file lives under the StateDirectory (writable even with
  # ProtectSystem=full, because systemd grants write access to StateDirectory),
  # NOT under /etc — ProtectSystem=full makes /etc read-only for service
  # commands, so a /etc path could not be created here. When environmentFile is
  # null the bootstrap is a no-op.
  bridgeBootstrapScript =
    if bridgeCfg.environmentFile == null then
      pkgs.writeShellScript "workstation-pulse-bridge-bootstrap" "true"
    else
      let
        envFile = bridgeCfg.environmentFile;
        stateDir = bridgeCfg.stateDirectory;
      in
      pkgs.writeShellScript "workstation-pulse-bridge-bootstrap" ''
        set -eu
        env_file="${envFile}"
        state_dir="${stateDir}"
        install -d -m 0755 "$state_dir"
        install -d -m 0755 "$(dirname "$env_file")"
        if [ ! -e "$env_file" ]; then
          secret="$(${pkgs.openssl.bin}/bin/openssl rand -hex 32)"
          umask 077
          {
            echo "# Auto-generated by the workstation-pulse bridge module on first boot."
            echo "# Shared enrollment secret for the cryptographic discovery layers."
            echo "WP_DISCOVERY_SECRET=$secret"
          } > "$env_file"
          chmod 0600 "$env_file"
        fi
      '';
in {
  options.services.workstation-pulse-agent = {
    enable = lib.mkEnableOption "the Workstation Pulse host-agent (telemetry push to the collector)";

    package = lib.mkOption {
      type = lib.types.nullOr lib.types.package;
      default = null;
      defaultText = lib.literalExpression "null";
      description = ''
        The workstation-pulse-agent package to run. When null (the default),
        the module builds the flake's package and passes
        config.hardware.nvidia.package as nvidiaPackage on NVIDIA hosts, so
        nvidia-smi resolves from /nix/store. Set an explicit package to take
        full control — the auto-wire does not apply then.
      '';
    };

    nodeId = lib.mkOption {
      type = lib.types.str;
      default = config.networking.hostName;
      defaultText = lib.literalExpression "config.networking.hostName";
      description = "Node id this agent reports as. Must match the node registered in the collector.";
    };

    serverUrl = lib.mkOption {
      type = lib.types.str;
      default = "";
      description = ''
        Collector base URL the agent pushes to (e.g. https://<collector-host>:8543).
        When empty (the default), the agent is fully zero-config: the systemd unit
        omits --server entirely and the agent discovers the collector over the
        zero-config discovery protocol (mDNS/beacon/Incus/SRV, via
        deploy/host-bridge/wp_discovery.py) and enrolls automatically — no
        hardcoded IP is required, so `services.workstation-pulse-agent.enable =
        true;` alone works. Set WP_DISCOVERY_SECRET in the environment file for
        the cryptographic enrollment path. An explicit serverUrl always wins over
        discovery: it is passed through verbatim and discovery is skipped.
      '';
    };

    interval = lib.mkOption {
      type = lib.types.number;
      default = 1.5;
      description = "Seconds between telemetry snapshots.";
    };

    pinnedServices = lib.mkOption {
      type = lib.types.listOf lib.types.str;
      default = [ ];
      description = "Systemd units to pin in the services section (passed as --pin, comma joined).";
    };

    environmentFile = lib.mkOption {
      type = lib.types.nullOr lib.types.path;
      default = "/etc/workstation-pulse/agent.env";
      defaultText = lib.literalExpression "/etc/workstation-pulse/agent.env";
      description = ''
        Environment file read by the unit. Must contain WP_NODE_TOKEN (the
        per-node bearer token from the collector) and, for an https collector
        origin, WP_CA_BUNDLE pointing at the proxy CA certificate. Keep it 0600.
        Set to null if the token is supplied some other way.
      '';
    };

    extraArgs = lib.mkOption {
      type = lib.types.listOf lib.types.str;
      default = [ "--no-serve" ];
      defaultText = lib.literalExpression "[ \"--no-serve\" ]";
      description = ''
        Extra arguments for the agent. The default --no-serve keeps the agent
        push-only: it opens no listening socket. Drop it only if the collector
        must poll this host (mode agent_poll), and then expect a listener on
        --port (default 8091).
      '';
    };
  };

  config = lib.mkMerge [
    (lib.mkIf cfg.enable {
      systemd.services.workstation-pulse-agent = {
        description = "Workstation Pulse host-agent (telemetry push)";
        after = [ "network-online.target" ];
        wants = [ "network-online.target" ];
        wantedBy = [ "multi-user.target" ];

        serviceConfig = {
          Type = "simple";
          # Zero-config: --server is passed ONLY when serverUrl is set. When it is
          # empty (the default) the flag is omitted so the agent auto-discovers the
          # collector (mDNS/beacon/Incus/SRV) instead of being pinned to an empty
          # origin. An explicit serverUrl always wins over discovery.
          ExecStart = lib.escapeShellArgs ([
            "${package}/bin/workstation-pulse-agent"
            "--node-id" cfg.nodeId
          ] ++ agentServerArgs ++ [
            "--interval" (toString cfg.interval)
          ] ++ pinArgs ++ cfg.extraArgs);
          Restart = "always";
          RestartSec = "3";

          # Hardening. ProtectSystem=full keeps /etc writable for the env file
          # read; ProtectHome=read-only is enough because push-only mode writes
          # no state outside /tmp (PrivateTmp). The agent needs no writable path
          # of its own in this mode.
          ProtectSystem = "full";
          ProtectHome = "read-only";
          PrivateTmp = true;
          Group = "render";

          # The node token and CA bundle path come from the environment file,
          # never from argv. A missing file is tolerated (- prefix) so the unit
          # still starts and reports auth failures clearly instead of flap-looping.
          EnvironmentFile = lib.optional (cfg.environmentFile != null)
            ("-" + cfg.environmentFile);
        };
      };
    })
    # --------------------------------------------------------------------------- #
    # services.telemetry-bridge — the host bridge as a standard NixOS module.
    # --------------------------------------------------------------------------- #
    (lib.mkIf bridgeCfg.enable {
      systemd.services.telemetry-bridge = {
        description = "Workstation Pulse telemetry bridge (LAN HTTPS/WSS -> collector proxy)";
        after = [ "network-online.target" ];
        wants = [ "network-online.target" ];
        wantedBy = [ "multi-user.target" ];

        serviceConfig = {
          Type = "simple";
          # Auto-generate the discovery secret on first boot so `enable = true`
          # needs no manual bridge.env. Idempotent: an existing file is kept.
          ExecStartPre = bridgeBootstrapScript;
          ExecStart = lib.escapeShellArgs ([ "${bridgePackage}/bin/workstation-pulse-bridge" ] ++ bridgeArgs);
          Restart = "always";
          RestartSec = "3";

          # Hardening. ProtectSystem=full makes /usr, /boot and /etc read-only
          # for the service, so the auto-generated env file must live under the
          # StateDirectory (which systemd keeps writable) — NOT under /etc.
          # ProtectHome=read-only + PrivateTmp are safe: the bridge writes no
          # state of its own (the status file is optional and operator-chosen).
          ProtectSystem = "full";
          ProtectHome = "read-only";
          PrivateTmp = true;
          StateDirectory = bridgeCfg.stateDirectory;

          # Access the Incus runtime socket for the bridge-link inspection layer
          # of discovery — but only when those groups exist on this host, so a
          # non-Incus box does not fail the unit.
          SupplementaryGroups = incusGroups;

          # Read-only view of the Incus state directory for the bridge-link
          # inspection layer of discovery. Conditional on incusAccess so a
          # non-Incus box does not get a path that may not exist (which would
          # fail the unit at start).
          ReadOnlyPaths = lib.optionals bridgeCfg.incusAccess [ "/var/lib/incus" ];

          # The discovery secret and tuning knobs come from the environment file,
          # never from argv. A missing file is tolerated (- prefix); the bootstrap
          # above creates it on first boot.
          EnvironmentFile = lib.optional (bridgeCfg.environmentFile != null)
            ("-" + bridgeCfg.environmentFile);

          # SIGTERM is honoured promptly: the accept loop and the status thread
          # both observe the stop event.
          KillSignal = "SIGTERM";
          TimeoutStopSec = 10;
        };
      };

      # Automatic firewall + mDNS: open the published port (parsed from `listen`)
      # and the UDP discovery/beacon ports, and enable avahi so the mDNS/DNS-SD
      # layer works. No manual firewall rules.
      networking.firewall = lib.mkIf bridgeCfg.openFirewall {
        allowedTCPPorts = [ bridgeListenPort ];
        allowedUDPPorts = bridgeCfg.discoveryPorts;
      };
      services.avahi = lib.mkIf (bridgeCfg.openFirewall && bridgeCfg.enableMdns) {
        enable = true;
        publish = { enable = true; addresses = true; };
      };
    })
  ];

  options.services.telemetry-bridge = {
    enable = lib.mkEnableOption "the Workstation Pulse telemetry bridge (LAN HTTPS/WSS relay to the collector proxy)";

    package = lib.mkOption {
      type = lib.types.nullOr lib.types.package;
      default = null;
      defaultText = lib.literalExpression "null";
      description = ''
        The workstation-pulse-bridge package to run. When null (the default),
        the module builds the flake's bridge package (deploy/host-bridge/).
      '';
    };

    listen = lib.mkOption {
      type = lib.types.str;
      default = ":8543";
      description = ''
        host:port the bridge publishes on the LAN. The default ":8543" is a
        dual-stack wildcard: it binds every active interface (IPv4 + IPv6) on
        port 8543 with NO fixed address — the bridge binds whatever interfaces
        and Incus bridges are up at runtime, so there is no hardcoded IP. Set a
        specific address to restrict it. 8543 is the default because 8443 on an
        Incus host is already the Incus daemon's REST API. Pass an empty string
        to omit --listen and use the bridge's own default.
      '';
    };

    defaultListenPort = lib.mkOption {
      type = lib.types.port;
      default = 8543;
      description = ''
        Port assumed when `listen` is empty (the bridge's own default). Used only
        to open the firewall port when `listen` carries no parseable port.
      '';
    };

    upstream = lib.mkOption {
      type = lib.types.str;
      default = "";
      description = ''
        Collector proxy host:port. When empty (the default), the bridge
        discovers the collector over the zero-config discovery protocol
        (mDNS/DNS-SD, UDP beacon, Incus socket/bridge inspection, DNS SRV)
        instead of a hardcoded address. Set it only to pin the upstream for a
        deployment that treats an address change as an incident.
      '';
    };

    discover = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = ''
        Force discovery even when `upstream` is set. Discovery is already the
        default when `upstream` is empty; this flag makes it explicit (and wins
        over an explicit upstream) for deployments that want the bridge to
        re-find the collector on every start.
      '';
    };

    allow = lib.mkOption {
      type = lib.types.listOf lib.types.str;
      default = [ ];
      description = ''
        CIDRs allowed to connect to the published port (passed as --allow,
        repeatable). The empty default (recommended) lets the bridge compute its
        own allowlist dynamically from the active interfaces and Incus bridges it
        discovers at runtime — no static CIDR list is baked in. Set explicit CIDRs
        only to override that dynamic detection.
      '';
    };

    idleTimeout = lib.mkOption {
      type = lib.types.nullOr lib.types.number;
      default = null;
      description = ''
        Seconds a relayed connection may stay silent before it is closed
        (--idle-timeout). Null keeps the bridge default (180s).
      '';
    };

    environmentFile = lib.mkOption {
      type = lib.types.nullOr lib.types.path;
      default = "/var/lib/workstation-pulse/bridge.env";
      defaultText = lib.literalExpression "/var/lib/workstation-pulse/bridge.env";
      description = ''
        Environment file read by the unit. It is auto-bootstrapped on first boot:
        an ExecStartPre step generates it (mode 0600) with a random
        WP_DISCOVERY_SECRET if it is missing, so `enable = true` works with no
        manual step. It lives under the StateDirectory (writable even with
        ProtectSystem=full), NOT under /etc — /etc is read-only for service
        commands. It may also carry WP_BRIDGE_ALLOW, WP_BRIDGE_STATUS_FILE and
        the WP_BRIDGE_* tuning knobs. Set to null to disable the env file (and the
        bootstrap) entirely.
      '';
    };

    stateDirectory = lib.mkOption {
      type = lib.types.str;
      default = "workstation-pulse";
      description = ''
        systemd StateDirectory for the bridge (created at /run or /var/lib per
        systemd). The bootstrap script writes the auto-generated env file's parent
        directory here when needed.
      '';
    };

    incusAccess = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = ''
        Grant the bridge the incus / incus-admin supplementary groups so the
        Incus socket/bridge inspection layer of discovery can read the runtime
        socket. The groups are added only when they exist on the host, so this is
        a no-op on a non-Incus box.
      '';
    };

    openFirewall = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = ''
        Open the firewall for the bridge automatically: the published port (parsed
        from `listen`) on TCP, and the UDP discovery/beacon ports. No manual
        firewall rules are needed when this is true (the default).
      '';
    };

    enableMdns = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = ''
        Enable avahi (mDNS/DNS-SD) so the bridge's mDNS discovery layer works and
        the collector can be found on the LAN. Only applied when `openFirewall` is
        true (the default).
      '';
    };

    discoveryPorts = lib.mkOption {
      type = lib.types.listOf lib.types.port;
      default = [ 5353 4370 ];
      description = ''
        UDP ports opened for the discovery layers when `openFirewall` is true:
        5353 (mDNS/DNS-SD) and 4370 (the HMAC-signed UDP beacon). Adjust to match
        WP_DISCOVERY_BEACON_PORT if you change it.
      '';
    };

    extraArgs = lib.mkOption {
      type = lib.types.listOf lib.types.str;
      default = [ ];
      description = "Extra arguments for the bridge (e.g. [ \"--pin\" ]).";
    };
  };
}