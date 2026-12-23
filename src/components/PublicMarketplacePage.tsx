import { MarketplaceView } from './MarketplaceView';
import { SiteHeader } from './SiteHeader';
import type {
  BookingTarget,
  CreatorProfile,
  HomeSection,
  MarketplaceFilterState,
  Offering,
  Retreat,
  ThemeMode,
  UserProfile,
} from '../types/vinculo';

interface PublicMarketplacePageProps {
  offerings: Offering[];
  retreats: Retreat[];
  creators: CreatorProfile[];
  filters: MarketplaceFilterState;
  savedIds: Set<string>;
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeFilters: (next: MarketplaceFilterState) => void;
  onOpenListing: (target: BookingTarget) => void;
  onOpenCreator: (creator: CreatorProfile) => void;
  onToggleSave: (target: BookingTarget) => void;
  onSelectSection: (section: HomeSection) => void;
  onGoToAuth: () => void;
  onGoToDashboard: () => void;
  onQuickPublish?: () => void;
}

export function PublicMarketplacePage({
  offerings,
  retreats,
  creators,
  filters,
  savedIds,
  isAuthenticated,
  userProfile,
  theme,
  onToggleTheme,
  onChangeFilters,
  onOpenListing,
  onOpenCreator,
  onToggleSave,
  onSelectSection,
  onGoToAuth,
  onGoToDashboard,
  onQuickPublish,
}: PublicMarketplacePageProps) {
  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <SiteHeader
        activeSection="marketplace"
        isAuthenticated={isAuthenticated}
        userProfile={userProfile}
        theme={theme}
        onSelectSection={onSelectSection}
        onToggleTheme={onToggleTheme}
        onPrimaryAction={isAuthenticated ? onGoToDashboard : onGoToAuth}
        onQuickPublish={onQuickPublish}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-14">
        <MarketplaceView
          mode="public"
          sectionScope="marketplace"
          offerings={offerings}
          retreats={retreats}
          creators={creators}
          filters={filters}
          savedIds={savedIds}
          onChangeFilters={onChangeFilters}
          onOpenListing={onOpenListing}
          onOpenCreator={onOpenCreator}
          onToggleSave={onToggleSave}
          onRequireAuth={onGoToAuth}
        />
      </main>
    </div>
  );
}
