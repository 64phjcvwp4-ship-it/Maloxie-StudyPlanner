import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReload = async () => {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.onLine &&
        'serviceWorker' in navigator
      ) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.allSettled(registrations.map((reg) => reg.update()));
      }
    } catch {
      // Fall through to standard reload
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) {
          friendly = parsed.error.includes('Quota exceeded')
            ? 'Daily cloud database quota reached. Your quota resets tomorrow.'
            : parsed.error;
        }
      } catch {
        // Non-JSON error message
      }
      if (
        /importing a module script failed|failed to fetch dynamically imported module|loading chunk/i.test(
          friendly
        )
      ) {
        friendly =
          'A file could not load while offline or after an app update. Reconnect briefly and tap Reload Maloxie to save the latest version for offline use.';
      }

      return (
        <div className="min-h-screen bg-[#F5EBD0] text-[#1F1215] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#7F011F]/20 bg-white/85 backdrop-blur-xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-[#7F011F]">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h2 className="font-display text-lg font-bold">Something went wrong</h2>
            </div>
            <p className="text-sm text-[#1F1215]/75 leading-relaxed">{friendly}</p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void this.handleReload()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7F011F] text-[#F5EBD0] text-xs font-semibold hover:bg-[#560015] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reload Maloxie
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2 rounded-xl border border-[#7F011F]/20 text-xs font-semibold text-[#1F1215] hover:bg-[#7F011F]/5 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
