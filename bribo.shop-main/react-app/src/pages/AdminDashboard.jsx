import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { initialPRODUCTS, fetchProductsFromSupabase } from '../data/products';
import { Plus, Edit2, Trash2, TrendingUp, ShoppingBag, Eye, X, Package, AlertCircle, RefreshCw, Truck, MessageCircle, CheckCircle, Copy, MapPin } from 'lucide-react';
import { formatINR } from '../utils/format';

import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

const normalizeStatus = (status) => {
  if (!status) {
    return "Awaiting WhatsApp Confirmation";
  }

  const normalized = status
    .toString()
    .trim()
    .toLowerCase();

  // pending variants
  if (
    normalized === "pending" ||
    normalized === "pending confirmation" ||
    normalized === "awaiting whatsapp" ||
    normalized === "awaiting whatsapp confirmation"
  ) {
    return "Awaiting WhatsApp Confirmation";
  }

  // confirmed
  if (normalized === "confirmed") {
    return "Confirmed";
  }

  // packed
  if (normalized === "packed") {
    return "Packed";
  }

  // shipped
  if (normalized === "shipped") {
    return "Shipped";
  }

  // out for delivery
  if (normalized === "out for delivery") {
    return "Out for Delivery";
  }

  // delivered
  if (normalized === "delivered") {
    return "Delivered";
  }

  // cancelled
  if (normalized === "cancelled") {
    return "Cancelled";
  }

  // IMPORTANT:
  // return ORIGINAL status if unknown
  return status;
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'products'

  // Products State
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('briboAdminProducts');
    return saved ? JSON.parse(saved) : initialPRODUCTS;
  });
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', brand: '', category: '', price: '', originalPrice: '', desc: '', image: '', inStock: true, featured: false, sizes: '', images: []
  });

  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // Orders State
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('briboOrders');
    return saved ? JSON.parse(saved) : [];
  });
  const [orderFilter, setOrderFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [orderError, setOrderError] = useState(null);
  const [trackingForm, setTrackingForm] = useState({ tracking_id: '', courier_name: '', estimated_delivery: '' });
  const [isSavingTracking, setIsSavingTracking] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  // Fetch products dynamically from Supabase
  const handleRefreshProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const fetched = await fetchProductsFromSupabase();
      setProducts(fetched);
    } catch (err) {
      console.warn('Product refresh exception:', err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    handleRefreshProducts();
  }, []);

  // Fetch orders dynamically from Supabase `orders` table & merge with local backup
  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoadingOrders(true);
      setOrderError(null);
      try {
        const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (error) {
          throw error;
        }
        if (data) {
          // Refreshed orders list comes ONLY from Supabase
          setOrders(data);
          localStorage.setItem('briboOrders', JSON.stringify(data));
        }
      } catch (err) {
        console.warn('Supabase fetch warning, using local backup orders:', err);
        setOrderError('Could not fetch latest orders from Supabase. Displaying local cache backup.');
        const localOrders = JSON.parse(localStorage.getItem('briboOrders') || '[]');
        localOrders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setOrders(localOrders);
      } finally {
        setIsLoadingOrders(false);
      }
    };
    fetchOrders();
  }, []);

  // Realtime subscription — push admin changes to selectedOrder & list instantly
  useEffect(() => {
    const channel = supabase
      .channel('admin-orders-realtime')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (payload) => {
        const updated = payload.new;
        setOrders(prev => {
          const next = prev.map(o => o.order_id === updated.order_id ? { ...o, ...updated } : o);
          localStorage.setItem('briboOrders', JSON.stringify(next));
          return next;
        });
        setSelectedOrder(prev => prev && prev.order_id === updated.order_id ? { ...prev, ...updated } : prev);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // Update order status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {

    if (!orderId) {
      console.error("NO ORDER ID PROVIDED");
      return;
    }

    try {
      // STEP 1 — Update Supabase FIRST
      const { data, error } = await supabase
        .from('orders')
        .update({
          status: newStatus
        })
        .eq('order_id', orderId)
        .select();

      // STEP 2 — Stop if database failed
      if (error) {
        console.error("DATABASE UPDATE FAILED:", error);
        alert("Failed to update order status.");
        return;
      }

      // STEP 3 — Ensure row actually updated
      if (!data || data.length === 0) {
        console.error("NO ROW UPDATED");
        alert("No matching order found in database.");
        return;
      }

      // const updatedOrder = data[0];

      // console.log("UPDATED ORDER:", updatedOrder);

      // STEP 4 — Update React state immediately
      setOrders((prevOrders) => {
        const updatedOrders = prevOrders.map((order) =>
          order.order_id === orderId
            ? {
              ...order,
              status: newStatus
            }
            : order
        );

        // STEP 5 — Sync localStorage
        localStorage.setItem(
          'briboOrders',
          JSON.stringify(updatedOrders)
        );

        return updatedOrders;
      });

      // STEP 6 — Update selected modal order
      setSelectedOrder((prev) => {
        if (!prev) return null;

        if (prev.order_id === orderId) {
          return {
            ...prev,
            status: newStatus
          };
        }

        return prev;
      });

    } catch (err) {
      console.error("STATUS UPDATE CRASH:", err);
      alert("Something went wrong while updating.");
    }
  };

  // Save tracking details
  const handleSaveTracking = async () => {
    if (!selectedOrder) return;
    setIsSavingTracking(true);
    const patch = {
      tracking_id: trackingForm.tracking_id || null,
      courier_name: trackingForm.courier_name || null,
      estimated_delivery: trackingForm.estimated_delivery || null,
    };
    const updated = orders.map(o => o.order_id === selectedOrder.order_id ? { ...o, ...patch } : o);
    setOrders(updated);
    localStorage.setItem('briboOrders', JSON.stringify(updated));
    setSelectedOrder(prev => ({ ...prev, ...patch }));
    try {
      await supabase.from('orders').update(patch).eq('order_id', selectedOrder.order_id);
    } catch (err) { console.warn('Tracking save exception:', err); }
    setIsSavingTracking(false);
  };

  // Product Handlers
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      const updated = products.filter(p => p.id !== id);
      setProducts(updated);
      localStorage.setItem('briboAdminProducts', JSON.stringify(updated));
      try {
        await supabase.from('products').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase delete exception:', err);
      }
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    const existingImgs = p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []);
    setFormData({
      ...p,
      sizes: p.sizes ? p.sizes.join(', ') : '',
      images: existingImgs,
      rawFiles: Array(existingImgs.length).fill(null),
      image: p.image || existingImgs[0] || ''
    });
    setIsModalOpen(true);
  };

  // Multi-Image Upload & Manipulation Handlers
  const handleMultipleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => {
          const newImages = [...(prev.images || []), reader.result];
          const newRawFiles = [...(prev.rawFiles || []), file];
          return {
            ...prev,
            images: newImages,
            rawFiles: newRawFiles,
            image: newImages[0] || prev.image
          };
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index) => {
    setFormData(prev => {
      const newImages = (prev.images || []).filter((_, i) => i !== index);
      const newRawFiles = (prev.rawFiles || []).filter((_, i) => i !== index);
      return {
        ...prev,
        images: newImages,
        rawFiles: newRawFiles,
        image: newImages[0] || ''
      };
    });
  };

  const handleMakeThumbnail = (index) => {
    setFormData(prev => {
      if (!prev.images || index === 0) return prev;
      const newImages = [...prev.images];
      const newRawFiles = [...(prev.rawFiles || [])];

      const [selectedImg] = newImages.splice(index, 1);
      newImages.unshift(selectedImg);

      if (newRawFiles.length > index) {
        const [selectedRaw] = newRawFiles.splice(index, 1);
        newRawFiles.unshift(selectedRaw);
      }

      return {
        ...prev,
        images: newImages,
        rawFiles: newRawFiles,
        image: newImages[0]
      };
    });
  };

  const handleMoveImage = (index, direction) => {
    setFormData(prev => {
      if (!prev.images) return prev;
      const newImages = [...prev.images];
      const newRawFiles = [...(prev.rawFiles || [])];

      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= newImages.length) return prev;

      const tempImg = newImages[index];
      newImages[index] = newImages[targetIndex];
      newImages[targetIndex] = tempImg;

      if (newRawFiles.length > index && newRawFiles.length > targetIndex) {
        const tempRaw = newRawFiles[index];
        newRawFiles[index] = newRawFiles[targetIndex];
        newRawFiles[targetIndex] = tempRaw;
      }

      return {
        ...prev,
        images: newImages,
        rawFiles: newRawFiles,
        image: newImages[0]
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSavingProduct(true);
    setUploadProgress('Checking admin authentication session...');

    try {
      // 1. Ensure admin login uses Supabase Auth authentication session correctly.
      const { data: { session }, error: sessionErr } = await supabase.auth.getSession();
      if (sessionErr || !session) {
        throw new Error('Unauthorized: Admin session required to upload product images.');
      }

      setUploadProgress('Uploading product images to Supabase Storage...');

      let finalUrls = [];
      const imagesCount = formData.images ? formData.images.length : 0;
      const rawFilesList = formData.rawFiles || [];

      for (let i = 0; i < imagesCount; i++) {
        const img = formData.images[i];
        const rawFile = rawFilesList[i];

        if (rawFile && rawFile instanceof File) {
          console.log(`Uploading raw file ${rawFile.name} to product-images/products/`);

          // Use exact upload pattern requested:
          const fileExt = rawFile.name.split('.').pop();
          const fileName = `${Date.now()}_${i}.${fileExt}`;
          const filePath = `products/${fileName}`;

          const { data: uploadData, error: uploadErr } = await supabase.storage
            .from('product-images')
            .upload(filePath, rawFile);

          if (uploadErr) {
            console.error('Supabase storage upload error:', uploadErr);
            throw new Error(`Upload failed for ${rawFile.name}: ${uploadErr.message}`);
          }

          console.log('Upload successful, generating public URL...');
          const { data: publicUrlData } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);

          console.log('Public URL generated:', publicUrlData.publicUrl);
          finalUrls.push(publicUrlData.publicUrl);

        } else if (img && img.startsWith('http')) {
          // Already a public URL from previous upload
          finalUrls.push(img);
        } else {
          throw new Error('Invalid image state: File object missing for new upload.');
        }
      }

      const finalImage = finalUrls[0] || '';

      // 2. Keep products table lightweight
      const newProduct = {
        id: editingId || crypto.randomUUID(),
        name: formData.name,
        brand: formData.brand || 'Premium',
        category: formData.category || 'Sneakers',
        price: Number(formData.price),
        original_price: formData.originalPrice ? Number(formData.originalPrice) : null,
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
        sizes: typeof formData.sizes === 'string' ? formData.sizes.split(',').map(s => s.trim()) : formData.sizes,
        image_urls: finalUrls,
        images: finalUrls,
        image: finalImage,
        tags: [formData.brand?.toLowerCase(), formData.category?.toLowerCase()].filter(Boolean),
        desc: formData.desc,
        description: formData.desc,
        in_stock: formData.inStock !== false,
        inStock: formData.inStock !== false,
        featured: formData.featured || false,
        created_at: new Date().toISOString()
      };

      console.log('Inserting product after successful image upload:', newProduct);
      setUploadProgress('Saving product details to database...');

      const { error: insertErr } = await supabase.from('products').upsert({
        id: newProduct.id,
        title: newProduct.name,
        brand: newProduct.brand,
        category: newProduct.category,
        description: newProduct.description,
        price: newProduct.price,
        original_price: newProduct.original_price,
        sizes: newProduct.sizes,
        image_urls: newProduct.image_urls,
        featured: newProduct.featured,
        in_stock: newProduct.in_stock
      });

      if (insertErr) {
        console.error('Product database upsert error:', insertErr);
        throw new Error(`Failed to save product details: ${insertErr.message}`);
      }

      // Update local state list
      if (editingId) {
        setProducts(products.map(p => p.id === editingId ? newProduct : p));
      } else {
        setProducts([newProduct, ...products]);
      }

      // Reset modal and form
      setIsModalOpen(false);
      setFormData({ name: '', brand: '', category: '', price: '', originalPrice: '', desc: '', image: '', inStock: true, featured: false, sizes: '', images: [], rawFiles: [] });
      setEditingId(null);
      await handleRefreshProducts();

    } catch (err) {
      console.error('Save product failure:', err);
      alert(`Error saving product: ${err.message || err}`);
    } finally {
      setIsSavingProduct(false);
      setUploadProgress('');
    }
  };

  // Orders Analytics & Filtering
  const ALL_STATUSES = ['Awaiting WhatsApp Confirmation', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

  const normalizedOrders = orders.map(order => {
    const norm = normalizeStatus(order.status);

    return {
      ...order,
      status: norm
    };
  });

  const filteredOrders = orderFilter === 'All' ? normalizedOrders : normalizedOrders.filter(o => o.status === orderFilter);
  const pendingCount = normalizedOrders.filter(o => o.status === 'Awaiting WhatsApp Confirmation').length;
  const confirmedCount = normalizedOrders.filter(o => o.status === 'Confirmed').length;
  const shippedCount = normalizedOrders.filter(o => o.status === 'Shipped').length;
  const deliveredCount = normalizedOrders.filter(o => o.status === 'Delivered').length;


  const totalRevenue = normalizedOrders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + (Number(o.total_price) || 0), 0);

  return (
    <div className="py-12 max-w-[1280px] mx-auto px-8 min-h-[80vh]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-center mb-8">
        <h1 className="font-heading text-[32px] text-white tracking-[1px]">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={handleLogout}
            className="text-[#aaa] hover:text-white font-medium text-sm transition-colors cursor-pointer bg-transparent border-none"
          >
            Logout
          </button>
          {activeTab === 'products' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefreshProducts}
                disabled={isLoadingProducts}
                className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer border-none disabled:opacity-50 text-xs"
              >
                <RefreshCw size={14} className={isLoadingProducts ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={() => { setEditingId(null); setFormData({ name: '', brand: '', category: '', price: '', originalPrice: '', desc: '', image: '', inStock: true, featured: false, sizes: '', images: [] }); setIsModalOpen(true); }}
                className="bg-white text-black px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-gray-200 transition-colors cursor-pointer border-none"
              >
                <Plus size={18} /> Add Product
              </button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="flex gap-6 border-b border-[#2a2a2a] mb-8 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 font-heading text-lg tracking-wide border-b-2 transition-all cursor-pointer bg-transparent px-2 whitespace-nowrap ${activeTab === 'orders' ? 'border-white text-white font-medium' : 'border-transparent text-[#aaa] hover:text-white'}`}
        >
          <div className="flex items-center gap-2">
            <Package size={18} />
            Orders ({orders.length})
          </div>
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-3 font-heading text-lg tracking-wide border-b-2 transition-all cursor-pointer bg-transparent px-2 whitespace-nowrap ${activeTab === 'products' ? 'border-white text-white font-medium' : 'border-transparent text-[#aaa] hover:text-white'}`}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} />
            Products ({products.length})
          </div>
        </button>
      </div>

      {activeTab === 'orders' ? (
        <>
          {/* Error Banner */}
          {orderError && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 p-4 rounded-xl mb-6 flex items-center gap-3 text-xs">
              <AlertCircle size={18} className="shrink-0" />
              <div>{orderError}</div>
            </div>
          )}

          {/* Orders Analytics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-1 duration-300">
              <div className="text-xs uppercase tracking-wider text-[#aaa] mb-2 font-medium">Total Orders</div>
              <div className="text-2xl font-price text-white">{orders.length}</div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-1 duration-300">
              <div className="text-xs uppercase tracking-wider text-yellow-400 mb-2 font-medium">Pending</div>
              <div className="text-2xl font-price text-yellow-400">{pendingCount}</div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-1 duration-300">
              <div className="text-xs uppercase tracking-wider text-purple-400 mb-2 font-medium">Shipped</div>
              <div className="text-2xl font-price text-purple-400">{shippedCount}</div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform hover:-translate-y-1 duration-300">
              <div className="text-xs uppercase tracking-wider text-green-400 mb-2 font-medium">Delivered</div>
              <div className="text-2xl font-price text-green-400">{deliveredCount}</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['All', 'Awaiting WhatsApp Confirmation', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setOrderFilter(status)}
                className={`px-4 py-2 rounded-lg text-xs tracking-wider uppercase transition-all cursor-pointer border ${orderFilter === status ? 'bg-white text-black font-medium border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'bg-[#0f0f0f] text-[#aaa] border-[#2a2a2a] hover:border-[#3a3a3a] hover:text-white'}`}
              >
                {status} {status !== 'All' && `(${normalizedOrders.filter(o => o.status === status).length})`}
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl overflow-hidden mb-12 shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[950px]">
                <thead>
                  <tr className="border-b border-[#2a2a2a] text-[#555] text-xs uppercase tracking-wider bg-black/40">
                    <th className="p-4 font-normal">Order ID & Date</th>
                    <th className="p-4 font-normal">Customer Info</th>
                    <th className="p-4 font-normal">Product Summary</th>
                    <th className="p-4 font-normal">Total Price</th>
                    <th className="p-4 font-normal">Status</th>
                    <th className="p-4 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingOrders ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-[#aaa] text-sm">
                        <div className="inline-block w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mb-3"></div>
                        <div>Loading orders from Supabase...</div>
                      </td>
                    </tr>
                  ) : filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-[#555] text-sm font-light">
                        <div className="mb-2 text-lg font-heading text-[#aaa]">No Orders Found</div>
                        {orderFilter !== 'All' ? `No customer orders matching status: ${orderFilter}` : 'Your store currently has no orders.'}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map(order => {
                      const displayStatus = normalizeStatus(order.status);
                      return (
                        <tr key={order.order_id} className="border-b border-[#2a2a2a]/50 hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <div className="text-sm font-mono font-medium text-white">{order.order_id}</div>
                            <div className="text-[11px] text-[#aaa] mt-0.5">
                              {new Date(order.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm text-white font-medium">{order.customer_name}</div>
                            <div className="text-xs text-[#aaa]">{order.phone}</div>
                          </td>
                          <td className="p-4 max-w-xs truncate text-xs text-[#ccc]">
                            {order.product_name || order.product}
                          </td>
                          <td className="p-4 text-sm font-price text-white">{formatINR(order.total_price)}</td>
                          <td className="p-4">
                            <select
                              value={displayStatus}
                              onChange={(e) => handleUpdateOrderStatus(order.order_id, e.target.value)}
                              className={`text-[11px] uppercase tracking-wider font-medium px-2.5 py-1 rounded-md border cursor-pointer outline-none ${displayStatus === 'Delivered'
                                ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                : displayStatus === 'Shipped' || displayStatus === 'Out for Delivery'
                                  ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                  : displayStatus === 'Confirmed' || displayStatus === 'Packed'
                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                    : displayStatus === 'Cancelled'
                                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                      : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                }`}
                            >
                              <option value="Awaiting WhatsApp Confirmation" className="bg-[#0f0f0f] text-yellow-400">Awaiting WhatsApp Confirmation</option>
                              <option value="Confirmed" className="bg-[#0f0f0f] text-blue-400">Confirmed</option>
                              <option value="Packed" className="bg-[#0f0f0f] text-blue-400">Packed</option>
                              <option value="Shipped" className="bg-[#0f0f0f] text-purple-400">Shipped</option>
                              <option value="Out for Delivery" className="bg-[#0f0f0f] text-orange-400">Out for Delivery</option>
                              <option value="Delivered" className="bg-[#0f0f0f] text-green-400">Delivered</option>
                              <option value="Cancelled" className="bg-[#0f0f0f] text-red-400">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-2 text-[#aaa] hover:text-white transition-colors bg-white/5 rounded-md hover:bg-white/10 cursor-pointer inline-flex items-center gap-1.5 text-xs border-none"
                            >
                              <Eye size={14} /> View Details
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Products Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between mb-4 text-[#aaa]">
                <span className="text-xs uppercase tracking-wider font-medium">Total Products</span>
                <ShoppingBag size={18} />
              </div>
              <div className="text-3xl font-price text-white">{products.length}</div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between mb-4 text-[#aaa]">
                <span className="text-xs uppercase tracking-wider font-medium">WhatsApp Clicks</span>
                <TrendingUp size={18} />
              </div>
              <div className="text-3xl font-price text-white">{localStorage.getItem('briboWAClicks') || 0}</div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between mb-4 text-[#aaa]">
                <span className="text-xs uppercase tracking-wider font-medium">Page Views</span>
                <Eye size={18} />
              </div>
              <div className="text-3xl font-price text-white">{localStorage.getItem('briboPageViews') || 0}</div>
            </div>
          </div>

          {/* Product List */}
          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl overflow-hidden mb-12 shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-[#2a2a2a] text-[#555] text-xs uppercase tracking-wider bg-black/40">
                    <th className="p-4 font-normal">Product</th>
                    <th className="p-4 font-normal">Price</th>
                    <th className="p-4 font-normal">Stock</th>
                    <th className="p-4 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingProducts ? (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-[#aaa] text-xs">Loading products...</td>
                    </tr>
                  ) : products.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-[#555] text-xs">No products configured yet.</td>
                    </tr>
                  ) : (
                    products.map(p => (
                      <tr key={p.id} className="border-b border-[#2a2a2a]/50 hover:bg-white/5 transition-colors">
                        <td className="p-4 flex items-center gap-4">
                          <img src={p.image?.startsWith('http') || p.image?.startsWith('data:') ? p.image : `/${p.image}`} className="w-10 h-10 rounded object-cover bg-black" alt="" />
                          <div>
                            <div className="text-sm text-white font-medium">{p.name}</div>
                            <div className="text-xs text-[#aaa]">{p.brand}</div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-white">{formatINR(p.price)}</td>
                        <td className="p-4">
                          <span className={`text-[10px] uppercase tracking-wide px-2 py-1 rounded-md ${p.inStock !== false ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {p.inStock !== false ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </td>
                        <td className="p-4 flex items-center justify-end gap-2">
                          <button onClick={() => handleEdit(p)} className="p-2 text-[#aaa] hover:text-white transition-colors bg-white/5 rounded-md hover:bg-white/10 cursor-pointer border-none"><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(p.id)} className="p-2 text-[#aaa] hover:text-red-400 transition-colors bg-white/5 rounded-md hover:bg-red-500/10 cursor-pointer border-none"><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/90 z-[300] flex items-center justify-center p-4 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#050505] border border-[#1a1a1a] rounded-3xl w-full max-w-2xl p-8 shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex flex-col max-h-[90vh] overflow-y-auto gap-8 relative"
          >
            {/* Ambient background glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            
            {/* Header Section */}
            <div className="flex justify-between items-start border-b border-[#151515] pb-6 relative z-10">
              <div>
                <span className="text-[10px] font-mono text-[#555] uppercase tracking-[2px]">Order Reference</span>
                <h2 className="text-2xl text-white font-heading tracking-[0.5px] mt-1 mb-0.5">
                  {selectedOrder.product_name || selectedOrder.product || "PREMIUM ORDER"}
                </h2>
                <div className="text-xs font-mono text-[#888] flex items-center gap-1.5">
                  {selectedOrder.order_id}
                  <button 
                    onClick={() => navigator.clipboard.writeText(selectedOrder.order_id)}
                    className="text-[#555] hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 flex items-center"
                    title="Copy Order ID"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Status Badge */}
                <div className={`text-[10px] uppercase tracking-[1.5px] font-medium px-3 py-1.5 rounded-full border flex items-center gap-1.5 ${
                  normalizeStatus(selectedOrder.status) === 'Delivered' ? 'bg-green-500/5 text-green-400 border-green-500/10 shadow-[0_0_15px_rgba(34,197,94,0.1)]' :
                  normalizeStatus(selectedOrder.status) === 'Shipped' || normalizeStatus(selectedOrder.status) === 'Out for Delivery' ? 'bg-purple-500/5 text-purple-400 border-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.1)]' :
                  normalizeStatus(selectedOrder.status) === 'Confirmed' || normalizeStatus(selectedOrder.status) === 'Packed' ? 'bg-blue-500/5 text-blue-400 border-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.1)]' :
                  normalizeStatus(selectedOrder.status) === 'Cancelled' ? 'bg-red-500/5 text-red-400 border-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.1)]' :
                  'bg-yellow-500/5 text-yellow-400 border-yellow-500/10 shadow-[0_0_15px_rgba(234,179,8,0.1)]'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    normalizeStatus(selectedOrder.status) === 'Delivered' ? 'bg-green-400 animate-pulse' :
                    normalizeStatus(selectedOrder.status) === 'Shipped' || normalizeStatus(selectedOrder.status) === 'Out for Delivery' ? 'bg-purple-400 animate-pulse' :
                    normalizeStatus(selectedOrder.status) === 'Confirmed' || normalizeStatus(selectedOrder.status) === 'Packed' ? 'bg-blue-400 animate-pulse' :
                    normalizeStatus(selectedOrder.status) === 'Cancelled' ? 'bg-red-400' :
                    'bg-yellow-400 animate-pulse'
                  }`} />
                  {normalizeStatus(selectedOrder.status)}
                </div>
                
                <button 
                  onClick={() => { setSelectedOrder(null); setTrackingForm({ tracking_id: '', courier_name: '', estimated_delivery: '' }); }} 
                  className="text-[#555] hover:text-white bg-[#111] border border-[#222] w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
              
              {/* Left Column - Product & Info (7/12) */}
              <div className="md:col-span-7 flex flex-col gap-6">
                
                {/* Product Preview & Summary */}
                <div className="bg-[#0a0a0a] border border-[#151515] rounded-2xl p-5 flex gap-5 items-center hover:border-[#222] transition-colors group">
                  <div className="w-20 h-20 bg-black border border-[#1a1a1a] rounded-xl overflow-hidden flex-shrink-0 relative group-hover:scale-[1.03] transition-transform duration-500">
                    {/* Find product image */}
                    {(() => {
                      const orderedProduct = products.find(p => p.name === selectedOrder.product_name || p.name === selectedOrder.product);
                      const pImg = orderedProduct?.image || (orderedProduct?.images && orderedProduct.images[0]);
                      return pImg ? (
                        <img src={pImg.startsWith('http') || pImg.startsWith('data:') ? pImg : `/${pImg}`} className="w-full h-full object-cover" alt="Product" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#333]">
                          <ShoppingBag size={24} />
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] uppercase tracking-[1.5px] text-[#555] font-medium">Item Summary</div>
                    <div className="text-sm text-white font-medium mt-0.5">{selectedOrder.product_name || selectedOrder.product}</div>
                    <div className="text-lg font-price text-white mt-1">{formatINR(selectedOrder.total_price)}</div>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-4 hover:border-[#222] transition-colors">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Size</div>
                    <div className="text-sm text-white font-medium mt-0.5">{selectedOrder.size || 'N/A'}</div>
                  </div>
                  <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-4 hover:border-[#222] transition-colors">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Quantity</div>
                    <div className="text-sm text-white font-medium mt-0.5">{selectedOrder.quantity || '1'}</div>
                  </div>
                  <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-4 hover:border-[#222] transition-colors">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Payment</div>
                    <div className="text-sm text-white font-medium mt-0.5">{selectedOrder.payment_method || 'WhatsApp Conf.'}</div>
                  </div>
                  <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-4 hover:border-[#222] transition-colors">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Order Date</div>
                    <div className="text-sm text-white font-medium mt-0.5">
                      {new Date(selectedOrder.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>

                {/* Customer & Shipping */}
                <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-5 flex flex-col gap-3">
                  <div>
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Customer</div>
                    <div className="text-sm text-white font-medium mt-0.5">{selectedOrder.customer_name}</div>
                    <div className="text-xs text-[#888]">{selectedOrder.phone}</div>
                  </div>
                  <div className="border-t border-[#151515] pt-3">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium flex items-center gap-1"><MapPin size={10} /> Destination</div>
                    <div className="text-xs text-[#aaa] mt-0.5">{selectedOrder.address}</div>
                    <div className="text-xs text-[#555]">{selectedOrder.district}, {selectedOrder.state} - {selectedOrder.pincode}</div>
                  </div>
                </div>

                {/* Admin Controls - Status & Tracking Inputs */}
                <div className="bg-[#0a0a0a] border border-[#151515] rounded-xl p-5 flex flex-col gap-4">
                  <div className="text-[10px] uppercase tracking-[1.5px] text-[#555] font-medium">Logistics Management</div>
                  
                  {/* Status Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] uppercase tracking-[1px] text-[#888]">Update Status</label>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) => handleUpdateOrderStatus(selectedOrder.order_id, e.target.value)}
                      className="bg-[#050505] border border-[#222] rounded-lg p-2.5 text-xs text-white outline-none focus:border-[#444] focus:ring-1 focus:ring-white/5 cursor-pointer transition-all"
                    >
                      <option value="Awaiting WhatsApp Confirmation">Awaiting WhatsApp Confirmation</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Tracking Inputs */}
                  <div className="flex flex-col gap-3 pt-2 border-t border-[#151515]">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] uppercase tracking-[1px] text-[#888]">Courier</label>
                        <input
                          type="text"
                          placeholder="e.g. Delhivery"
                          defaultValue={selectedOrder.courier_name || ''}
                          onChange={e => setTrackingForm(prev => ({ ...prev, courier_name: e.target.value }))}
                          className="bg-[#050505] border border-[#222] rounded-lg p-2.5 text-xs text-white outline-none focus:border-[#444] transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] uppercase tracking-[1px] text-[#888]">Tracking ID</label>
                        <input
                          type="text"
                          placeholder="ID"
                          defaultValue={selectedOrder.tracking_id || ''}
                          onChange={e => setTrackingForm(prev => ({ ...prev, tracking_id: e.target.value }))}
                          className="bg-[#050505] border border-[#222] rounded-lg p-2.5 text-xs text-white outline-none focus:border-[#444] transition-all"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[9px] uppercase tracking-[1px] text-[#888]">Estimated Delivery</label>
                      <input
                        type="text"
                        placeholder="e.g. 20 May 2026"
                        defaultValue={selectedOrder.estimated_delivery || ''}
                        onChange={e => setTrackingForm(prev => ({ ...prev, estimated_delivery: e.target.value }))}
                        className="bg-[#050505] border border-[#222] rounded-lg p-2.5 text-xs text-white outline-none focus:border-[#444] transition-all"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveTracking}
                      disabled={isSavingTracking}
                      className="bg-white text-black h-9 rounded-lg text-[10px] font-bold uppercase tracking-[1px] flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors disabled:opacity-50 cursor-pointer border-none mt-1"
                    >
                      <CheckCircle size={12} />
                      {isSavingTracking ? 'Saving...' : 'Save Logistics Data'}
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Column - Timeline (5/12) */}
              <div className="md:col-span-5 bg-[#0a0a0a] border border-[#151515] rounded-2xl p-6 flex flex-col gap-6">
                <div className="text-[10px] uppercase tracking-[1.5px] text-[#555] font-medium border-b border-[#151515] pb-3">Journey Tracker</div>
                
                {/* Premium Vertical Timeline */}
                <div className="relative flex flex-col gap-8 pl-6">
                  {/* Line */}
                  <div className="absolute left-[31px] top-2 bottom-2 w-[1px] bg-[#151515]" />
                  
                  {/* Active Line Fill */}
                  {(() => {
                    const stages = ['Awaiting WhatsApp Confirmation', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
                    const currentIdx = stages.indexOf(normalizeStatus(selectedOrder.status));
                    if (currentIdx < 0) return null;
                    const percentage = (currentIdx / (stages.length - 1)) * 100;
                    return (
                      <div 
                        className="absolute left-[31px] top-2 w-[1px] bg-gradient-to-b from-white via-white/50 to-transparent" 
                        style={{ height: `${percentage}%`, transition: 'height 0.8s ease' }}
                      />
                    );
                  })()}

                  {[
                    { key: 'Awaiting WhatsApp Confirmation', label: 'Order Placed', desc: 'Awaiting WhatsApp' },
                    { key: 'Confirmed', label: 'Confirmed', desc: 'Order verified' },
                    { key: 'Packed', label: 'Packed', desc: 'Ready for dispatch' },
                    { key: 'Shipped', label: 'Shipped', desc: 'In transit' },
                    { key: 'Out for Delivery', label: 'Out for Delivery', desc: 'Near destination' },
                    { key: 'Delivered', label: 'Delivered', desc: 'Complete' }
                  ].map((stage, index) => {
                    const stages = ['Awaiting WhatsApp Confirmation', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
                    const currentIdx = stages.indexOf(normalizeStatus(selectedOrder.status));
                    const isCompleted = index < currentIdx;
                    const isCurrent = index === currentIdx;
                    const isFuture = index > currentIdx;

                    return (
                      <div key={stage.key} className={`relative flex items-start gap-4 transition-opacity duration-500 ${isFuture ? 'opacity-40' : 'opacity-100'}`}>
                        {/* Circle */}
                        <div className="relative flex-shrink-0 mt-0.5">
                          {isCurrent ? (
                            <>
                              <span className="absolute inset-0 rounded-full bg-white/20 animate-ping" style={{ transform: 'scale(1.5)' }} />
                              <span className="relative flex h-3 w-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                            </>
                          ) : isCompleted ? (
                            <span className="relative flex h-3 w-3 bg-white rounded-full shadow-[0_0_5px_rgba(255,255,255,0.5)]" />
                          ) : (
                            <span className="relative flex h-3 w-3 bg-[#111] border border-[#333] rounded-full" />
                          )}
                        </div>
                        
                        <div>
                          <div className={`text-xs font-medium ${isCurrent ? 'text-white' : isCompleted ? 'text-[#aaa]' : 'text-[#555]'}`}>
                            {stage.label}
                          </div>
                          <div className="text-[10px] text-[#555] mt-0.5">{stage.desc}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tracking Summary in Timeline Card */}
                {(selectedOrder.tracking_id || selectedOrder.courier_name) && (
                  <div className="mt-auto pt-4 border-t border-[#151515] flex flex-col gap-2">
                    <div className="text-[9px] uppercase tracking-[1.5px] text-[#555] font-medium">Active Shipment</div>
                    <div className="bg-[#050505] border border-[#151515] rounded-xl p-3 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-white font-medium">{selectedOrder.courier_name || 'Standard Courier'}</span>
                        <Truck size={12} className="text-[#555]" />
                      </div>
                      <div className="text-[11px] font-mono text-[#888] flex justify-between items-center">
                        {selectedOrder.tracking_id || 'No tracking ID'}
                        {selectedOrder.tracking_id && (
                          <button 
                            onClick={() => navigator.clipboard.writeText(selectedOrder.tracking_id)}
                            className="text-[#555] hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0 flex items-center gap-1"
                          >
                            <Copy size={10} />
                          </button>
                        )}
                      </div>
                      {selectedOrder.estimated_delivery && (
                        <div className="text-[10px] text-[#555] mt-0.5">
                          Est: {selectedOrder.estimated_delivery}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        </div>
      )}

      {/* Product Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-[200] flex items-center justify-center p-4">
          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl text-white font-heading">{editingId ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#aaa] hover:text-white cursor-pointer border-none bg-transparent"><X size={20} /></button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <input type="text" placeholder="Product Name" required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <input type="text" placeholder="Brand" required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} />

              <div className="grid grid-cols-2 gap-4">
                <input type="number" placeholder="Price (₹)" required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                <input type="number" placeholder="Original Price (₹) (Optional)" className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.originalPrice} onChange={e => setFormData({ ...formData, originalPrice: e.target.value })} />
              </div>

              <input type="text" placeholder="Sizes (comma separated, e.g. 41, 42, 43)" required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.sizes} onChange={e => setFormData({ ...formData, sizes: e.target.value })} />

              {/* Multiple Image Gallery System */}
              <div className="flex flex-col gap-2 bg-black/40 border border-[#2a2a2a] rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase tracking-wider text-[#aaa] font-medium">Product Gallery Images</label>
                  <span className="text-[10px] text-[#777]">First image is main thumbnail</span>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={isSavingProduct}
                  className="bg-black border border-[#2a2a2a] rounded-lg p-2 text-sm text-white outline-none focus:border-[#555] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-white file:text-black hover:file:bg-gray-200 cursor-pointer w-full disabled:opacity-50"
                  onChange={handleMultipleImageUpload}
                />

                {formData.images && formData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                    {formData.images.map((img, index) => (
                      <div key={index} className={`relative group bg-black border rounded-xl overflow-hidden aspect-square flex flex-col justify-between ${index === 0 ? 'border-white shadow-[0_0_10px_rgba(255,255,255,0.2)]' : 'border-[#2a2a2a]'}`}>
                        <img src={img?.startsWith('http') || img?.startsWith('data:') ? img : `/${img}`} className="w-full h-full object-cover absolute inset-0" alt="Preview" />

                        {/* Overlay Controls */}
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 z-10">
                          <div className="flex justify-between items-center w-full">
                            {index === 0 ? (
                              <span className="text-[9px] font-bold bg-white text-black px-1.5 py-0.5 rounded">THUMBNAIL</span>
                            ) : (
                              <button
                                type="button"
                                disabled={isSavingProduct}
                                onClick={() => handleMakeThumbnail(index)}
                                className="text-[9px] bg-white/20 hover:bg-white/40 text-white px-1.5 py-0.5 rounded border border-white/20 cursor-pointer disabled:opacity-50"
                              >
                                Set Main
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isSavingProduct}
                              onClick={() => handleRemoveImage(index)}
                              className="w-6 h-6 bg-red-500/80 hover:bg-red-600 rounded-full flex items-center justify-center text-white cursor-pointer ml-auto border-none disabled:opacity-50"
                            >
                              <X size={12} />
                            </button>
                          </div>

                          <div className="flex justify-between items-center w-full gap-1">
                            <button
                              type="button"
                              disabled={isSavingProduct || index === 0}
                              onClick={() => handleMoveImage(index, -1)}
                              className="flex-1 bg-black/80 hover:bg-black text-white text-xs py-1 rounded disabled:opacity-30 cursor-pointer flex items-center justify-center border border-white/10"
                            >
                              ◀
                            </button>
                            <button
                              type="button"
                              disabled={isSavingProduct || index === formData.images.length - 1}
                              onClick={() => handleMoveImage(index, 1)}
                              className="flex-1 bg-black/80 hover:bg-black text-white text-xs py-1 rounded disabled:opacity-30 cursor-pointer flex items-center justify-center border border-white/10"
                            >
                              ▶
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <input type="text" placeholder="Category" required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.category || ''} onChange={e => setFormData({ ...formData, category: e.target.value })} />

              <textarea placeholder="Description" rows={3} required className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555]" value={formData.desc || ''} onChange={e => setFormData({ ...formData, desc: e.target.value })} />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-[#aaa] font-medium tracking-wide uppercase">Stock Status</label>
                  <select
                    value={formData.inStock !== false ? 'true' : 'false'}
                    onChange={e => setFormData({ ...formData, inStock: e.target.value === 'true' })}
                    className="bg-black border border-[#2a2a2a] rounded-lg p-3 text-sm text-white outline-none focus:border-[#555] cursor-pointer"
                  >
                    <option value="true">In Stock</option>
                    <option value="false">Out of Stock</option>
                  </select>
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 text-sm text-[#aaa] cursor-pointer hover:text-white">
                    <input type="checkbox" checked={formData.featured || false} onChange={e => setFormData({ ...formData, featured: e.target.checked })} className="cursor-pointer" />
                    Featured (Home Page)
                  </label>
                </div>
              </div>

              {uploadProgress && (
                <div className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg text-center animate-pulse">
                  {uploadProgress}
                </div>
              )}

              <button type="submit" disabled={isSavingProduct} className="mt-2 bg-white text-black h-12 rounded-lg font-medium transition-colors hover:bg-gray-200 cursor-pointer disabled:opacity-50">
                {isSavingProduct ? 'Processing...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
