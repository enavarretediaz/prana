import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  MANUAL_ZONE_PRESETS,
  buildLocalesFromCreators,
  buildProductosFromCatalog,
} from '../data/geoLocalCatalog';
import type {
  CarritoItem,
  CarritoPorLocal,
  FiltroMapa,
  Local,
  MapBounds,
  MapCoverageStatus,
  ModalidadEntrega,
  Pedido,
  Producto,
  RolUsuario,
  UbicacionEstado,
  Usuario,
  ViewStatus,
} from '../types/geoMarketplace';
import type {
  Booking,
  BookingTarget,
  CreatorProfile,
  GeoCoordinates,
  Offering,
  OfferingCategory,
  OfferingModality,
  PaymentMethod,
  Retreat,
  SellerSubscription,
  ThemeMode,
  UserProfile,
} from '../types/vinculo';

const CART_STORAGE_KEY = 'vinculo_geo_cart_v1';
const ORDERS_STORAGE_KEY = 'vinculo_geo_orders_v1';
const LOCATION_STORAGE_KEY = 'vinculo_geo_location_v1';

export interface GeoMarketplaceBridgeProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isAuthenticated: boolean;
  authEmail: string | null;
  authBusy: boolean;
  authError: string | null;
  userProfile: UserProfile | null;
  offerings: Offering[];
  retreats: Retreat[];
  creators: CreatorProfile[];
  clientBookings: Booking[];
  providerBookings: Booking[];
  savedCards: PaymentMethod[];
  savedIds: Set<string>;
  subscription: SellerSubscription | null;
  stripeConfigured: boolean;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onToggleSave: (target: BookingTarget) => Promise<void>;
  onReserveBookingTarget: (target: BookingTarget) => void;
  onCreateOffering: (input: {
    title: string;
    category: OfferingCategory;
    modality: OfferingModality;
    city: string;
    durationMin: number;
    priceEur: number;
    nextSlot: string;
    description: string;
    topic: string;
    tags?: string[];
    declaredTraining: string;
    spotsTotal: number;
  }) => Promise<void>;
  onUpdateProfile: (input: {
    displayName: string;
    role: 'comprador' | 'vendedor';
    city: string;
    bio: string;
  }) => Promise<void>;
  onActivateSellerPlan: (paymentMethodLabel: string, useStripe: boolean) => Promise<void>;
  onOpenLegacyDashboard: () => void;
}

interface MarketplaceStateContextValue {
  // Core domain lists
  usuario: Usuario | null;
  locales: Local[];
  localesFiltrados: Local[];
  productos: Producto[];
  productosFiltrados: Producto[];
  // Location & Map Filter Global State
  ubicacion: UbicacionEstado;
  filtroMapa: FiltroMapa;
  setFiltroMapa: (updater: Partial<FiltroMapa> | ((prev: FiltroMapa) => FiltroMapa)) => void;
  resetFiltroMapa: () => void;
  solicitarGeolocalizacion: () => void;
  seleccionarZonaManual: (ciudad: string, coords?: GeoCoordinates, label?: string) => void;
  buscarEnEstaArea: (bounds: MapBounds) => void;
  // Cart grouped by Local
  carritoPorLocal: CarritoPorLocal[];
  totalItemsCarrito: number;
  totalCarritoEur: number;
  agregarAlCarrito: (producto: Producto, varianteId?: string, cantidad?: number) => void;
  actualizarCantidadCarrito: (localId: string, productoId: string, varianteId: string | undefined, cantidad: number) => void;
  quitarDelCarrito: (localId: string, productoId: string, varianteId?: string) => void;
  vaciarLocalCarrito: (localId: string) => void;
  confirmarCheckoutCarrito: (payload: {
    localIds: string[];
    modalidadPorLocal: Record<string, ModalidadEntrega>;
    franjaPorLocal: Record<string, string>;
    direccionEntrega: string;
  }) => Pedido[];
  // Orders
  pedidos: Pedido[];
  registrarDisputaPedido: (pedidoId: string, nota: string) => void;
  // Cross-cutting UI containers
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  mobileFiltersOpen: boolean;
  setMobileFiltersOpen: (open: boolean) => void;
  bannerToast: { tipo: 'info' | 'success' | 'error'; mensaje: string } | null;
  showBannerToast: (tipo: 'info' | 'success' | 'error', mensaje: string) => void;
  clearBannerToast: () => void;
  // Functional view & map simulation controls (used only by discrete dev switcher)
  viewStatusOverride: ViewStatus | null;
  setViewStatusOverride: (status: ViewStatus | null) => void;
  mapCoverageOverride: MapCoverageStatus | null;
  setMapCoverageOverride: (status: MapCoverageStatus | null) => void;
  stockAgotadoSimulado: boolean;
  setStockAgotadoSimulado: (agotado: boolean) => void;
  devRoleOverride: RolUsuario | null;
  setDevRoleOverride: (rol: RolUsuario | null) => void;
  // App bridge actions & auth/theme/catalog props
  bridge: GeoMarketplaceBridgeProps;
  savedIds: Set<string>;
}

