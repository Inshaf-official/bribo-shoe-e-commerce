import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#2a2a2a] py-12 px-8 bg-[#080808]">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-12">
        <div>
          <div className="font-brand text-lg text-white flex items-center gap-2 mb-3">
            <img src="/fotor-20250910234550.png" alt="" className="w-6 h-6 object-contain rounded-sm" />
            BRIBO.SHOP
          </div>
          <p className="text-xs text-[#555555] font-light leading-[1.7] mb-3.5">
            Premium sneakers delivered across India. Authenticity guaranteed on every pair.
          </p>
          <span className="inline-flex bg-[#161616] border border-[#2a2a2a] rounded-md px-2.5 py-1 text-[10px] tracking-[1.5px] uppercase text-[#555555]">
            PAN-India Delivery
          </span>
        </div>

        <div className="flex flex-col">
          <strong className="block text-[11px] tracking-[2px] uppercase text-[#555555] mb-4">Explore</strong>
          <Link to="/" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">Home</Link>
          <Link to="/products" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">Products</Link>
          <Link to="/about" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">About</Link>
          <Link to="/contact" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">Contact</Link>
        </div>

        <div className="flex flex-col">
          <strong className="block text-[11px] tracking-[2px] uppercase text-[#555555] mb-4">Social</strong>
          <a href="https://www.instagram.com/bribo.shop" target="_blank" rel="noopener noreferrer" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">Instagram</a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">Facebook</a>
          <a href="https://wa.me/918891529943" target="_blank" rel="noopener noreferrer" className="block text-sm text-[#aaaaaa] font-light mb-2.5 transition-colors duration-200 hover:text-white">WhatsApp</a>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto mt-8 pt-6 border-t border-[#2a2a2a] text-[11px] text-[#555555] flex items-center justify-between">
        <span>© 2026 BRIBO.SHOP · All rights reserved</span>
        <span></span>
      </div>
    </footer>
  );
}
