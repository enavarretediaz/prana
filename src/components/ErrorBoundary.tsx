import { Component, type ErrorInfo, type ReactNode } from 'react';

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
      message: error.message || 'Ha ocurrido un error inesperado en la aplicación.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center px-6 py-16"
          style={{ background: 'var(--bg-deep)', color: 'var(--text-primary)' }}
        >
          <div className="vinculo-panel-surface max-w-lg w-full rounded-2xl p-8 text-center">
            <p className="text-2xl font-black tracking-tight mb-2">prana</p>
            <h1 className="text-xl font-bold mb-3 title-shadow">
              No pudimos completar esta acción
            </h1>
            <p
              className="text-sm font-light leading-relaxed mb-6 body-shadow"
              style={{ color: 'var(--text-body)' }}
            >
              Se ha producido una interrupción al sincronizar con la agenda. Puedes recargar la
              vista para continuar con normalidad.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-pu btn-pu-primary btn-pu-sm"
            >
              Recargar prana
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
