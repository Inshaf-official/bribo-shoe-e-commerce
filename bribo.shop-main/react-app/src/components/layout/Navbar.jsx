import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { motion } from 'framer-motion';
import { MessageCircle, ShoppingBag, Package } from 'lucide-react';
import OrdersDrawer from './OrdersDrawer';

export default function Navbar() {
  const { cart, setIsDrawerOpen } = useCart();
  const location = useLocation();
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const links = [
    { path: '/', label: 'Home' },
    { path: '/products', label: 'Products' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <nav className="border-b border-[#2a2a2a] bg-black/88 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1280px] mx-auto px-8 h-[62px] flex items-center justify-between gap-6">
          <Link to="/" className="font-brand text-xl text-white flex items-center gap-2.5 flex-shrink-0">
            <img src="/fotor-20250910234550.png" alt="Bribo logo" className="w-7 h-7 object-contain rounded" />
            BRIBO.SHOP
          </Link>
          <div className="flex items-center gap-7">
            <div className="hidden md:flex items-center gap-7">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[11px] tracking-[1.8px] uppercase relative transition-colors duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
                    location.pathname === link.path ? 'text-white' : 'text-[#aaaaaa] hover:text-white'
                  } group`}
                >
                  {link.label}
                  <span className={`absolute -bottom-1 left-0 h-px bg-white transition-all duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
                    location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'
                  }`} />
                </Link>
              ))}
            </div>

            {/* Orders Button */}
            <button
              onClick={() => setIsOrdersOpen(true)}
              className="hidden sm:flex bg-transparent border border-[#3a3a3a] text-[#aaaaaa] px-3.5 py-2 rounded-md text-xs items-center gap-1.5 transition-all duration-200 hover:border-[#555] hover:text-white cursor-pointer border-solid"
            >
              <Package size={15} />
              Orders
            </button>

            <a
              href="https://wa.me/918891529943"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex bg-transparent border border-[#3a3a3a] text-[#aaaaaa] px-3.5 py-2 rounded-md text-xs items-center gap-1.5 transition-all duration-200 hover:border-[#555] hover:text-white"
            >
              <MessageCircle size={15} />
              WhatsApp
            </a>
            
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="bg-white text-black border-none px-4 py-2 rounded-md text-xs font-medium tracking-[0.4px] flex items-center gap-2 transition-opacity duration-200 hover:opacity-85"
            >
              Cart
              <span className="bg-black text-white w-4 h-4 rounded-full text-[10px] flex items-center justify-center">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </nav>

      <OrdersDrawer isOpen={isOrdersOpen} onClose={() => setIsOrdersOpen(false)} />
    </>
  );
}
