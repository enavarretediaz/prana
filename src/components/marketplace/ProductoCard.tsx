import { ArrowUpRight, MapPin, ShoppingCart, Store } from 'lucide-react';
import { useAppRouter } from '../../router/AppRouter';
import { useMarketplaceState } from '../../state/MarketplaceStateContext';
import type { Producto } from '../../types/geoMarketplace';

export function ProductoCard({ producto }: { producto: Producto }) {
  const { navigate } = useAppRouter();
  const { agregarAlCarrito } = useMarketplaceState();
  const sinStock = producto.stock <= 0 || producto.estado === 'sin-stock';

  return (
    <article className="vinculo-card rounded-3xl p-5 flex flex-col justify-between gap-4 group">
      <div className="space-y-3.5">
        <div
          role="button"
          tabIndex={0}
          onClick={() => navigate(`/producto/${producto.slug}`)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate(`/producto/${producto.slug}`);
            }
          }}
          className="aspect-[16/10] w-full rounded-2xl overflow-hidden cursor-pointer bg-black/25 relative"
        >
          {producto.imagenes[0] && (
            <img
              src={producto.imagenes[0]}
              alt={producto.titulo}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          )}
        </div>

        <div className="px-1 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className="font-semibold truncate inline-flex items-center gap-1"
              style={{ color: 'var(--text-accent-em)' }}
            >
              <span>{producto.categoriaLabel}</span>
              {producto.distanciaKm !== null && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  · <MapPin className="w-3 h-3" />
                  {Math.round(producto.distanciaKm)} km
                </span>
              )}
            </span>
            <span
              className="tabular-nums shrink-0"
              style={{
                color: sinStock ? 'var(--error-text)' : 'var(--text-secondary)',
              }}
            >
              {sinStock ? 'Sin stock' : `${producto.stock} disp.`}
            </span>
          </div>

          <h3
            onClick={() => navigate(`/producto/${producto.slug}`)}
            className="font-display text-lg font-bold leading-snug line-clamp-2 cursor-pointer group-hover:underline underline-offset-4"
            style={{ color: 'var(--text-primary)' }}
          >
            {producto.titulo}
          </h3>

          <p
            className="text-xs leading-relaxed line-clamp-3"
            style={{ color: 'var(--text-body)' }}
          >
            {producto.descripcion}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {producto.etiquetas.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-xl text-[11px] font-semibold"
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--text-accent-em)',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-1 pt-1 space-y-3">
        <button
          type="button"
          onClick={() => navigate(`/local/${producto.localSlug}`)}
          className="inline-flex items-center gap-1.5 text-xs bg-transparent border-0 p-0 cursor-pointer hover:underline truncate max-w-full"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Store className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span className="truncate">
            {producto.localNombre} · {producto.ciudad}
          </span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <span
            className="font-display text-2xl font-bold tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            {producto.precioEur} €
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={sinStock}
              onClick={() => agregarAlCarrito(producto)}
              className="btn-pu btn-pu-ghost btn-pu-sm !px-3 !py-2 !text-xs disabled:opacity-45"
              title="Añadir al carrito"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => navigate(`/producto/${producto.slug}`)}
              className="btn-pu btn-pu-primary btn-pu-sm !px-3.5 !py-2 !text-xs"
            >
              <span>Ver</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
