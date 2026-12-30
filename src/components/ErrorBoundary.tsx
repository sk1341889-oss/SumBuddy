import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-6 py-12 text-[#0B2239]">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8">
            <p className="text-xs font-semibold text-red-700">Something went wrong</p>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B2239]">
              Unable to complete this view
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Please reload the page to try again. If this happened while viewing the Quotes Inbox,
              confirm you are signed in with the authorized SumBuddy Google account.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0F766E] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#115E59] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
