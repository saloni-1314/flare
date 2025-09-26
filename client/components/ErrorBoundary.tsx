import React from "react";

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error?: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: any) {
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mx-auto p-8">
          <div className="rounded-md border bg-red-50 p-6">
            <h2 className="text-lg font-semibold text-red-700">Something went wrong</h2>
            <pre className="mt-2 text-sm text-red-600">{String(this.state.error)}</pre>
            <p className="mt-3 text-sm text-muted-foreground">Please check the console for details.</p>
          </div>
        </div>
      );
    }
    return this.props.children as JSX.Element;
  }
}
