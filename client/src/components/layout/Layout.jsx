import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// Khung chung cho mọi trang: Navbar ở trên, nội dung trang ở giữa (Outlet), Footer ở dưới
export default function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
