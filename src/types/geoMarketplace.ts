import type { BookingTarget, GeoCoordinates } from './vinculo';

export type RolUsuario = 'comprador' | 'vendedor' | 'admin';

export interface DireccionUsuario {
  id: string;
  etiqueta: string;
  calle: string;
  ciudad: string;
  codigoPostal: string;
  coordenadas?: GeoCoordinates;
  predeterminada: boolean;
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: RolUsuario;
  verificado: boolean;
  ciudad: string;
  avatarUrl?: string;
  direcciones: DireccionUsuario[];
  notificacionesActivas: boolean;
}

export interface HorarioLocal {
  dias: string;
  horario: string;
}

export interface ResenaLocal {
  id: string;
  autor: string;
  puntuacion: number;
  comentario: string;
  fecha: string;
}

export interface Local {
  id: string;
  slug: string;
  nombre: string;
  categoriaPrincipal: string;
  descripcion: string;
  direccion: string;
  ciudad: string;
  coordenadas: GeoCoordinates;
  radioCoberturaKm: number;
  distanciaKm: number | null;
  abiertoAhora: boolean;
  horarios: HorarioLocal[];
  imagenPortada: string;
  avatarUrl?: string;
  valoracion: number;
  totalResenas: number;
  etiquetas: string[];
  envioLocal: boolean;
  recogidaEnLocal: boolean;
  verificado: boolean;
  resenas: ResenaLocal[];
}

export interface VarianteProducto {
  id: string;
  nombre: string;
  precioEur: number;
  stock: number;
}

export interface Producto {
  id: string;
  slug: string;
  localId: string;
  localSlug: string;
  localNombre: string;
  titulo: string;
  categoria: string;
  categoriaLabel: string;
  modalidad: 'Presencial' | 'Online' | 'Híbrido';
  ciudad: string;
  coordenadas?: GeoCoordinates;
  distanciaKm: number | null;
  descripcion: string;
  precioEur: number;
  precioOriginalEur?: number;
  imagenes: string[];
  variantes: VarianteProducto[];
  stock: number;
  disponibleEnvio: boolean;
  disponibleRecogida: boolean;
  etiquetas: string[];
  horarioResumen: string;
  estado: 'activo' | 'borrador' | 'sin-stock';
  valoracion: number;
  bookingTarget?: BookingTarget;
}

export interface CarritoItem {
  productoId: string;
  productoSlug: string;
  titulo: string;
  varianteId?: string;
  varianteNombre?: string;
  imagenUrl: string;
  precioUnitarioEur: number;
  cantidad: number;
  stockDisponible: number;
  bookingTarget?: BookingTarget;
}

export interface CarritoPorLocal {
  localId: string;
  localSlug: string;
  localNombre: string;
  ciudad: string;
  envioDisponible: boolean;
  recogidaDisponible: boolean;
  items: CarritoItem[];
  subtotalEur: number;
}

export type ModalidadEntrega = 'envio-local' | 'recogida';

export type EstadoPedido =
  | 'pendiente'
  | 'preparando'
  | 'en-camino'
  | 'listo-recogida'
  | 'entregado'
  | 'disputa'
  | 'cancelado';

export interface Pedido {
  id: string;
  codigo: string;
  usuarioId: string;
  localId: string;
  localNombre: string;
  localSlug: string;
  items: CarritoItem[];
  totalEur: number;
  modalidad: ModalidadEntrega;
  franjaHoraria: string;
  direccionEntrega?: string;
  estado: EstadoPedido;
  creadoEn: string;
  notaDisputa?: string;
}

export type OrdenMarketplace =
  | 'cercania'
  | 'relevancia'
  | 'precio-asc'
  | 'precio-desc'
  | 'valoracion';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface FiltroMapa {
  busqueda: string;
  categoria: string;
  radioKm: number;
  soloAbiertosAhora: boolean;
  soloConEnvio: boolean;
  soloConRecogida: boolean;
  precioMaxEur: number | null;
  orden: OrdenMarketplace;
  bounds?: MapBounds | null;
}

export type ViewStatus = 'idle' | 'loading' | 'empty' | 'error' | 'ready';

export type MapCoverageStatus =
  | 'ready'
  | 'locating'
  | 'permission-denied'
  | 'no-coverage';

export interface UbicacionEstado {
  permiso: 'prompt' | 'granted' | 'denied' | 'unavailable';
  zonaLabel: string;
  ciudad: string;
  coordenadas: GeoCoordinates | null;
  cargando: boolean;
  sinCobertura: boolean;
  statusCobertura: MapCoverageStatus;
}
