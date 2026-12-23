import { useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Compass,
  Filter,
  GraduationCap,
  LayoutGrid,
  List,
  Mountain,
  Plus,
  Search,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  CLASSIFICATION_TAGS,
  MARKETPLACE_CATEGORIES,
  VINCULO_IMAGES,
  getCreatorForListing,
} from '../data/vinculoCatalog';
import { EventListingCard, getDefaultListingTags } from './EventListingCard';
import type {
  BookingTarget,
  CreatorProfile,
  HomeSection,
  MarketplaceFilterState,
  Offering,
  Retreat,
  UserRole,
} from '../types/vinculo';

interface MarketplaceViewProps {
  mode: 'public' | 'authenticated';
  sectionScope?: Exclude<HomeSection, 'mapa'>;
  offerings: Offering[];
  retreats: Retreat[];
  creators: CreatorProfile[];
  filters: MarketplaceFilterState;
  savedIds: Set<string>;
  userRole?: UserRole;
  onChangeFilters: (next: MarketplaceFilterState) => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
  onRequireAuth: () => void;
  onOpenSellerPublish?: () => void;
  onOpenBuyerOrders?: () => void;
}

interface UnifiedListing {
  id: string;
  kind: 'offering' | 'retreat';
  title: string;
  categoryKey: string;
  categoryLabel: string;
  topic: string;
  tags: string[];
  location: string;
  modality: string;
  schedule: string;
  priceEur: number;
  spotsLeft: number;
  spotsTotal: number;
  sellerName: string;
  creator: CreatorProfile;
  description: string;
  imageUrl: string;
  target: BookingTarget;
}

const CATEGORY_ICONS: Record<string, typeof Compass> = {
  todos: Compass,
  'constelacion-1a1': Sparkles,
  coaching: Users,
  academia: GraduationCap,
  meditacion: Tag,
  'taller-grupal': Calendar,
  retiros: Mountain,
};

