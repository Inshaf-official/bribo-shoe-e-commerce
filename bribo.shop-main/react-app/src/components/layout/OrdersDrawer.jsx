import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, ChevronDown, ChevronUp, RefreshCw, Truck, CheckCircle, Clock, AlertCircle, MapPin } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatINR } from '../../utils/format';

// ─── Status Configuration ───────────────────────────────────────────────────
const STATUS_CONFIG = {
  'Awaiting WhatsApp Confirmation': {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    glow: 'shadow-[0_0_10px_rgba(234,179,8,0.15)]',
    dot: 'bg-yellow-400',
  },
  // legacy fallbacks
  'Pending Confirmation': {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    glow: 'shadow-[0_0_10px_rgba(234,179,8,0.15)]',
    dot: 'bg-yellow-400',
  },
  'Pending': {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    glow: 'shadow-[0_0_10px_rgba(234,179,8,0.15)]',
    dot: 'bg-yellow-400',
  },
  'Confirmed': {
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    glow: 'shadow-[0_0_10px_rgba(59,130,246,0.15)]',
    dot: 'bg-blue-400',
  },
  'Packed': {
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    glow: 'shadow-[0_0_10px_rgba(168,85,247,0.15)]',
    dot: 'bg-purple-400',
  },
  'Shipped': {
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    glow: 'shadow-[0_0_10px_rgba(99,102,241,0.15)]',
    dot: 'bg-indigo-400',
  },
  'Out for Delivery': {
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    glow: 'shadow-[0_0_10px_rgba(251,146,60,0.15)]',
    dot: 'bg-orange-400',
  },
  'Delivered': {
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    glow: 'shadow-[0_0_10px_rgba(74,222,128,0.15)]',
    dot: 'bg-green-400',
  },
  'Cancelled': {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    glow: '',
    dot: 'bg-red-400',
  },
};

const getStatusCfg = (status) =>
  STATUS_CONFIG[status] || STATUS_CONFIG['Awaiting WhatsApp Confirmation'];

