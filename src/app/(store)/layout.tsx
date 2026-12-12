import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CartDrawer } from '@/components/overlays/CartDrawer';
import { QuickViewModal } from '@/components/overlays/QuickViewModal';
import { SearchModal } from '@/components/overlays/SearchModal';
import { ToastNotification } from '@/components/overlays/ToastNotification';
import { StoreProvider } from '@/context/StoreContext';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <SearchModal />
      <ToastNotification />
    </StoreProvider>
  );
}
