# Workstation Pulse host bridge — Nix package.
#
# The bridge is a stdlib-only Python relay (deploy/host-bridge/wp-host-bridge.py)
# plus its sibling discovery module (wp_discovery.py). Like the host agent, it is
# copied onto a host by hand and must run on a stock box, so the package:
#   1. rewrites the `#!/usr/bin/env python3` shebang to the nixpkgs interpreter
#      (NixOS has no /usr/bin/env),
#   2. ships wp_discovery.py next to the bridge so the `import wp_discovery`
#      resolves, and
#   3. wraps the interpreter with an explicit PATH (iproute2 for the Incus/
#      neighbor discovery layers, incus for the bridge-link inspection).
#
# No pip dependencies: the bridge and its discovery module are stdlib-only
# (backend/tests/test_host_bridge.py enforces this for both files).
{
  lib,
  stdenv,
  python3,
  makeWrapper,
  iproute2,
  incus,
}:

stdenv.mkDerivation rec {
  pname = "workstation-pulse-bridge";
  version = "1.0.0";

  # Only the bridge + its discovery module enter the derivation.
  src = lib.fileset.toSource {
    root = ../.;
    fileset = lib.fileset.unions [
      ../deploy/host-bridge/wp-host-bridge.py
      ../deploy/host-bridge/wp_discovery.py
    ];
  };

  nativeBuildInputs = [ makeWrapper ];

  dontBuild = true;

  installPhase = ''
    runHook preInstall

    install -Dm755 $src/deploy/host-bridge/wp-host-bridge.py $out/bin/workstation-pulse-bridge
    # Ship the discovery module next to the bridge so `import wp_discovery`
    # resolves at runtime (the bridge adds its own directory to sys.path).
    install -Dm644 $src/deploy/host-bridge/wp_discovery.py \
      $out/lib/workstation-pulse-bridge/wp_discovery.py

    # Rewrite the shebang to the nixpkgs interpreter (NixOS has no /usr/bin/env).
    sed -i '1s|^#!/usr/bin/env python3$|#!${python3.interpreter}|' \
      $out/bin/workstation-pulse-bridge

    # Make the discovery module importable: PYTHONPATH points at the directory
    # that holds wp_discovery.py, and the bridge's own sys.path insert covers
    # the case where it is run from an arbitrary cwd.
    wrapProgram $out/bin/workstation-pulse-bridge \
      --prefix PYTHONPATH : $out/lib/workstation-pulse-bridge \
      --prefix PATH : ${lib.makeBinPath [ iproute2 incus ]} \
      --suffix PATH : /run/current-system/sw/bin:/run/wrappers/bin

    runHook postInstall
  '';

  meta = with lib; {
    description = "Workstation Pulse host bridge: LAN HTTPS/WSS relay to the collector proxy, with zero-config discovery";
    homepage = "https://github.com/example/workstation-pulse";
    license = licenses.unfree;
    platforms = platforms.linux;
    mainProgram = "workstation-pulse-bridge";
  };
}