// ─── Timeline Steps ──────────────────────────────────────────────────────────
const TIMELINE_STEPS = [
  'Awaiting WhatsApp Confirmation',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

const STEP_ICONS = {
  'Awaiting WhatsApp Confirmation': Clock,
  'Confirmed': CheckCircle,
  'Packed': Package,
  'Shipped': Truck,
  'Out for Delivery': MapPin,
  'Delivered': CheckCircle,
};

function getCompletedUpTo(status) {
  if (status === 'Cancelled') return -1;
  const idx = TIMELINE_STEPS.indexOf(status);
  // Legacy fallback: treat old Pending/Pending Confirmation as step 0
  if (idx === -1) return 0;
  return idx;
}

// ─── Order Timeline ──────────────────────────────────────────────────────────
function OrderTimeline({ status }) {
  const completedIdx = getCompletedUpTo(status);
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 text-xs">
        <AlertCircle size={14} />
        This order has been cancelled.
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-0 relative">
      {TIMELINE_STEPS.map((step, idx) => {
        const Icon = STEP_ICONS[step];
        const done = idx <= completedIdx;
        const active = idx === completedIdx;
        return (
          <div key={step} className="flex items-start gap-3">
            {/* vertical line connector */}
            <div className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.7, opacity: 0.4 }}
                animate={{ scale: done ? 1 : 0.8, opacity: done ? 1 : 0.35 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`w-6 h-6 rounded-full flex items-center justify-center border flex-shrink-0 ${done
                  ? active
                    ? 'bg-white border-white text-black shadow-[0_0_10px_rgba(255,255,255,0.3)]'
                    : 'bg-white/20 border-white/40 text-white'
                  : 'bg-transparent border-[#2a2a2a] text-[#444]'
                }`}
              >
                <Icon size={12} />
              </motion.div>
              {idx < TIMELINE_STEPS.length - 1 && (
                <div className={`w-px flex-1 min-h-[20px] mt-0.5 mb-0.5 transition-colors duration-500 ${idx < completedIdx ? 'bg-white/30' : 'bg-[#2a2a2a]'}`} />
              )}
            </div>

            <div className={`pb-4 pt-0.5 transition-colors duration-300 ${done ? 'text-white' : 'text-[#444]'}`}>
              <div className={`text-[11px] font-medium tracking-wider ${active ? 'text-white' : ''}`}>
                {step}
              </div>
              {active && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-[#aaa] mt-0.5"
                >
                  Current status
                </motion.div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg = getStatusCfg(status);
  return (
    <span className={`text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-md border ${cfg.color} ${cfg.bg} ${cfg.border} ${cfg.glow}`}>
      {status}
    </span>
  );
}

// ─── Single Order Card ────────────────────────────────────────────────────────
function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);

  const dateStr = order.created_at
    ? new Date(order.created_at).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      })
    : '—';

  const hasTracking = order.tracking_id || order.courier_name;

  return (
    <motion.div
      layout
      className="bg-[#161616] border border-[#2a2a2a] rounded-xl overflow-hidden shrink-0"
    >
      {/* Card Header */}
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        className="w-full text-left p-4 flex gap-3 cursor-pointer bg-transparent border-none"
      >
        {/* Product Icon */}
        <div className="w-10 h-10 bg-black/60 border border-[#2a2a2a] rounded-lg flex items-center justify-center flex-shrink-0 text-[#555]">
          <Package size={18} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm text-white font-medium truncate leading-tight">
                {order.product_name || order.product || '—'}
              </div>
              <div className="text-[10px] text-[#555] font-mono mt-0.5">{order.order_id}</div>
            </div>
            <div className="shrink-0">
              <StatusBadge status={order.status || 'Awaiting WhatsApp Confirmation'} />
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-white font-price tracking-wide">{formatINR(order.total_price)}</span>
            <span className="text-[10px] text-[#555]">•</span>
            <span className="text-[10px] text-[#aaa]">{dateStr}</span>
          </div>
        </div>

        <div className="text-[#555] flex-shrink-0 mt-1">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-[#2a2a2a] p-4 flex flex-col gap-4">
              {/* Order Info Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Size', order.size],
                  ['Quantity', order.quantity],
                  ['Payment', order.payment_method || 'WhatsApp Confirmation'],
                  ['Date', dateStr],
                ].map(([label, val]) => (
                  <div key={label} className="bg-black/40 border border-[#2a2a2a] rounded-lg p-2.5">
                    <div className="text-[9px] uppercase tracking-wider text-[#555] mb-1">{label}</div>
                    <div className="text-white font-medium">{val || '—'}</div>
                  </div>
                ))}
              </div>

              {/* Tracking info (if available) */}
              {hasTracking && (
                <div className="bg-black/40 border border-[#2a2a2a] rounded-lg p-3 flex flex-col gap-1.5 text-xs">
                  <div className="text-[9px] uppercase tracking-wider text-[#555] mb-0.5 flex items-center gap-1.5">
                    <Truck size={11} /> Shipment Info
                  </div>
                  {order.courier_name && (
                    <div className="flex justify-between">
                      <span className="text-[#777]">Courier</span>
                      <span className="text-white font-medium">{order.courier_name}</span>
                    </div>
                  )}
                  {order.tracking_id && (
                    <div className="flex justify-between">
                      <span className="text-[#777]">Tracking ID</span>
                      <span className="text-white font-mono">{order.tracking_id}</span>
                    </div>
                  )}
                  {order.estimated_delivery && (
                    <div className="flex justify-between">
                      <span className="text-[#777]">Est. Delivery</span>
                      <span className="text-white">{order.estimated_delivery}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Order Timeline */}
              <div>
                <div className="text-[9px] uppercase tracking-wider text-[#555] mb-3">Order Timeline</div>
                <OrderTimeline status={order.status || 'Awaiting WhatsApp Confirmation'} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main OrdersDrawer ────────────────────────────────────────────────────────
export default function OrdersDrawer({ isOpen, onClose }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [phone, setPhone] = useState('');
  const [searchPhone, setSearchPhone] = useState('');

  // Fetch orders by phone
  const fetchOrders = useCallback(async (phoneQuery) => {
    if (!phoneQuery) return;
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from('orders')
        .select('*')
        .eq('phone', phoneQuery)
        .order('created_at', { ascending: false });

      if (err) throw err;
      setOrders(data || []);
    } catch (e) {
      console.warn('Orders fetch error:', e);
      // Fallback to local cache filtered by phone
      const local = JSON.parse(localStorage.getItem('briboOrders') || '[]');
      const filtered = local.filter(o => o.phone === phoneQuery);
      setOrders(filtered);
      setError('Could not connect to server. Showing cached orders.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Realtime subscription — auto-update order cards when admin changes status
  useEffect(() => {
    if (!isOpen || !searchPhone) return;

    const channel = supabase
      .channel('orders-realtime-customer')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          const updated = payload.new;
          if (updated.phone === searchPhone) {
            setOrders(prev =>
              prev.map(o => o.order_id === updated.order_id ? { ...o, ...updated } : o)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, searchPhone]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = phone.trim();
    if (!trimmed) return;
    setSearchPhone(trimmed);
    fetchOrders(trimmed);
  };

  // Lock body scroll
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 z-[200]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[400px] bg-[#0f0f0f] border-l border-[#2a2a2a] z-[201] flex flex-col overflow-hidden h-[100dvh] max-h-[100dvh]"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between flex-shrink-0">
              <div>
                <span className="font-heading text-[22px] tracking-[2.5px] text-white block">MY ORDERS</span>
                <span className="text-[10px] text-[#555] tracking-[1px] uppercase">Track your purchases</span>
              </div>
              <button
                onClick={onClose}
                className="bg-[#161616] border border-[#2a2a2a] text-[#aaaaaa] w-8 h-8 rounded-md flex items-center justify-center transition-all hover:text-white hover:border-[#3a3a3a] cursor-pointer border-solid"
              >
                <X size={16} />
              </button>
            </div>

            {/* Phone Search */}
            <div className="p-4 border-b border-[#2a2a2a] flex-shrink-0">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="flex-1 bg-black border border-[#2a2a2a] rounded-lg h-10 px-3 text-sm text-white outline-none focus:border-[#555] placeholder:text-[#444]"
                />
                <button
                  type="submit"
                  disabled={isLoading || !phone.trim()}
                  className="bg-white text-black h-10 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-gray-200 transition-colors disabled:opacity-50 cursor-pointer border-none"
                >
                  {isLoading ? <RefreshCw size={13} className="animate-spin" /> : null}
                  {isLoading ? 'Finding...' : 'Track'}
                </button>
              </form>
              {searchPhone && (
                <p className="text-[10px] text-[#555] mt-2">
                  Showing orders for <span className="text-[#aaa]">{searchPhone}</span>
                  {orders.length > 0 && ` — ${orders.length} order${orders.length > 1 ? 's' : ''} found`}
                </p>
              )}
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mx-4 mt-3 flex items-center gap-2 text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-2 text-xs flex-shrink-0">
                <AlertCircle size={13} />
                {error}
              </div>
            )}

            {/* Orders List */}
            <div 
              className="flex-1 overflow-y-auto no-scrollbar min-h-0 p-4 flex flex-col gap-3 overscroll-contain"
              style={{ WebkitOverflowScrolling: 'touch' }}
            >
              {!searchPhone ? (
                <div className="text-center py-16 text-[#444]">
                  <Package size={36} className="mx-auto mb-3 opacity-30" />
                  <div className="text-sm font-heading tracking-wider text-[#555]">TRACK YOUR ORDER</div>
                  <div className="text-xs text-[#444] mt-2 font-light">Enter your registered phone number above</div>
                </div>
              ) : isLoading ? (
                <div className="text-center py-16 text-[#aaa] text-sm flex flex-col items-center gap-3">
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Finding your orders...
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-16 text-[#444]">
                  <Package size={36} className="mx-auto mb-3 opacity-30" />
                  <div className="text-sm text-[#555]">No orders found for this number.</div>
                  <div className="text-xs text-[#444] mt-1 font-light">Use the phone number you placed the order with.</div>
                </div>
              ) : (
                orders.map(order => (
                  <OrderCard key={order.order_id} order={order} />
                ))
              )}
            </div>

            {/* Footer note */}
            <div className="p-4 border-t border-[#2a2a2a] text-center flex-shrink-0">
              <p className="text-[10px] text-[#444] leading-relaxed">
                Orders update in realtime. For support, contact us on{' '}
                <a
                  href="https://wa.me/918891529943"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#aaa] hover:text-white transition-colors"
                >
                  WhatsApp
                </a>
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