const DEFAULT_FILTRO_MAPA: FiltroMapa = {
  busqueda: '',
  categoria: 'todos',
  radioKm: 50,
  soloAbiertosAhora: false,
  soloConEnvio: false,
  soloConRecogida: false,
  precioMaxEur: null,
  orden: 'relevancia',
  bounds: null,
};

const DEFAULT_UBICACION: UbicacionEstado = {
  permiso: 'prompt',
  zonaLabel: 'Madrid Centro',
  ciudad: 'Madrid',
  coordenadas: MANUAL_ZONE_PRESETS[0].coords,
  cargando: false,
  sinCobertura: false,
  statusCobertura: 'ready',
};

const MarketplaceStateContext = createContext<MarketplaceStateContextValue | null>(null);

function loadStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function MarketplaceStateProvider({
  bridge,
  children,
}: {
  bridge: GeoMarketplaceBridgeProps;
  children: ReactNode;
}) {
  const [ubicacion, setUbicacion] = useState<UbicacionEstado>(() =>
    loadStoredJson<UbicacionEstado>(LOCATION_STORAGE_KEY, DEFAULT_UBICACION)
  );
  const [filtroMapa, setFiltroMapaState] = useState<FiltroMapa>(DEFAULT_FILTRO_MAPA);
  const [carritoItems, setCarritoItems] = useState<
    (CarritoItem & { localId: string; localSlug: string; localNombre: string; ciudad: string; envioDisponible: boolean; recogidaDisponible: boolean })[]
  >(() => loadStoredJson(CART_STORAGE_KEY, []));
  const [localOrders, setLocalOrders] = useState<Pedido[]>(() =>
    loadStoredJson<Pedido[]>(ORDERS_STORAGE_KEY, [])
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [bannerToast, setBannerToast] = useState<{
    tipo: 'info' | 'success' | 'error';
    mensaje: string;
  } | null>(null);
  const [viewStatusOverride, setViewStatusOverride] = useState<ViewStatus | null>(null);
  const [mapCoverageOverride, setMapCoverageOverride] =
    useState<MapCoverageStatus | null>(null);
  const [stockAgotadoSimulado, setStockAgotadoSimulado] = useState(false);
  const [devRoleOverride, setDevRoleOverride] = useState<RolUsuario | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carritoItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [carritoItems]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(localOrders));
    } catch {
      // Ignore storage quota errors
    }
  }, [localOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(ubicacion));
    } catch {
      // Ignore storage quota errors
    }
  }, [ubicacion]);

  const showBannerToast = useCallback(
    (tipo: 'info' | 'success' | 'error', mensaje: string) => {
      setBannerToast({ tipo, mensaje });
    },
    []
  );

  const clearBannerToast = useCallback(() => {
    setBannerToast(null);
  }, []);

  const setFiltroMapa = useCallback(
    (updater: Partial<FiltroMapa> | ((prev: FiltroMapa) => FiltroMapa)) => {
      setFiltroMapaState((prev) =>
        typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      );
    },
    []
  );

  const resetFiltroMapa = useCallback(() => {
    setFiltroMapaState(DEFAULT_FILTRO_MAPA);
    setViewStatusOverride(null);
    setMapCoverageOverride(null);
    setStockAgotadoSimulado(false);
  }, []);

  const usuario = useMemo<Usuario | null>(() => {
    if (!bridge.isAuthenticated || !bridge.userProfile) {
      if (import.meta.env.DEV && devRoleOverride === 'admin') {
        return {
          id: 'dev_admin',
          nombre: 'Admin prana',
          email: bridge.authEmail || 'admin@prana.local',
          rol: 'admin',
          verificado: true,
          ciudad: ubicacion.ciudad,
          direcciones: [],
          notificacionesActivas: true,
        };
      }
      return null;
    }
    const p = bridge.userProfile;
    const baseRole: RolUsuario = p.role === 'vendedor' ? 'vendedor' : 'comprador';
    return {
      id: p.uid,
      nombre: p.displayName,
      email: bridge.authEmail || '',
      rol: devRoleOverride ?? baseRole,
      verificado: true,
      ciudad: p.city || ubicacion.ciudad,
      avatarUrl: p.photoUrl,
      direcciones: [
        {
          id: 'dir_1',
          etiqueta: 'Principal',
          calle: 'Calle de Alcalá 42',
          ciudad: p.city || ubicacion.ciudad || 'Madrid',
          codigoPostal: '28014',
          coordenadas: ubicacion.coordenadas || MANUAL_ZONE_PRESETS[0].coords,
          predeterminada: true,
        },
      ],
      notificacionesActivas: true,
    };
  }, [
    bridge.isAuthenticated,
    bridge.userProfile,
    bridge.authEmail,
    ubicacion.ciudad,
    ubicacion.coordenadas,
    devRoleOverride,
  ]);

  const locales = useMemo<Local[]>(
    () => buildLocalesFromCreators(bridge.creators, ubicacion.coordenadas),
    [bridge.creators, ubicacion.coordenadas]
  );

  const productos = useMemo<Producto[]>(
    () =>
      buildProductosFromCatalog(
        bridge.offerings,
        bridge.retreats,
        locales,
        ubicacion.coordenadas
      ),
    [bridge.offerings, bridge.retreats, locales, ubicacion.coordenadas]
  );

  const localesFiltrados = useMemo(() => {
    const q = filtroMapa.busqueda.trim().toLowerCase();
    const list = locales.filter((local) => {
      if (filtroMapa.soloAbiertosAhora && !local.abiertoAhora) return false;
      if (filtroMapa.soloConEnvio && !local.envioLocal) return false;
      if (filtroMapa.soloConRecogida && !local.recogidaEnLocal) return false;
      if (
        filtroMapa.radioKm > 0 &&
        local.distanciaKm !== null &&
        local.distanciaKm > filtroMapa.radioKm
      ) {
        return false;
      }
      if (filtroMapa.bounds) {
        const { north, south, east, west } = filtroMapa.bounds;
        if (
          local.coordenadas.lat > north ||
          local.coordenadas.lat < south ||
          local.coordenadas.lng > east ||
          local.coordenadas.lng < west
        ) {
          return false;
        }
      }
      if (q) {
        const hay =
          `${local.nombre} ${local.ciudad} ${local.categoriaPrincipal} ${local.descripcion} ${local.etiquetas.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtroMapa.orden === 'cercania') {
      return [...list].sort(
        (a, b) => (a.distanciaKm ?? 9999) - (b.distanciaKm ?? 9999)
      );
    }
    if (filtroMapa.orden === 'valoracion') {
      return [...list].sort((a, b) => b.valoracion - a.valoracion);
    }
    return list;
  }, [locales, filtroMapa]);

  const productosFiltrados = useMemo(() => {
    const q = filtroMapa.busqueda.trim().toLowerCase();
    const localMatchIds = new Set(localesFiltrados.map((l) => l.id));

    const list = productos.filter((prod) => {
      if (
        filtroMapa.categoria &&
        filtroMapa.categoria !== 'todos' &&
        prod.categoria !== filtroMapa.categoria
      ) {
        return false;
      }
      if (filtroMapa.soloConEnvio && !prod.disponibleEnvio) return false;
      if (filtroMapa.soloConRecogida && !prod.disponibleRecogida) return false;
      if (
        filtroMapa.precioMaxEur !== null &&
        prod.precioEur > filtroMapa.precioMaxEur
      ) {
        return false;
      }
      if (
        prod.modalidad !== 'Online' &&
        filtroMapa.radioKm > 0 &&
        prod.distanciaKm !== null &&
        prod.distanciaKm > filtroMapa.radioKm &&
        !localMatchIds.has(prod.localId)
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${prod.titulo} ${prod.descripcion} ${prod.localNombre} ${prod.ciudad} ${prod.categoriaLabel} ${prod.etiquetas.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtroMapa.orden === 'precio-asc') {
      return [...list].sort((a, b) => a.precioEur - b.precioEur);
    }
    if (filtroMapa.orden === 'precio-desc') {
      return [...list].sort((a, b) => b.precioEur - a.precioEur);
    }
    if (filtroMapa.orden === 'cercania') {
      return [...list].sort(
        (a, b) => (a.distanciaKm ?? 9999) - (b.distanciaKm ?? 9999)
      );
    }
    if (filtroMapa.orden === 'valoracion') {
      return [...list].sort((a, b) => b.valoracion - a.valoracion);
    }
    return list;
  }, [productos, localesFiltrados, filtroMapa]);

  const solicitarGeolocalizacion = useCallback(() => {
    setMapCoverageOverride(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setUbicacion((prev) => ({
        ...prev,
        permiso: 'unavailable',
        cargando: false,
        statusCobertura: 'permission-denied',
      }));
      showBannerToast('error', 'Tu navegador no permite detectar ubicación.');
      return;
    }

    setUbicacion((prev) => ({
      ...prev,
      cargando: true,
      statusCobertura: 'locating',
    }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: GeoCoordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUbicacion({
          permiso: 'granted',
          zonaLabel: 'Tu ubicación actual',
          ciudad: 'Cerca de ti',
          coordenadas: coords,
          cargando: false,
          sinCobertura: false,
          statusCobertura: 'ready',
        });
        setFiltroMapaState((prev) => ({
          ...prev,
          orden: 'cercania',
          bounds: null,
        }));
        showBannerToast('success', 'Ubicación actualizada en el marketplace.');
      },
      () => {
        setUbicacion((prev) => ({
          ...prev,
          permiso: 'denied',
          cargando: false,
          statusCobertura: 'permission-denied',
        }));
        showBannerToast(
          'info',
          'Permiso de ubicación denegado. Puedes elegir tu zona manualmente.'
        );
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [showBannerToast]);

  const seleccionarZonaManual = useCallback(
    (ciudad: string, coords?: GeoCoordinates, label?: string) => {
      setMapCoverageOverride(null);
      const preset = MANUAL_ZONE_PRESETS.find(
        (z) => z.ciudad.toLowerCase() === ciudad.toLowerCase()
      );
      const nextCoords = coords || preset?.coords || MANUAL_ZONE_PRESETS[0].coords;
      setUbicacion({
        permiso: 'prompt',
        ciudad,
        zonaLabel: label || preset?.label || ciudad,
        coordenadas: nextCoords,
        cargando: false,
        sinCobertura: false,
        statusCobertura: 'ready',
      });
      setFiltroMapaState((prev) => ({
        ...prev,
        bounds: null,
      }));
      showBannerToast('info', `Zona activa: ${label || ciudad}`);
    },
    [showBannerToast]
  );

  const buscarEnEstaArea = useCallback((bounds: MapBounds) => {
    setFiltroMapaState((prev) => ({
      ...prev,
      bounds,
    }));
    showBannerToast('info', 'Resultados actualizados para esta área del mapa.');
  }, [showBannerToast]);

  // Cart grouped by Local
  const carritoPorLocal = useMemo<CarritoPorLocal[]>(() => {
    const groups = new Map<string, CarritoPorLocal>();
    for (const entry of carritoItems) {
      const existing = groups.get(entry.localId);
      const lineTotal = entry.precioUnitarioEur * entry.cantidad;
      if (existing) {
        existing.items.push(entry);
        existing.subtotalEur += lineTotal;
      } else {
        groups.set(entry.localId, {
          localId: entry.localId,
          localSlug: entry.localSlug,
          localNombre: entry.localNombre,
          ciudad: entry.ciudad,
          envioDisponible: entry.envioDisponible,
          recogidaDisponible: entry.recogidaDisponible,
          items: [entry],
          subtotalEur: lineTotal,
        });
      }
    }
    return Array.from(groups.values());
  }, [carritoItems]);

  const totalItemsCarrito = useMemo(
    () => carritoItems.reduce((acc, item) => acc + item.cantidad, 0),
    [carritoItems]
  );

  const totalCarritoEur = useMemo(
    () =>
      carritoItems.reduce(
        (acc, item) => acc + item.precioUnitarioEur * item.cantidad,
        0
      ),
    [carritoItems]
  );

  const agregarAlCarrito = useCallback(
    (producto: Producto, varianteId?: string, cantidad = 1) => {
      const variante =
        producto.variantes.find((v) => v.id === varianteId) ||
        producto.variantes[0];
      const stockDisp = variante ? variante.stock : producto.stock;
      if (stockDisp <= 0) {
        showBannerToast('error', 'Este producto está sin stock en este momento.');
        return;
      }
      const price = variante ? variante.precioEur : producto.precioEur;
      const localObj = locales.find((l) => l.id === producto.localId);

      setCarritoItems((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productoId === producto.id && i.varianteId === (variante?.id || undefined)
        );
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(stockDisp, next[idx].cantidad + cantidad);
          next[idx] = { ...next[idx], cantidad: updatedQty };
          return next;
        }
        return [
          ...prev,
          {
            productoId: producto.id,
            productoSlug: producto.slug,
            titulo: producto.titulo,
            varianteId: variante?.id,
            varianteNombre: variante?.nombre,
            imagenUrl: producto.imagenes[0] || '',
            precioUnitarioEur: price,
            cantidad: Math.min(stockDisp, cantidad),
            stockDisponible: stockDisp,
            bookingTarget: producto.bookingTarget,
            localId: producto.localId,
            localSlug: producto.localSlug,
            localNombre: producto.localNombre,
            ciudad: producto.ciudad,
            envioDisponible: localObj?.envioLocal ?? producto.disponibleEnvio,
            recogidaDisponible: localObj?.recogidaEnLocal ?? producto.disponibleRecogida,
          },
        ];
      });
      showBannerToast('success', `Añadido al carrito (${producto.localNombre}).`);
    },
    [locales, showBannerToast]
  );

  const actualizarCantidadCarrito = useCallback(
    (
      localId: string,
      productoId: string,
      varianteId: string | undefined,
      cantidad: number
    ) => {
      setCarritoItems((prev) => {
        if (cantidad <= 0) {
          return prev.filter(
            (i) =>
              !(
                i.localId === localId &&
                i.productoId === productoId &&
                i.varianteId === varianteId
              )
          );
        }
        return prev.map((i) =>
          i.localId === localId &&
          i.productoId === productoId &&
          i.varianteId === varianteId
            ? { ...i, cantidad: Math.min(i.stockDisponible, cantidad) }
            : i
        );
      });
    },
    []
  );

  const quitarDelCarrito = useCallback(
    (localId: string, productoId: string, varianteId?: string) => {
      setCarritoItems((prev) =>
        prev.filter(
          (i) =>
            !(
              i.localId === localId &&
              i.productoId === productoId &&
              i.varianteId === varianteId
            )
        )
      );
    },
    []
  );

  const vaciarLocalCarrito = useCallback((localId: string) => {
    setCarritoItems((prev) => prev.filter((i) => i.localId !== localId));
  }, []);

  const confirmarCheckoutCarrito = useCallback(
    (payload: {
      localIds: string[];
      modalidadPorLocal: Record<string, ModalidadEntrega>;
      franjaPorLocal: Record<string, string>;
      direccionEntrega: string;
    }): Pedido[] => {
      const selectedGroups = carritoPorLocal.filter((g) =>
        payload.localIds.includes(g.localId)
      );
      const createdOrders: Pedido[] = selectedGroups.map((group, idx) => {
        const orderId = `ord_${Date.now().toString(36)}_${idx}`;
        return {
          id: orderId,
          codigo: `#PRN-${Math.floor(100000 + Math.random() * 899999)}`,
          usuarioId: usuario?.id || 'invitado',
          localId: group.localId,
          localNombre: group.localNombre,
          localSlug: group.localSlug,
          items: group.items,
          totalEur: group.subtotalEur,
          modalidad: payload.modalidadPorLocal[group.localId] || 'recogida',
          franjaHoraria: payload.franjaPorLocal[group.localId] || 'Hoy · 17:00 – 19:00',
          direccionEntrega: payload.direccionEntrega,
          estado: 'confirmado' as unknown as Pedido['estado'],
          creadoEn: new Date().toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
        };
      }).map((o) => ({
        ...o,
        estado: 'preparando' as const,
      }));

      setLocalOrders((prev) => [...createdOrders, ...prev]);
      setCarritoItems((prev) =>
        prev.filter((item) => !payload.localIds.includes(item.localId))
      );
      showBannerToast('success', 'Pedido confirmado correctamente.');
      return createdOrders;
    },
    [carritoPorLocal, usuario?.id, showBannerToast]
  );

  const pedidos = useMemo<Pedido[]>(() => {
    const mappedBookings: Pedido[] = bridge.clientBookings.map((b) => ({
      id: b.id,
      codigo: b.ticketCode || `#PRN-${b.id.slice(0, 6).toUpperCase()}`,
      usuarioId: b.clientId,
      localId: b.providerId,
      localNombre: b.providerName,
      localSlug: b.providerName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      items: [
        {
          productoId: b.targetId,
          productoSlug: b.targetId,
          titulo: b.targetTitle,
          imagenUrl: '',
          precioUnitarioEur: b.unitPriceEur || 75,
          cantidad: b.quantity || 1,
          stockDisponible: 10,
        },
      ],
      totalEur: b.totalPriceEur || b.unitPriceEur || 75,
      modalidad: 'recogida',
      franjaHoraria: b.scheduledFor,
      estado:
        b.status === 'cancelada'
          ? 'cancelado'
          : b.status === 'pendiente'
          ? 'pendiente'
          : 'entregado',
      creadoEn: 'Reserva activa',
    }));

    return [...localOrders, ...mappedBookings];
  }, [localOrders, bridge.clientBookings]);

  const registrarDisputaPedido = useCallback(
    (pedidoId: string, nota: string) => {
      setLocalOrders((prev) =>
        prev.map((o) =>
          o.id === pedidoId ? { ...o, estado: 'disputa', notaDisputa: nota } : o
        )
      );
      showBannerToast('info', 'Solicitud de disputa / devolución registrada.');
    },
    [showBannerToast]
  );

  const effectiveUbicacion = useMemo<UbicacionEstado>(() => {
    const computedCoverage: MapCoverageStatus =
      mapCoverageOverride ??
      (ubicacion.cargando
        ? 'locating'
        : ubicacion.permiso === 'denied' || ubicacion.permiso === 'unavailable'
        ? 'permission-denied'
        : localesFiltrados.length === 0
        ? 'no-coverage'
        : 'ready');

    return {
      ...ubicacion,
      permiso:
        computedCoverage === 'permission-denied' ? 'denied' : ubicacion.permiso,
      sinCobertura: computedCoverage === 'no-coverage',
      statusCobertura: computedCoverage,
    };
  }, [ubicacion, localesFiltrados.length, mapCoverageOverride]);

  const value = useMemo<MarketplaceStateContextValue>(
    () => ({
      usuario,
      locales,
      localesFiltrados,
      productos,
      productosFiltrados,
      ubicacion: effectiveUbicacion,
      filtroMapa,
      setFiltroMapa,
      resetFiltroMapa,
      solicitarGeolocalizacion,
      seleccionarZonaManual,
      buscarEnEstaArea,
      carritoPorLocal,
      totalItemsCarrito,
      totalCarritoEur,
      agregarAlCarrito,
      actualizarCantidadCarrito,
      quitarDelCarrito,
      vaciarLocalCarrito,
      confirmarCheckoutCarrito,
      pedidos,
      registrarDisputaPedido,
      authModalOpen,
      setAuthModalOpen,
      mobileFiltersOpen,
      setMobileFiltersOpen,
      bannerToast,
      showBannerToast,
      clearBannerToast,
      viewStatusOverride,
      setViewStatusOverride,
      mapCoverageOverride,
      setMapCoverageOverride,
      stockAgotadoSimulado,
      setStockAgotadoSimulado,
      devRoleOverride,
      setDevRoleOverride,
      bridge,
      savedIds: bridge.savedIds,
    }),
    [
      usuario,
      locales,
      localesFiltrados,
      productos,
      productosFiltrados,
      effectiveUbicacion,
      filtroMapa,
      setFiltroMapa,
      resetFiltroMapa,
      solicitarGeolocalizacion,
      seleccionarZonaManual,
      buscarEnEstaArea,
      carritoPorLocal,
      totalItemsCarrito,
      totalCarritoEur,
      agregarAlCarrito,
      actualizarCantidadCarrito,
      quitarDelCarrito,
      vaciarLocalCarrito,
      confirmarCheckoutCarrito,
      pedidos,
      registrarDisputaPedido,
      authModalOpen,
      mobileFiltersOpen,
      bannerToast,
      showBannerToast,
      clearBannerToast,
      viewStatusOverride,
      mapCoverageOverride,
      stockAgotadoSimulado,
      devRoleOverride,
      bridge,
    ]
  );

  return (
    <MarketplaceStateContext.Provider value={value}>
      {children}
    </MarketplaceStateContext.Provider>
  );
}

export function useMarketplaceState() {
  const ctx = useContext(MarketplaceStateContext);
  if (!ctx) {
    throw new Error('useMarketplaceState must be used inside MarketplaceStateProvider');
  }
  return ctx;
}
