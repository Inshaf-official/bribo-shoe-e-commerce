import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Check, ShoppingBag, AlertCircle } from 'lucide-react';
import { formatINR, getWAUrl } from '../../utils/format';
import { supabase } from '../../lib/supabase';

export default function CheckoutModal({ isOpen, onClose, items = [], totalAmount = 0, onComplete }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
    state: '',
    district: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [whatsappConfirmed, setWhatsappConfirmed] = useState(false);
  const [isMarkingWA, setIsMarkingWA] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const orderId = `BRIBO-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    let productsText = '';
    if (items.length === 1) {
      const item = items[0];
      productsText = `${item.name} (Size: ${item.size})`;
    } else {
      productsText = items.map(item => `${item.name} (Size: ${item.size} × ${item.qty})`).join(', ');
    }

    const totalQty = items.reduce((sum, item) => sum + (item.qty || 1), 0);
    const sizeText = items.map(item => item.size).join(', ');

    const exactOrderRecord = {
      order_id: orderId,
      customer_name: formData.name,
      phone: formData.phone,
      address: formData.address,
      pincode: formData.pincode,
      state: formData.state,
      district: formData.district,
      product_name: productsText,
      size: sizeText,
      quantity: totalQty,
      total_price: totalAmount,
      payment_method: 'WhatsApp Confirmation',
      status: 'Awaiting WhatsApp Confirmation',
      tracking_id: null,
      courier_name: null,
      estimated_delivery: null,
      shipment_status: null,
      whatsapp_confirmed: false,
      created_at: new Date().toISOString()
    };

    console.log('--- SUPABASE INSERTION PAYLOAD ---', exactOrderRecord);

    try {
      const { data, error } = await supabase.from('orders').insert([exactOrderRecord]).select();

      console.log('--- SUPABASE INSERTION RESPONSE ---', { data, error });

      if (error) {
        console.error('--- SUPABASE INSERTION ERROR ---', error);
        alert(`Failed to place order: ${error.message || 'Supabase insertion error'}`);
        setIsSubmitting(false);
        return;
      }

      // Local offline sync & backup record
      const localBackupRecord = {
        ...exactOrderRecord,
        product: productsText // backward compat with AdminDashboard
      };

      const existingOrders = JSON.parse(localStorage.getItem('briboOrders') || '[]');
      localStorage.setItem('briboOrders', JSON.stringify([localBackupRecord, ...existingOrders]));

      const count = parseInt(localStorage.getItem('briboTotalOrders') || '0', 10);
      localStorage.setItem('briboTotalOrders', (count + 1).toString());

      setIsSubmitting(false);
      setOrderSuccess(localBackupRecord);

    } catch (err) {
      console.error('--- SUPABASE INSERTION EXCEPTION ---', err);
      alert(`Unexpected error placing order: ${err.message || err}`);
      setIsSubmitting(false);
    }
  };

  // Only allow close AFTER WhatsApp is confirmed
  const handleCloseAll = () => {
    if (onComplete) onComplete();
    onClose();
    setTimeout(() => {
      setOrderSuccess(null);
      setWhatsappConfirmed(false);
    }, 300);
  };

  const handleConfirmWhatsApp = async () => {
    if (!orderSuccess) return;

    // Build the exact prefilled message format required
    const firstItem = items[0] || {};
    const singleProduct = items.length === 1
      ? firstItem.name
      : items.map((item, i) => `${i + 1}. ${item.name}`).join('\n');
    const singleSize = items.map(item => item.size).join(', ');
    const totalQty = items.reduce((sum, item) => sum + (item.qty || 1), 0);

    const msg =
`Hello BRIBO.SHOP,

I want to confirm my order.

Order ID: ${orderSuccess.order_id}
Product: ${singleProduct}
Size: ${singleSize}
Quantity: ${totalQty}
Amount: ₹${totalAmount}

Customer Details:
Name: ${formData.name}
Phone: ${formData.phone}
Address: ${formData.address}, ${formData.district}, ${formData.state} - ${formData.pincode}

Please confirm my order.`;

    window.open(getWAUrl(msg), '_blank');

    // Mark whatsapp_confirmed in Supabase
    setIsMarkingWA(true);
    try {
      await supabase
        .from('orders')
        .update({ whatsapp_confirmed: true })
        .eq('order_id', orderSuccess.order_id);

      // Update local cache too
      const cached = JSON.parse(localStorage.getItem('briboOrders') || '[]');
      const updated = cached.map(o =>
        o.order_id === orderSuccess.order_id ? { ...o, whatsapp_confirmed: true } : o
      );
      localStorage.setItem('briboOrders', JSON.stringify(updated));
    } catch (err) {
      console.warn('whatsapp_confirmed update warning:', err);
    } finally {
      setIsMarkingWA(false);
    }

    setWhatsappConfirmed(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 z-[300] flex items-center justify-center p-4 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl w-full max-w-md p-6 shadow-[0_24px_48px_rgba(0,0,0,0.6)] flex flex-col max-h-[90vh] overflow-y-auto"
        >
          <div className="flex justify-between items-center pb-4 border-b border-[#2a2a2a] mb-6">
            <div>
              <h2 className="text-xl text-white font-heading tracking-[1.5px] m-0">
                {orderSuccess ? 'ORDER STATUS' : 'COMPLETE YOUR ORDER'}
              </h2>
              <p className="text-[#aaa] text-xs m-0 mt-1 font-light">
                {orderSuccess ? 'Order securely processed' : 'Enter delivery details for automated order submission.'}
              </p>
            </div>
            {/* Only allow X close after WhatsApp is confirmed (or if not yet submitted) */}
            <button
              type="button"
              onClick={orderSuccess && !whatsappConfirmed ? undefined : handleCloseAll}
              disabled={orderSuccess && !whatsappConfirmed}
              title={orderSuccess && !whatsappConfirmed ? 'Please confirm via WhatsApp to close' : 'Close'}
              className={`text-[#aaa] bg-[#161616] border border-[#2a2a2a] w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${orderSuccess && !whatsappConfirmed ? 'opacity-30 cursor-not-allowed' : 'hover:text-white cursor-pointer'}`}
            >
              <X size={16} />
            </button>
          </div>

          {orderSuccess ? (
            <div className="flex flex-col items-center text-center py-4">
              <div className={`w-16 h-16 ${whatsappConfirmed ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'} border rounded-full flex items-center justify-center mb-4 transition-colors duration-500`}>
                {whatsappConfirmed ? <Check size={32} /> : <MessageCircle size={28} />}
              </div>
              <h2 className="text-2xl text-white font-heading tracking-[1px] m-0 mb-1">
                {whatsappConfirmed ? 'ORDER CONFIRMED!' : 'ORDER PLACED!'}
              </h2>
              <p className="text-[#aaa] text-xs max-w-xs m-0 mb-1 font-light leading-relaxed">
                {whatsappConfirmed
                  ? 'Your order is confirmed. We will contact you on WhatsApp shortly.'
                  : 'Your order has been saved. Please confirm it via WhatsApp to complete the process.'}
              </p>

              {/* Mandatory WhatsApp warning */}
              {!whatsappConfirmed && (
                <div className="flex items-center gap-2 text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs mb-5 w-full justify-center">
                  <AlertCircle size={14} className="shrink-0" />
                  WhatsApp confirmation is required to complete your order.
                </div>
              )}

              <div className="bg-black/60 border border-[#2a2a2a] rounded-xl p-4 w-full text-left mb-6 flex flex-col gap-2.5">
                <div className="flex justify-between items-center pb-2 border-b border-[#2a2a2a]">
                  <span className="text-xs text-[#777] uppercase tracking-wider">Order ID</span>
                  <span className="text-xs font-mono font-medium text-white bg-white/10 px-2 py-0.5 rounded">{orderSuccess.order_id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#777]">Total Payable</span>
                  <span className="text-sm font-price text-white tracking-wide">{formatINR(orderSuccess.total_price)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#777]">Payment</span>
                  <span className="text-xs text-white/70 font-medium">WhatsApp Confirmation</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#777]">Status</span>
                  <span className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded font-medium">Awaiting WhatsApp Confirmation</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#777]">WhatsApp</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium border ${whatsappConfirmed ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20'}`}>
                    {whatsappConfirmed ? '✓ Confirmed' : '✗ Not Confirmed'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                {/* PRIMARY CTA — WhatsApp (mandatory) */}
                {!whatsappConfirmed ? (
                  <button
                    type="button"
                    onClick={handleConfirmWhatsApp}
                    disabled={isMarkingWA}
                    className="bg-white text-black border-none rounded-xl h-12 font-body text-sm font-semibold tracking-[0.3px] flex items-center justify-center gap-2 hover:bg-gray-100 active:scale-95 transition-all cursor-pointer w-full shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-60"
                  >
                    <MessageCircle size={18} />
                    {isMarkingWA ? 'Opening WhatsApp...' : 'Confirm Order via WhatsApp'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCloseAll}
                    className="bg-white text-black border-none rounded-xl h-12 font-body text-sm font-medium tracking-[0.3px] flex items-center justify-center gap-2 hover:bg-gray-200 active:scale-95 transition-all cursor-pointer w-full"
                  >
                    <Check size={18} />
                    Continue Shopping
                  </button>
                )}

                {/* Track order hint */}
                {whatsappConfirmed && (
                  <p className="text-[10px] text-[#555] text-center tracking-wide">
                    Track your order anytime from the <span className="text-[#aaa]">Orders</span> section in the navbar.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  className="bg-black border border-[#2a2a2a] rounded-xl h-12 px-4 text-sm text-white outline-none focus:border-[#555]"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  className="bg-black border border-[#2a2a2a] rounded-xl h-12 px-4 text-sm text-white outline-none focus:border-[#555]"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Complete Address</label>
                <textarea
                  required
                  rows={2}
                  placeholder="House name, Street, Landmark"
                  className="bg-black border border-[#2a2a2a] rounded-xl p-3 text-sm text-white outline-none focus:border-[#555]"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Pincode</label>
                  <input
                    type="text"
                    required
                    placeholder="682001"
                    className="bg-black border border-[#2a2a2a] rounded-xl h-12 px-4 text-sm text-white outline-none focus:border-[#555]"
                    value={formData.pincode}
                    onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">District</label>
                  <input
                    type="text"
                    required
                    placeholder="Ernakulam"
                    className="bg-black border border-[#2a2a2a] rounded-xl h-12 px-4 text-sm text-white outline-none focus:border-[#555]"
                    value={formData.district}
                    onChange={e => setFormData({ ...formData, district: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">State</label>
                <input
                  type="text"
                  required
                  placeholder="Kerala"
                  className="bg-black border border-[#2a2a2a] rounded-xl h-12 px-4 text-sm text-white outline-none focus:border-[#555]"
                  value={formData.state}
                  onChange={e => setFormData({ ...formData, state: e.target.value })}
                />
              </div>

              <div className="pt-3 border-t border-[#2a2a2a] mt-2 flex flex-col gap-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-[#aaa]">Total Payable</span>
                  <span className="text-xl font-price text-white tracking-[1px]">{formatINR(totalAmount)}</span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-white text-black border-none rounded-xl h-12 font-body text-sm font-medium tracking-[0.3px] flex items-center justify-center gap-2 hover:bg-gray-200 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  <ShoppingBag size={18} />
                  {isSubmitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
