import type { ReactNode } from 'react';
import type { ViewStatus } from '../../types/geoMarketplace';
import {
  StateEmpty,
  StateError,
  StateLoadingSkeleton,
} from './ScreenStates';

export function resolveViewStatus({
  isIdle = false,
  isLoading = false,
  hasError = false,
  isEmpty = false,
  override = null,
}: {
  isIdle?: boolean;
  isLoading?: boolean;
  hasError?: boolean;
  isEmpty?: boolean;
  override?: ViewStatus | null;
}): ViewStatus {
  if (override) return override;
  if (isLoading) return 'loading';
  if (hasError) return 'error';
  if (isIdle) return 'idle';
  if (isEmpty) return 'empty';
  return 'ready';
}

interface ViewStateWrapperProps {
  status: ViewStatus;
  skeletonCount?: number;
  idleFallback?: ReactNode;
  loadingFallback?: ReactNode;
  emptyFallback?: ReactNode;
  errorFallback?: ReactNode;
  onRetry?: () => void;
  onResetEmpty?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCtaLabel?: string;
  children: ReactNode;
}

export function ViewStateWrapper({
  status,
  skeletonCount = 6,
  idleFallback,
  loadingFallback,
  emptyFallback,
  errorFallback,
  onRetry,
  onResetEmpty,
  emptyTitle,
  emptyDescription,
  emptyCtaLabel,
  children,
}: ViewStateWrapperProps) {
  if (status === 'loading') {
    return <>{loadingFallback ?? <StateLoadingSkeleton count={skeletonCount} />}</>;
  }

  if (status === 'error') {
    return <>{errorFallback ?? <StateError onRetry={onRetry} />}</>;
  }

  if (status === 'idle' && idleFallback) {
    return <>{idleFallback}</>;
  }

  if (status === 'empty') {
    return (
      <>
        {emptyFallback ?? (
          <StateEmpty
            titulo={emptyTitle}
            descripcion={emptyDescription}
            ctaLabel={emptyCtaLabel}
            onAction={onResetEmpty}
          />
        )}
      </>
    );
  }

  return <>{children}</>;
}
