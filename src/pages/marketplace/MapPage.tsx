import { InteractiveMapPanel } from '../../components/map/InteractiveMapPanel';

export function MapPage() {
  return (
    <section
      aria-label="Mapa completo de locales cercanos"
      className="w-full h-[calc(100vh-72px)] min-h-[560px] px-3 sm:px-5 py-3"
    >
      <InteractiveMapPanel heightClass="h-full" />
    </section>
  );
}
