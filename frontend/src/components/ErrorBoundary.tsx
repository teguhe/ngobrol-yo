import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Ngobrol Yo UI Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F0EA] flex items-center justify-center p-4">
          <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_#000] max-w-lg w-full space-y-4">
            <div className="inline-block bg-[#FF6B6B] px-3 py-1 border-2 border-black font-black text-xs uppercase">
              Runtime Error
            </div>
            <h1 className="text-xl font-black">Something went wrong</h1>
            <pre className="p-3 border-2 border-black bg-[#F4F0EA] text-xs overflow-auto max-h-48">
              {this.state.error?.message || 'Unknown error'}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 border-2 border-black bg-[#FACC15] font-black text-sm uppercase shadow-[3px_3px_0px_#000] cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
