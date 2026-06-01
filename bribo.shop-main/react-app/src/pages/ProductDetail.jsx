import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProducts, fetchProductsFromSupabase } from '../data/products';
import { useCart } from '../context/CartContext';
import { formatINR, getWAUrl } from '../utils/format';
import { ShieldCheck, Truck, RotateCcw, ShoppingBag } from 'lucide-react';
import CheckoutModal from '../components/checkout/CheckoutModal';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [productList, setProductList] = useState(() => getProducts());

  useEffect(() => {
    fetchProductsFromSupabase().then(fetched => {
      setProductList(fetched);
    });
  }, []);

  const product = productList.find(p => p.id === id) || productList[0] || getProducts()[0];
  const galleryImages = product.images && product.images.length > 0 ? product.images : [product.image];

  const [selectedImage, setSelectedImage] = useState(galleryImages[0]);
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Reset states when product changes
  useEffect(() => {
    const currentGallery = product.images && product.images.length > 0 ? product.images : [product.image];
    setSelectedImage(currentGallery[0]);
    setSelectedSize('');
    setQty(1);
    window.scrollTo(0, 0);
  }, [product.id, productList]);

  const handleAddToCart = () => {
    if (!selectedSize) return alert('Please select a size first');
    addToCart({
      id: product.id,
      name: product.name,
      image: product.image,
      size: selectedSize,
      price: product.price,
      qty
    });
  };

  const handleWAOrder = () => {
    if (!selectedSize) return alert('Please select a size first');
    setIsCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-[1280px] mx-auto px-8 pt-4 flex items-center gap-2 text-[11px] tracking-[1px] uppercase text-[#555]">
        <Link to="/" className="hover:text-[#aaa] transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#aaa] transition-colors">Sneakers</Link>
        <span>/</span>
        <span className="text-[#aaa]">{product.name}</span>
      </div>

      <div className="max-w-[1280px] mx-auto px-8 py-9 pb-24 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-18 items-start">
        {/* Left Column - Images */}
        <div className="md:sticky md:top-[82px]">
          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-[18px] aspect-square flex items-center justify-center relative overflow-hidden group">
            <motion.img
              key={selectedImage}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              src={selectedImage?.startsWith('http') || selectedImage?.startsWith('data:') ? selectedImage : `/${selectedImage}`}
              alt={product.name}
              className="w-[82%] h-[82%] object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.65)] transition-transform duration-[0.65s] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105 group-hover:-translate-y-1.5"
            />
            <div className="absolute top-4 left-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-md px-3 py-1.5 text-[9px] tracking-[2.5px] uppercase text-[#aaa] z-10">
              EXCLUSIVE
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 mt-3.5">
            {galleryImages.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedImage(img)}
                className={`aspect-square bg-[#0f0f0f] border rounded-xl overflow-hidden p-1.5 transition-all duration-200 cursor-pointer flex items-center justify-center ${selectedImage === img ? 'border-white shadow-[0_0_15px_rgba(255,255,255,0.15)] scale-105' : 'border-[#2a2a2a] opacity-50 hover:opacity-100 hover:border-[#3a3a3a]'}`}
              >
                <img src={img?.startsWith('http') || img?.startsWith('data:') ? img : `/${img}`} alt="" className="w-full h-full object-cover rounded-lg" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column - Info */}
        <div className="flex flex-col gap-6 pt-1">
          <div>
            <div className="text-[10px] tracking-[3px] uppercase text-[#555] mb-2">{product.brand}</div>
            <h1 className="font-heading text-[40px] sm:text-[50px] leading-[0.95] tracking-[1px] text-white m-0" dangerouslySetInnerHTML={{ __html: product.name.replace(" ", "<br/>") }} />
            <p className="text-[13px] text-[#aaa] font-light leading-[1.65] mt-2.5 max-w-[360px]">
              {product.desc}
            </p>
          </div>

          <div className="flex items-center gap-2.5 py-4 border-y border-[#2a2a2a]">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map(star => (
                <span key={star} className={`text-[13px] ${star <= 4 ? 'text-white' : 'text-[#3a3a3a]'}`}>★</span>
              ))}
            </div>
            <span className="text-xs text-[#aaa]">4.8 / 5.0</span>
            <div className="w-[3px] h-[3px] bg-[#3a3a3a] rounded-full mx-1"></div>
            <span className="text-[10px] text-[#555] tracking-[1.2px] uppercase">Verified Authentic</span>
          </div>

          <div>
            <div className="text-[10px] tracking-[2.5px] uppercase text-[#555] mb-1.5">Price</div>
            <div className="flex items-baseline gap-2">
              <span className="font-price text-[46px] tracking-[1px] text-white leading-none">{formatINR(product.price)}</span>
              {product.originalPrice && (
                <span className="text-base text-[#555] line-through font-light ml-2">{formatINR(product.originalPrice)}</span>
              )}
            </div>
            {product.originalPrice && (
              <div className="inline-flex items-center bg-white/5 border border-white/10 rounded-md px-2.5 py-1 text-[10px] tracking-[1.5px] uppercase text-[#aaa] mt-2">
                Save {formatINR(product.originalPrice - product.price)}
              </div>
            )}
          </div>

          <div className="h-px bg-[#2a2a2a] w-full"></div>

          <div>
            <div className="flex items-baseline justify-between mb-3">
              <div className="text-[10px] tracking-[2.5px] uppercase text-[#555]">Select Size (EU)</div>
              <button className="text-[11px] text-[#aaa] underline underline-offset-4 decoration-[#3a3a3a] hover:text-white transition-colors border-none bg-transparent cursor-pointer">Size Guide</button>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {product.sizes.map(s => (
                <button
                  key={s}
                  type="button"
                  disabled={product.inStock === false}
                  onClick={() => setSelectedSize(s)}
                  className={`h-10 rounded-lg font-body text-[13px] transition-all duration-200 border select-none flex items-center justify-center relative z-10 
                    ${product.inStock === false ? 'opacity-30 cursor-not-allowed bg-transparent text-[#555] border-[#2a2a2a]' : 
                    selectedSize === s ? 'cursor-pointer bg-white text-black border-white font-medium shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'cursor-pointer bg-transparent text-[#aaa] border-[#2a2a2a] hover:border-[#3a3a3a] hover:text-white hover:bg-white/5 hover:-translate-y-px'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg overflow-hidden w-fit relative z-10 ${product.inStock === false ? 'opacity-50 pointer-events-none' : ''}`}>
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="w-10 h-10 bg-transparent border-none text-[#aaa] text-lg hover:text-white hover:bg-white/5 transition-colors flex items-center justify-center cursor-pointer"
              >−</button>
              <div className="text-sm font-medium text-white min-w-[40px] text-center">{qty}</div>
              <button
                type="button"
                onClick={() => setQty(Math.min(10, qty + 1))}
                className="w-10 h-10 bg-transparent border-none text-[#aaa] text-lg hover:text-white hover:bg-white/5 transition-colors flex items-center justify-center cursor-pointer"
              >+</button>
            </div>
            {product.inStock === false ? (
              <span className="text-xs font-medium text-red-400 bg-red-500/10 px-2 py-1 rounded">Out of Stock</span>
            ) : (
              <span className="text-xs text-[#555]">In Stock</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 mt-2 relative z-10">
            <button
              type="button"
              disabled={product.inStock === false}
              onClick={handleAddToCart}
              className={`border-none rounded-xl h-[54px] px-7 text-sm font-medium tracking-[0.3px] flex items-center justify-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] 
                ${product.inStock === false ? 'bg-[#2a2a2a] text-[#555] cursor-not-allowed' : 'bg-white text-black cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_10px_36px_rgba(255,255,255,0.16)] active:scale-95 active:shadow-none'}`}
            >
              Add To Cart
            </button>
            <button
              type="button"
              disabled={product.inStock === false}
              onClick={handleWAOrder}
              className={`border rounded-xl h-[54px] px-5 text-[13px] flex items-center justify-center gap-2 whitespace-nowrap transition-all duration-200 
                ${product.inStock === false ? 'bg-[#0f0f0f] border-[#2a2a2a] text-[#555] cursor-not-allowed' : 'bg-[#0f0f0f] text-white border-[#2a2a2a] hover:border-[#3a3a3a] hover:bg-white/5 active:scale-95 cursor-pointer'}`}
            >
              <ShoppingBag size={18} />
              Buy Now
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-3.5 flex items-start gap-3 transition-colors hover:border-[#3a3a3a]">
              <div className="w-8 h-8 rounded-lg bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-white shrink-0">
                <ShieldCheck size={16} />
              </div>
              <div>
                <strong className="block text-xs font-medium text-white mb-0.5">100% Authentic</strong>
                <span className="text-[11px] text-[#555] font-light">Guaranteed authenticity</span>
              </div>
            </div>
            <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl p-3.5 flex items-start gap-3 transition-colors hover:border-[#3a3a3a]">
              <div className="w-8 h-8 rounded-lg bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-white shrink-0">
                <Truck size={16} />
              </div>
              <div>
                <strong className="block text-xs font-medium text-white mb-0.5">Express Shipping</strong>
                <span className="text-[11px] text-[#555] font-light">PAN India delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={[{ ...product, size: selectedSize, qty }]}
        totalAmount={product.price * qty}
      />
    </div>
  );
}
