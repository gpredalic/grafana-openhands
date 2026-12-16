import { Component, type ErrorInfo, type ReactNode } from "react";

type State = { error: Error | null };

/** Keeps a render crash in one card from blanking the whole dashboard, and
 *  shows the message + a retry instead of an empty page. */
export class CardBoundary extends Component<{ children: ReactNode; label?: string }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[card ${this.props.label ?? "?"}]`, error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-4">
          <p className="label" style={{ color: "var(--c-crit)" }}>
            render error{this.props.label ? ` · ${this.props.label}` : ""}
          </p>
          <p className="mt-2 text-[0.78rem] font-bold" style={{ color: "var(--ink-2)" }}>
            {this.state.error.message}
          </p>
          <pre className="num mt-2 overflow-auto text-[0.6rem] ink-3">
            {(this.state.error.stack ?? "").split("\n").slice(1, 6).join("\n")}
          </pre>
          <button className="neu-btn mt-3 px-3 py-1.5 text-[0.7rem]" onClick={() => this.setState({ error: null })}>
            retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
