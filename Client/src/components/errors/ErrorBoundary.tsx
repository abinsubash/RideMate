import { Component, type ErrorInfo, type ReactNode } from "react";
import InternalServerErrorPage from "../../pages/errors/InternalServerErrorPage";

const MAX_SOFT_RETRIES = 2;

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: unknown;
  fallback?: (retry: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  private softRetries = 0;

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error(
        "ErrorBoundary caught an error:",
        error,
        info.componentStack,
      );
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.softRetries = 0;
      this.setState({ hasError: false });
    }
  }

  private handleRetry = (): void => {
    if (this.softRetries >= MAX_SOFT_RETRIES) {
      window.location.reload();
      return;
    }
    this.softRetries += 1;
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return this.props.fallback ? (
      this.props.fallback(this.handleRetry)
    ) : (
      <InternalServerErrorPage onRetry={this.handleRetry} />
    );
  }
}
