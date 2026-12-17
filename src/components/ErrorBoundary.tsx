import React from 'react';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          friendlyMessage = `Database action (${parsed.operationType || 'request'}) could not complete: ${parsed.error}`;
        }
      } catch {
        // Not JSON error string
      }

      return (
        <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E8DEC8] rounded-xl p-8 shadow-sm text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#5E0F1F] mb-3">
              Something went wrong
            </h2>
            <p className="text-sm text-[#4A373A] mb-6 leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-5 py-2.5 rounded-lg bg-[#5E0F1F] text-white text-sm font-medium hover:bg-[#751528] transition-colors cursor-pointer"
            >
              Return to Virat Marriage Links
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
