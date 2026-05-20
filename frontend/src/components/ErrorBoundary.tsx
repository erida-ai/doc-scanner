import { Component, type ReactNode } from "react";

interface Props { children: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-brand-dark flex items-center justify-center p-8">
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-6 max-w-xl w-full flex flex-col gap-4">
            <h2 className="text-red-400 font-semibold">Runtime грешка</h2>
            <pre className="text-red-300 text-xs whitespace-pre-wrap break-all">
              {this.state.error.message}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30 transition-colors self-start"
            >
              Презареди страницата
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
