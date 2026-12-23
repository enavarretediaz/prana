import { ArrowUpRight, Bookmark, Calendar, MapPin } from 'lucide-react';
import {
  CATEGORY_LABELS,
  VINCULO_IMAGES,
  getCreatorForListing,
} from '../data/vinculoCatalog';
import type { BookingTarget, CreatorProfile } from '../types/vinculo';

interface EventListingCardProps {
  target: BookingTarget;
  creators: CreatorProfile[];
  layout?: 'grid' | 'list';
  isSaved?: boolean;
  distanceKm?: number | null;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator?: (creator: CreatorProfile) => void;
  onToggleSave?: (target: BookingTarget) => void;
  onTagClick?: (tag: string) => void;
}

export function getDefaultListingTags(target: BookingTarget): string[] {
  const existing = target.item.tags;
  if (existing && existing.length > 0) return existing.slice(0, 3);
  if (target.kind === 'retreat') {
    return [
      'Retiro presencial',
      'Terapia holística',
      target.item.topic || 'Silencio',
    ].slice(0, 3);
  }
  const o = target.item;
  if (o.category === 'academia') {
    return ['Academia online', 'Certificación', o.topic || 'Formación'].slice(0, 3);
  }
  if (o.category === 'coaching' || o.category === 'acompanamiento') {
    return ['Coach 1:1', 'Coaching sistémico', o.modality].slice(0, 3);
  }
  if (o.category === 'constelacion-1a1') {
    return ['Constelación 1:1', 'Terapia holística', o.modality].slice(0, 3);
  }
  if (o.category === 'meditacion') {
    return ['Meditación guiada', 'Terapia holística', o.modality].slice(0, 3);
  }
  return ['Taller grupal', 'Terapia holística', o.modality].slice(0, 3);
}

