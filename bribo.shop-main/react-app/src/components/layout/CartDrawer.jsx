import { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/format';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import CheckoutModal from '../checkout/CheckoutModal';

export default function CartDrawer() {
  const { cart, removeFromCart, clearCart, isDrawerOpen, setIsDrawerOpen } = useCart();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setIsCheckoutOpen(true);
  };

  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isDrawerOpen]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 z-[200]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[380px] bg-[#0f0f0f] border-l border-[#2a2a2a] z-[201] flex flex-col"
          >
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
              <span className="font-heading text-[22px] tracking-[2.5px] text-white">YOUR BAG</span>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="bg-[#161616] border border-[#2a2a2a] text-[#aaaaaa] w-8 h-8 rounded-md flex items-center justify-center transition-all hover:text-white hover:border-[#3a3a3a]"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="text-center text-[#555] text-sm py-12 font-light">
                  Your bag is empty.
                </div>
              ) : (
                cart.map((item, i) => (
                  <div key={`${item.id}-${item.size}-${i}`} className="bg-[#161616] border border-[#2a2a2a] rounded-xl p-3.5 flex gap-3 mb-2.5">
                    <div className="w-14 h-14 bg-black rounded-md flex items-center justify-center overflow-hidden flex-shrink-0">
                      <img src={item.image?.startsWith('http') || item.image?.startsWith('data:') ? item.image : `/${item.image}`} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <strong className="block text-sm font-medium text-white">{item.name}</strong>
                      <small className="text-xs text-[#aaaaaa]">Size: {item.size} • Qty: {item.qty}</small>
                      <div className="text-sm text-white mt-1 font-price">{formatINR(item.price * item.qty)}</div>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id, item.size)}
                      className="bg-transparent border-none text-[#555] hover:text-white transition-colors flex items-start p-0"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-5 border-t border-[#2a2a2a]">
              <div className="flex justify-between items-baseline mb-3.5">
                <span className="text-[10px] tracking-[2px] uppercase text-[#555]">Total</span>
                <strong className="font-price text-3xl tracking-[1px] text-white">{formatINR(totalAmount)}</strong>
              </div>
              <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-white text-black border-none rounded-lg h-12 font-body text-sm font-medium flex items-center justify-center gap-2 mb-2 transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingBag size={18} />
                Proceed to Checkout
              </button>
              <button 
                onClick={clearCart}
                disabled={cart.length === 0}
                className="w-full bg-transparent text-[#555] border border-[#2a2a2a] rounded-lg h-10 font-body text-xs transition-all hover:text-white hover:border-[#3a3a3a] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Clear Cart
              </button>
            </div>
            
            <CheckoutModal 
              isOpen={isCheckoutOpen}
              onClose={() => setIsCheckoutOpen(false)}
              items={cart}
              totalAmount={totalAmount}
              onComplete={() => { clearCart(); setIsDrawerOpen(false); }}
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
