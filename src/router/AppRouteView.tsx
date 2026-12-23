import { PersistentShell } from '../components/shell/PersistentShell';
import { StateEmpty } from '../components/states/ScreenStates';
import {
  AccountPage,
  LoginPage,
  RecoverPasswordPage,
  RegisterPage,
  VerificationPage,
} from '../pages/auth/AuthAndAccountPages';
import {
  CartPage,
  CheckoutPage,
  OrderConfirmationPage,
  OrdersHistoryPage,
} from '../pages/checkout/CartAndCheckoutPages';
import { HomeMarketplacePage } from '../pages/marketplace/HomeMarketplacePage';
import { LocalDetailPage } from '../pages/marketplace/LocalDetailPage';
import { MapPage } from '../pages/marketplace/MapPage';
import { ProductDetailPage } from '../pages/marketplace/ProductDetailPage';
import { SearchCatalogPage } from '../pages/marketplace/SearchCatalogPage';
import {
  SellerAgendaPage,
  SellerFinancesPage,
  SellerOnboardingPage,
  SellerOrdersPage,
  SellerProductFormPage,
  SellerProductsPage,
} from '../pages/seller/SellerPages';
import {
  AdminPanelPage,
  HelpPage,
  LegalDocPage,
  MessagesPage,
} from '../pages/support/SupportAndAdminPages';
import { useAppRouter } from './AppRouter';

export function AppRouteView() {
  const { route, navigate } = useAppRouter();

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomeMarketplacePage />;
      case 'buscar':
        return <SearchCatalogPage />;
      case 'categoria':
        return <SearchCatalogPage categoriaParam={route.params.categoria} />;
      case 'local':
        return <LocalDetailPage slug={route.params.slug} />;
      case 'producto':
        return <ProductDetailPage slug={route.params.slug} />;
      case 'mapa':
        return <MapPage />;
      case 'carrito':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'pedido-confirmacion':
        return <OrderConfirmationPage orderId={route.params.id} />;
      case 'pedidos':
        return <OrdersHistoryPage />;
      case 'login':
        return <LoginPage />;
      case 'registro':
        return <RegisterPage />;
      case 'recuperar':
        return <RecoverPasswordPage />;
      case 'verificacion':
        return <VerificationPage />;
      case 'cuenta':
        return <AccountPage />;
      case 'vender-onboarding':
        return <SellerOnboardingPage />;
      case 'vender-productos':
        return <SellerProductsPage />;
      case 'vender-productos-nuevo':
        return <SellerProductFormPage />;
      case 'vender-productos-editar':
        return <SellerProductFormPage editId={route.params.id} />;
      case 'vender-pedidos':
        return <SellerOrdersPage />;
      case 'vender-agenda':
        return <SellerAgendaPage />;
      case 'vender-finanzas':
        return <SellerFinancesPage />;
      case 'mensajes':
        return <MessagesPage />;
      case 'ayuda':
        return <HelpPage />;
      case 'legal':
        return <LegalDocPage doc={route.params.doc} />;
      case 'admin':
        return <AdminPanelPage />;
      default:
        return (
          <div className="max-w-xl mx-auto px-4 py-14">
            <StateEmpty
              titulo={`Ruta no encontrada (${route.pathname})`}
              descripcion="La pantalla solicitada no existe. Vuelve al marketplace principal."
              ctaLabel="Ir al Marketplace"
              onAction={() => navigate('/')}
            />
          </div>
        );
    }
  };

  return <PersistentShell>{renderPage()}</PersistentShell>;
}