export function EventListingCard({
  target,
  creators,
  layout = 'grid',
  isSaved = false,
  distanceKm = null,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
  onTagClick,
}: EventListingCardProps) {
  const isOffering = target.kind === 'offering';
  const item = target.item;
  const creator = getCreatorForListing(target, creators);
  const sellerName =
    target.kind === 'offering'
      ? target.item.facilitatorName
      : target.item.organizerName;
  const categoryLabel =
    target.kind === 'offering'
      ? CATEGORY_LABELS[target.item.category] || 'Convocatoria'
      : 'Retiro abierto';
  const location =
    target.kind === 'offering'
      ? `${target.item.modality} · ${target.item.city}`
      : target.item.location;
  const schedule =
    target.kind === 'offering' ? target.item.nextSlot : target.item.dateRange;
  const total = item.spotsTotal ?? 8;
  const booked = item.spotsBooked ?? 0;
  const spotsLeft = Math.max(0, total - booked);
  const imageUrl =
    item.imageUrl ||
    (isOffering ? VINCULO_IMAGES.sessionTable : VINCULO_IMAGES.retreatValley);
  const tags = getDefaultListingTags(target);

  if (layout === 'list') {
    return (
      <article className="vinculo-card rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group">
        <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0 flex-1">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenListing(target)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenListing(target);
              }
            }}
            className="w-full sm:w-44 aspect-[16/10] rounded-2xl overflow-hidden shrink-0 cursor-pointer bg-black/25 relative"
          >
            <img
              src={imageUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className="text-xs font-semibold truncate"
                style={{ color: 'var(--text-accent-em)' }}
              >
                {categoryLabel} · {location}
                {distanceKm !== null ? ` · a ${Math.round(distanceKm)} km` : ''}
              </p>
              <span
                className="text-xs tabular-nums shrink-0"
                style={{
                  color:
                    spotsLeft > 0 ? 'var(--text-secondary)' : 'var(--error-text)',
                }}
              >
                {spotsLeft > 0 ? `${spotsLeft} pl.` : 'Lleno'}
              </span>
            </div>

            <h3
              onClick={() => onOpenListing(target)}
              className="font-display text-xl sm:text-2xl font-bold leading-[1.2] line-clamp-2 cursor-pointer group-hover:underline underline-offset-4"
              style={{ color: 'var(--text-primary)' }}
            >
              {item.title}
            </h3>

            <p
              className="text-xs leading-relaxed line-clamp-3"
              style={{ color: 'var(--text-body)' }}
            >
              {item.description}
            </p>

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onTagClick) {
                        onTagClick(tag);
                      } else {
                        onOpenListing(target);
                      }
                    }}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border-0 cursor-pointer transition-opacity hover:opacity-85"
                    style={{
                      background: 'var(--accent-soft)',
                      color: 'var(--text-accent-em)',
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                {schedule}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>·</span>
              {onOpenCreator ? (
                <button
                  type="button"
                  onClick={() => onOpenCreator(creator)}
                  className="inline-flex items-center gap-2 bg-transparent border-0 p-0 cursor-pointer hover:underline"
                  style={{ color: 'var(--text-body)' }}
                >
                  <img
                    src={creator.photoUrl}
                    alt={sellerName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>{sellerName}</span>
                </button>
              ) : (
                <span style={{ color: 'var(--text-body)' }}>{sellerName}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3.5 shrink-0">
          <span
            className="font-display text-2xl font-semibold tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            {item.priceEur} €
          </span>

          {onToggleSave && (
            <button
              type="button"
              aria-label={isSaved ? 'Quitar de guardados' : 'Guardar anuncio'}
              onClick={() => onToggleSave(target)}
              className="header-icon-btn"
              style={{
                color: isSaved ? 'var(--accent)' : 'var(--text-secondary)',
                background: isSaved ? 'var(--accent-soft)' : 'var(--btn-ghost-bg)',
              }}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenListing(target)}
            className="btn-pu btn-pu-primary btn-pu-sm"
          >
            <span>Ver ficha</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="vinculo-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5 group">
      <div className="space-y-4">
        {/* Inset 16:10 Image */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onOpenListing(target)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenListing(target);
            }
          }}
          className="aspect-[16/10] w-full rounded-2xl overflow-hidden cursor-pointer bg-black/25 relative"
        >
          <img
            src={imageUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />

          {onToggleSave && (
            <button
              type="button"
              aria-label={isSaved ? 'Quitar de guardados' : 'Guardar anuncio'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(target);
              }}
              className="absolute top-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md border-0 cursor-pointer transition-colors"
              style={{
                background: isSaved
                  ? 'var(--btn-primary-bg)'
                  : 'rgba(10, 8, 18, 0.72)',
                color: '#ffffff',
              }}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="px-1.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <p
              className="text-xs font-semibold truncate inline-flex items-center gap-1"
              style={{ color: 'var(--text-accent-em)' }}
            >
              <span>
                {categoryLabel} · {location}
              </span>
              {distanceKm !== null && (
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <MapPin className="w-3 h-3 inline" />
                  {Math.round(distanceKm)} km
                </span>
              )}
            </p>
            <span
              className="text-xs tabular-nums shrink-0"
              style={{
                color:
                  spotsLeft > 0 ? 'var(--text-secondary)' : 'var(--error-text)',
              }}
            >
              {spotsLeft > 0 ? `${spotsLeft} pl.` : 'Lleno'}
            </span>
          </div>

          <h3
            onClick={() => onOpenListing(target)}
            className="font-display text-xl font-bold leading-[1.22] tracking-tight line-clamp-2 cursor-pointer group-hover:underline underline-offset-4"
            style={{ color: 'var(--text-primary)' }}
          >
            {item.title}
          </h3>

          {/* Max 3 lines concise description */}
          <p
            onClick={() => onOpenListing(target)}
            className="text-xs leading-relaxed line-clamp-3 cursor-pointer"
            style={{ color: 'var(--text-body)' }}
          >
            {item.description}
          </p>

          {/* Classification & Positioning Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onTagClick) {
                      onTagClick(tag);
                    } else {
                      onOpenListing(target);
                    }
                  }}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-semibold border-0 cursor-pointer transition-opacity hover:opacity-85"
                  style={{
                    background: 'var(--accent-soft)',
                    color: 'var(--text-accent-em)',
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          <p
            className="text-xs flex items-center gap-1.5 truncate pt-0.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span>{schedule}</span>
          </p>
        </div>
      </div>

      {/* Footer: Creator + Price + Action Arrow */}
      <div className="px-1.5 pb-0.5 pt-1 flex items-center justify-between gap-3">
        {onOpenCreator ? (
          <button
            type="button"
            onClick={() => onOpenCreator(creator)}
            className="flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer min-w-0 group/seller"
          >
            <img
              src={creator.photoUrl}
              alt={sellerName}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <span
              className="text-xs font-medium truncate group-hover/seller:underline"
              style={{ color: 'var(--text-body)' }}
            >
              {sellerName}
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={creator.photoUrl}
              alt={sellerName}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <span className="text-xs font-medium truncate" style={{ color: 'var(--text-body)' }}>
              {sellerName}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpenListing(target)}
          className="inline-flex items-center gap-2.5 bg-transparent border-0 p-0 cursor-pointer shrink-0 tabular-nums"
        >
          <span
            className="font-display text-2xl font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {item.priceEur} €
          </span>
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </button>
      </div>
    </article>
  );
}
