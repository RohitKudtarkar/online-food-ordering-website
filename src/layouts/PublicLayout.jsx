import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import CartDrawer from '../components/common/CartDrawer';

export default function PublicLayout({ searchQuery, onSearchChange }) {
  return (
    <div className="min-h-screen w-full flex flex-col overflow-x-clip">
      <Navbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
