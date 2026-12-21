import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CartDrawer } from '@/components/overlays/CartDrawer';
import { QuickViewModal } from '@/components/overlays/QuickViewModal';
import { SearchModal } from '@/components/overlays/SearchModal';
import { ToastNotification } from '@/components/overlays/ToastNotification';
import { StoreProvider } from '@/context/StoreContext';
import { getStoreSettings } from '@/lib/server/settings';

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();
  return (
    <StoreProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <QuickViewModal />
      <SearchModal />
      <ToastNotification />
    </StoreProvider>
  );
}
