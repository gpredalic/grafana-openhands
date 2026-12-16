/** Theme application is host-pluggable: the standalone app paints tokens on
 *  <html>, the Agent Canvas App paints them on its own root element. */

export type Theme = "dark" | "light";

export interface ThemeHost {
  apply(theme: Theme): void;
  read(): Theme | null;
}

let host: ThemeHost = {
  apply: (theme) => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("wp-theme", theme);
    } catch {
      /* storage unavailable */
    }
  },
  read: () => {
    try {
      const value = localStorage.getItem("wp-theme");
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  },
};

export function configureThemeHost(next: Partial<ThemeHost>): void {
  host = { ...host, ...next };
}

export function applyTheme(theme: Theme): void {
  host.apply(theme);
}

export function readStoredTheme(): Theme {
  return host.read() ?? "dark";
}