export function MarketplaceView({
  mode,
  sectionScope = 'marketplace',
  offerings,
  retreats,
  creators,
  filters,
  savedIds,
  userRole,
  onChangeFilters,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
  onRequireAuth,
  onOpenSellerPublish,
  onOpenBuyerOrders,
}: MarketplaceViewProps) {
  const [sortBy, setSortBy] = useState<'destacados' | 'precio-asc' | 'precio-desc'>(
    'destacados'
  );
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const unifiedListings = useMemo<UnifiedListing[]>(() => {
    const offItems: UnifiedListing[] = offerings.map((o) => {
      const total = o.spotsTotal ?? 8;
      const booked = o.spotsBooked ?? 0;
      const mappedCategory =
        o.category === 'acompanamiento' || o.category === 'supervision'
          ? 'coaching'
          : o.category;
      const target: BookingTarget = { kind: 'offering', item: o };
      return {
        id: o.id,
        kind: 'offering',
        title: o.title,
        categoryKey: mappedCategory,
        categoryLabel: CATEGORY_LABELS[o.category] || 'Convocatoria',
        topic: o.topic || '',
        tags: getDefaultListingTags(target),
        location: o.city || o.modality,
        modality: o.modality,
        schedule: o.nextSlot,
        priceEur: o.priceEur,
        spotsTotal: total,
        spotsLeft: Math.max(0, total - booked),
        sellerName: o.facilitatorName,
        creator: getCreatorForListing(target, creators),
        description: o.description,
        imageUrl: o.imageUrl || VINCULO_IMAGES.sessionTable,
        target,
      };
    });

    const retItems: UnifiedListing[] = retreats.map((r, idx) => {
      const target: BookingTarget = { kind: 'retreat', item: r };
      return {
        id: r.id,
        kind: 'retreat',
        title: r.title,
        categoryKey: 'retiros',
        categoryLabel: 'Retiro abierto',
        topic: r.topic || '',
        tags: getDefaultListingTags(target),
        location: r.location,
        modality: 'Presencial',
        schedule: r.dateRange,
        priceEur: r.priceEur,
        spotsTotal: r.spotsTotal,
        spotsLeft: Math.max(0, r.spotsTotal - r.spotsBooked),
        sellerName: r.organizerName,
        creator: getCreatorForListing(target, creators),
        description: r.description,
        imageUrl:
          r.imageUrl ||
          (idx % 2 === 0 ? VINCULO_IMAGES.retreatValley : VINCULO_IMAGES.sessionTable),
        target,
      };
    });

    return [...offItems, ...retItems];
  }, [offerings, retreats, creators]);

  const scopedListings = useMemo(() => {
    if (sectionScope === 'academias') {
      return unifiedListings.filter((item) => item.categoryKey === 'academia');
    }
    if (sectionScope === 'presenciales') {
      return unifiedListings.filter(
        (item) =>
          item.kind === 'retreat' ||
          item.modality === 'Presencial' ||
          item.modality === 'Híbrido'
      );
    }
    return unifiedListings;
  }, [unifiedListings, sectionScope]);

  const locationOptions = useMemo(() => {
    const cities = new Set<string>(['Todas', 'Online']);
    for (const item of scopedListings) {
      if (item.location) {
        const clean = item.location.split('·')[0].split(',')[0].trim();
        if (clean) cities.add(clean);
      }
    }
    return Array.from(cities);
  }, [scopedListings]);

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const loc = filters.location.trim().toLowerCase();

    const list = scopedListings.filter((item) => {
      if (filters.onlySaved && !savedIds.has(item.id)) return false;

      if (filters.category !== 'todos' && item.categoryKey !== filters.category) {
        const topicMatch = item.topic
          .toLowerCase()
          .includes(filters.category.toLowerCase());
        if (!topicMatch) return false;
      }

      if (loc && loc !== 'todas') {
        const locHaystack = `${item.location} ${item.modality}`.toLowerCase();
        if (!locHaystack.includes(loc)) return false;
      }

      if (filters.pricePreset === 'hasta-85' && item.priceEur > 85) return false;
      if (
        filters.pricePreset === '85-250' &&
        (item.priceEur < 85 || item.priceEur > 250)
      ) {
        return false;
      }
      if (filters.pricePreset === 'mas-250' && item.priceEur <= 250) return false;

      if (filters.when === 'retiros' && item.kind !== 'retreat') return false;
      if (filters.when === 'semana' && item.kind === 'retreat') return false;

      if (q) {
        const haystack =
          `${item.title} ${item.description} ${item.tags.join(' ')} ${item.sellerName} ${item.topic} ${item.categoryLabel} ${item.location} ${item.schedule}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'precio-asc') {
      return [...list].sort((a, b) => a.priceEur - b.priceEur);
    }
    if (sortBy === 'precio-desc') {
      return [...list].sort((a, b) => b.priceEur - a.priceEur);
    }
    return list;
  }, [scopedListings, filters, savedIds, sortBy]);

  const scopeHeading = useMemo(() => {
    if (filters.onlySaved) return 'Convocatorias guardadas';
    if (sectionScope === 'academias') return 'Academias y formación online';
    if (sectionScope === 'presenciales') return 'Eventos presenciales y retiros';
    return (
      MARKETPLACE_CATEGORIES.find((c) => c.id === filters.category)?.label ||
      (filters.category !== 'todos' ? filters.category : 'Todo el Marketplace')
    );
  }, [filters.onlySaved, filters.category, sectionScope]);

  const hasActiveFilters = Boolean(
    filters.query ||
      filters.location ||
      filters.category !== 'todos' ||
      filters.pricePreset !== 'todos' ||
      filters.when !== 'todos' ||
      filters.onlySaved
  );

  const inputStyle = {
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
  };

  const resetFilters = () =>
    onChangeFilters({
      query: '',
      location: '',
      category: 'todos',
      when: 'todos',
      pricePreset: 'todos',
      onlySaved: false,
    });

  const handleTagFilter = (tag: string) => {
    const isSame = filters.query.trim().toLowerCase() === tag.toLowerCase();
    onChangeFilters({
      ...filters,
      query: isSame ? '' : tag,
    });
  };

  const SidebarControls = (
    <div className="space-y-7">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="eyebrow">
            {mode === 'public' ? 'Explorar catálogo' : 'Catálogo conectado'}
          </span>
          {filters.onlySaved && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, onlySaved: false })}
              className="text-xs font-medium underline cursor-pointer bg-transparent border-0"
              style={{ color: 'var(--accent)' }}
            >
              Ver todo
            </button>
          )}
        </div>
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--accent)' }}
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) =>
              onChangeFilters({ ...filters, query: e.target.value })
            }
            placeholder="Buscar evento, etiqueta o guía..."
            style={inputStyle}
            className="w-full rounded-2xl border-0 pl-10 pr-4 py-3 text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Location & Format */}
      <div className="space-y-3">
        <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Ubicación y formato
        </p>
        <div>
          <label htmlFor="mp-location" className="sr-only">
            Ubicación o modalidad
          </label>
          <select
            id="mp-location"
            value={filters.location}
            onChange={(e) =>
              onChangeFilters({ ...filters, location: e.target.value })
            }
            style={inputStyle}
            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
          >
            {locationOptions.map((loc) => (
              <option key={loc} value={loc === 'Todas' ? '' : loc}>
                {loc === 'Todas' ? 'Todas las ubicaciones' : loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mp-when" className="sr-only">
            Formato temporal
          </label>
          <select
            id="mp-when"
            value={filters.when}
            onChange={(e) =>
              onChangeFilters({ ...filters, when: e.target.value })
            }
            style={inputStyle}
            className="w-full rounded-2xl border-0 px-4 py-3 text-sm focus:outline-none cursor-pointer"
          >
            <option value="todos">Sesiones y retiros</option>
            <option value="semana">Solo sesiones, academias y talleres</option>
            <option value="retiros">Solo retiros abiertos</option>
          </select>
        </div>
      </div>

      {/* Categories */}
      {sectionScope !== 'academias' && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold mb-2.5" style={{ color: 'var(--text-secondary)' }}>
            Categorías
          </p>
          {MARKETPLACE_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] || Compass;
            const active = filters.category === cat.id && !filters.onlySaved;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    category: cat.id,
                    onlySaved: false,
                  })
                }
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors cursor-pointer text-left border-0"
                style={{
                  background: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--text-accent-em)' : 'var(--text-body)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Classification Tags Quick Filter */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Etiquetas de clasificación
        </p>
        <div className="flex flex-wrap gap-1.5">
          {CLASSIFICATION_TAGS.slice(0, 8).map((tag) => {
            const active = filters.query.trim().toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagFilter(tag)}
                className="rounded-xl border-0 px-3 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                  color: active ? 'var(--btn-primary-fg)' : 'var(--text-body)',
                }}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price presets */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          Rango de tarifa
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'hasta-85', label: 'Hasta 85 €' },
              { id: '85-250', label: '85 – 250 €' },
              { id: 'mas-250', label: 'Más de 250 €' },
            ] as const
          ).map((preset) => {
            const active = filters.pricePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChangeFilters({ ...filters, pricePreset: preset.id })
                }
                className="rounded-2xl border-0 px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? 'var(--btn-primary-bg)' : 'var(--bg-input)',
                  color: active ? 'var(--btn-primary-fg)' : 'var(--text-body)',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Action Box */}
      <div className="pt-1 space-y-2.5">
        {mode === 'public' ? (
          <div
            className="rounded-2xl p-5 space-y-3.5"
            style={{ background: 'var(--bg-surface-alt)' }}
          >
            <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Guarda tus favoritos, reserva entradas al instante o publica tu propio evento.
            </p>
            <button
              type="button"
              onClick={onRequireAuth}
              className="btn-pu btn-pu-primary btn-pu-sm w-full"
            >
              Entrar a prana
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() =>
                onChangeFilters({ ...filters, onlySaved: !filters.onlySaved })
              }
              className="btn-pu btn-pu-ghost btn-pu-sm w-full justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5" />
                Guardados
              </span>
              <span className="font-code text-xs tabular-nums">{savedIds.size}</span>
            </button>

            {onOpenSellerPublish && (
              <button
                type="button"
                onClick={onOpenSellerPublish}
                className="btn-pu btn-pu-primary btn-pu-sm w-full"
              >
                <Plus className="w-3.5 h-3.5" />
                Publicar evento
              </button>
            )}

            {userRole === 'comprador' && onOpenBuyerOrders && (
              <button
                type="button"
                onClick={onOpenBuyerOrders}
                className="btn-pu btn-pu-ghost btn-pu-sm w-full"
              >
                Mis entradas y agenda
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[284px_1fr] gap-8 lg:gap-12 items-start">
      {/* Desktop Sticky Strokeless Filter Panel */}
      <aside className="hidden lg:block sticky top-[96px] vinculo-panel-surface rounded-3xl p-7">
        {SidebarControls}
      </aside>

      {/* Mobile Filter Toggle */}
      <div className="lg:hidden flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="btn-pu btn-pu-ghost btn-pu-sm"
        >
          <Filter className="w-3.5 h-3.5" />
          <span>{mobileFiltersOpen ? 'Ocultar filtros' : 'Filtros y etiquetas'}</span>
        </button>

        {mode === 'authenticated' && (
          <button
            type="button"
            onClick={() =>
              onChangeFilters({ ...filters, onlySaved: !filters.onlySaved })
            }
            className="btn-pu btn-pu-ghost btn-pu-sm"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Guardados ({savedIds.size})</span>
          </button>
        )}
      </div>

      {mobileFiltersOpen && (
        <div className="lg:hidden vinculo-panel-surface rounded-3xl p-7 relative">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            aria-label="Cerrar filtros"
            className="header-icon-btn absolute top-4 right-4"
          >
            <X className="w-4 h-4" />
          </button>
          {SidebarControls}
        </div>
      )}

      {/* Right Main Catalog */}
      <div className="min-w-0 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <h2
              className="title-shadow font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-none"
              style={{ color: 'var(--text-primary)' }}
            >
              {scopeHeading}
            </h2>
            <p
              className="mt-2.5 text-xs tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {filteredListings.length}{' '}
              {filteredListings.length === 1
                ? 'convocatoria disponible'
                : 'convocatorias disponibles'}
              {filters.location ? ` · ${filters.location}` : ''}
              {filters.query ? ` · "${filters.query}"` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium underline underline-offset-4 bg-transparent border-0 cursor-pointer mr-1"
                style={{ color: 'var(--accent)' }}
              >
                Limpiar filtros
              </button>
            )}

            <select
              aria-label="Ordenar resultados"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              style={inputStyle}
              className="rounded-2xl border-0 px-4 py-3 text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="destacados">Destacados</option>
              <option value="precio-asc">Tarifa: menor a mayor</option>
              <option value="precio-desc">Tarifa: mayor a menor</option>
            </select>

            <div
              role="group"
              aria-label="Vista del catálogo"
              className="inline-flex items-center p-1.5 rounded-2xl"
              style={{ background: 'var(--bg-input)' }}
            >
              <button
                type="button"
                onClick={() => setLayoutMode('grid')}
                aria-label="Vista en cuadrícula"
                className="p-2 rounded-xl cursor-pointer transition-colors"
                style={{
                  background: layoutMode === 'grid' ? 'var(--btn-primary-bg)' : 'transparent',
                  color: layoutMode === 'grid' ? 'var(--btn-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                aria-label="Vista en lista"
                className="p-2 rounded-xl cursor-pointer transition-colors"
                style={{
                  background: layoutMode === 'list' ? 'var(--btn-primary-bg)' : 'transparent',
                  color: layoutMode === 'list' ? 'var(--btn-primary-fg)' : 'var(--text-secondary)',
                }}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="vinculo-panel-surface rounded-3xl p-14 text-center space-y-5">
            <p
              className="font-display text-2xl font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              No encontramos convocatorias con ese filtro
            </p>
            <p className="text-sm" style={{ color: 'var(--text-body)' }}>
              Prueba otra ubicación, etiqueta o limpia la búsqueda actual.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-pu btn-pu-primary btn-pu-sm mt-2"
            >
              Mostrar todo el catálogo
            </button>
          </div>
        ) : layoutMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-7">
            {filteredListings.map((item) => (
              <EventListingCard
                key={`${item.kind}-${item.id}`}
                target={item.target}
                creators={creators}
                layout="grid"
                isSaved={savedIds.has(item.id)}
                onOpenListing={onOpenListing}
                onOpenCreator={onOpenCreator}
                onToggleSave={onToggleSave}
                onTagClick={handleTagFilter}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((item) => (
              <EventListingCard
                key={`list-${item.kind}-${item.id}`}
                target={item.target}
                creators={creators}
                layout="list"
                isSaved={savedIds.has(item.id)}
                onOpenListing={onOpenListing}
                onOpenCreator={onOpenCreator}
                onToggleSave={onToggleSave}
                onTagClick={handleTagFilter}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
