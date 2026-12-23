import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

export type RouteName =
  | 'home'
  | 'buscar'
  | 'categoria'
  | 'local'
  | 'producto'
  | 'mapa'
  | 'carrito'
  | 'checkout'
  | 'pedido-confirmacion'
  | 'pedidos'
  | 'login'
  | 'registro'
  | 'recuperar'
  | 'verificacion'
  | 'cuenta'
  | 'vender-onboarding'
  | 'vender-productos'
  | 'vender-productos-nuevo'
  | 'vender-productos-editar'
  | 'vender-pedidos'
  | 'vender-agenda'
  | 'vender-finanzas'
  | 'mensajes'
  | 'ayuda'
  | 'legal'
  | 'admin'
  | 'not-found';

export interface MatchedRoute {
  name: RouteName;
  pathname: string;
  search: string;
  query: URLSearchParams;
  params: Record<string, string>;
}

function normalizePath(rawPath: string): string {
  if (!rawPath) return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0] || '/';
  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    return cleaned.slice(0, -1);
  }
  return cleaned;
}

export function matchAppRoute(fullPathWithSearch: string): MatchedRoute {
  const [rawPath, rawSearch = ''] = fullPathWithSearch.split('?');
  const pathname = normalizePath(rawPath || '/');
  const query = new URLSearchParams(rawSearch);
  const segments = pathname.split('/').filter(Boolean);

  const make = (name: RouteName, params: Record<string, string> = {}): MatchedRoute => ({
    name,
    pathname,
    search: rawSearch ? `?${rawSearch}` : '',
    query,
    params,
  });

  if (pathname === '/') return make('home');
  if (pathname === '/buscar') return make('buscar');
  if (pathname === '/mapa') return make('mapa');
  if (pathname === '/carrito') return make('carrito');
  if (pathname === '/checkout') return make('checkout');
  if (pathname === '/pedidos') return make('pedidos');
  if (pathname === '/login') return make('login');
  if (pathname === '/registro') return make('registro');
  if (pathname === '/recuperar') return make('recuperar');
  if (pathname === '/verificacion') return make('verificacion');
  if (pathname === '/cuenta') return make('cuenta');
  if (pathname === '/mensajes') return make('mensajes');
  if (pathname === '/ayuda') return make('ayuda');
  if (pathname === '/admin') return make('admin');

  if (segments[0] === 'c' && segments[1]) {
    return make('categoria', { categoria: decodeURIComponent(segments[1]) });
  }
  if (segments[0] === 'local' && segments[1]) {
    return make('local', { slug: decodeURIComponent(segments[1]) });
  }
  if (segments[0] === 'producto' && segments[1]) {
    return make('producto', { slug: decodeURIComponent(segments[1]) });
  }
  if (segments[0] === 'pedido' && segments[1] && segments[2] === 'confirmacion') {
    return make('pedido-confirmacion', { id: decodeURIComponent(segments[1]) });
  }
  if (segments[0] === 'legal' && segments[1]) {
    return make('legal', { doc: decodeURIComponent(segments[1]) });
  }
  if (segments[0] === 'vender') {
    if (segments[1] === 'onboarding') return make('vender-onboarding');
    if (segments[1] === 'productos' && segments.length === 2) {
      return make('vender-productos');
    }
    if (segments[1] === 'productos' && segments[2] === 'nuevo') {
      return make('vender-productos-nuevo');
    }
    if (segments[1] === 'productos' && segments[2] === 'editar' && segments[3]) {
      return make('vender-productos-editar', { id: decodeURIComponent(segments[3]) });
    }
    if (segments[1] === 'editar' && segments[2]) {
      return make('vender-productos-editar', { id: decodeURIComponent(segments[2]) });
    }
    if (segments[1] === 'pedidos') return make('vender-pedidos');
    if (segments[1] === 'agenda') return make('vender-agenda');
    if (segments[1] === 'finanzas') return make('vender-finanzas');
  }

  return make('not-found');
}

interface RouterContextValue {
  route: MatchedRoute;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function AppRouterProvider({ children }: { children: ReactNode }) {
  const [locationStr, setLocationStr] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return `${window.location.pathname}${window.location.search}`;
  });

  useEffect(() => {
    const onPopState = () => {
      setLocationStr(`${window.location.pathname}${window.location.search}`);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const normalized = to.startsWith('/') ? to : `/${to}`;
      if (options?.replace) {
        window.history.replaceState({}, '', normalized);
      } else {
        window.history.pushState({}, '', normalized);
      }
      setLocationStr(normalized);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const route = useMemo(() => matchAppRoute(locationStr), [locationStr]);

  const value = useMemo<RouterContextValue>(
    () => ({ route, navigate }),
    [route, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useAppRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useAppRouter must be used inside AppRouterProvider');
  }
  return ctx;
}

interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function AppLink({ to, onClick, children, ...rest }: AppLinkProps) {
  const { navigate } = useAppRouter();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
