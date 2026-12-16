# Workstation Pulse — flake for the host-agent package and its NixOS module.
#
# Usage from another flake (e.g. a NixOS configuration):
#   inputs.workstation-pulse.url = "github:you/workstation-pulse";
#   imports = [ inputs.workstation-pulse.nixosModules.workstation-pulse-agent ];
#
# Or locally, without publishing:
#   inputs.workstation-pulse.url = "path:/home/you/workstation-pulse";
#
# Standalone Linux (non-NixOS) one-command installer/uninstaller:
#   sudo nix run .#install-bridge      # install + auto-bootstrap + enable --now
#   sudo nix run .#uninstall-bridge    # stop + disable + remove unit
#
# Evaluate/check from this repo:
#   nix flake check
#   nix build .#workstation-pulse-agent
{
  description = "Workstation Pulse host-agent: Nix package + NixOS module";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { self, nixpkgs }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
      # One package set per system, used for both the package and the module's
      # default `package` option, so the module and `nix build` agree.
      mkPkgs = system: import nixpkgs {
        inherit system;
        config.allowUnfree = true; # zfs / NVIDIA drivers are unfree
      };
    in {
      packages = forAllSystems (system:
        let
          pkgs = mkPkgs system;
          bridge = pkgs.callPackage ./nix/bridge-package.nix { };
          installer = pkgs.callPackage ./nix/install-bridge.nix { bridgeBin = bridge; };
        in {
          default = pkgs.callPackage ./nix/package.nix { };
          workstation-pulse-agent = pkgs.callPackage ./nix/package.nix { };
          workstation-pulse-bridge = bridge;
          # Standalone installer/uninstaller for non-NixOS hosts. The bridge
          # binary path is baked into the scripts at build time.
          install-bridge = installer.install;
          uninstall-bridge = installer.uninstall;
        });

      # `nix run .#install-bridge` / `nix run .#uninstall-bridge` resolve to the
      # installer's install/uninstall executables. Flake apps have no `args`
      # field, so each app points `program` at a bare executable that already
      # carries its subcommand.
      apps = forAllSystems (system:
        let
          pkgs = mkPkgs system;
          bridge = pkgs.callPackage ./nix/bridge-package.nix { };
          installer = pkgs.callPackage ./nix/install-bridge.nix { bridgeBin = bridge; };
        in {
          install-bridge = {
            type = "app";
            program = "${installer.install}/bin/workstation-pulse-bridge-install";
          };
          uninstall-bridge = {
            type = "app";
            program = "${installer.uninstall}/bin/workstation-pulse-bridge-uninstall";
          };
        });

      nixosModules = {
        workstation-pulse-agent = import ./nix/module.nix;
        telemetry-bridge = import ./nix/module.nix;
        default = import ./nix/module.nix;
      };
    };
}