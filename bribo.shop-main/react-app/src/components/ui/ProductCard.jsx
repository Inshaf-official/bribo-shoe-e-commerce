import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/format';
import { motion } from 'framer-motion';

export default function ProductCard({ product, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: index * 0.04 }}
      className="col-span-12 sm:col-span-6 lg:col-span-3 bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl overflow-hidden flex flex-col no-underline relative z-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#3d3d3d] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.65),_0_0_20px_rgba(255,255,255,0.015)] hover:z-20 group"
    >
      <Link to={`/product/${product.id}`} className="block flex-1 flex flex-col">
        {/* Image Area with Bottom Grounding */}
        <div className="overflow-hidden border-b border-[#1c1c1c]/80 relative bg-black/10">
          <img 
            src={product.image?.startsWith('http') || product.image?.startsWith('data:') ? product.image : `/${product.image}`} 
            alt={product.name} 
            loading="lazy" 
            className="w-full aspect-square object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
        </div>

        {/* Handcrafted Editorial Content Area */}
        <div className="p-5 flex flex-col flex-1 justify-between relative z-20">
          {/* Title Area */}
          <div className="mb-4">
            <h3 className="font-heading text-[15px] font-medium text-white leading-relaxed tracking-[0.3px] group-hover:text-white/95 transition-colors">
              {product.name}
            </h3>
          </div>
          
          {/* Divider & Metadata Section */}
          <div className="pt-3.5 border-t border-[#1c1c1c] flex items-center justify-between w-full mt-auto">
            {/* Price Badge - Subtle & Unboxed for Editorial Realism */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[8px] text-white/30 tracking-[1.5px] uppercase font-meta font-medium">Price</span>
              <span className="font-price text-sm text-white/90 font-medium tracking-wide">
                {formatINR(product.price)}
              </span>
            </div>

            {/* Stock Badge - Compact Micro-badge with Pulse Dot */}
            {product.inStock === false ? (
              <span className="bg-red-500/5 border border-red-500/10 text-red-400/90 rounded-md px-2.5 py-1 text-[8.5px] tracking-[1.2px] uppercase font-medium font-meta flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-red-500/60" />
                Sold Out
              </span>
            ) : (
              <span className="bg-green-500/5 border border-green-500/10 text-green-400/90 rounded-md px-2.5 py-1 text-[8.5px] tracking-[1.2px] uppercase font-medium font-meta flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400/80 shadow-[0_0_6px_rgba(74,222,128,0.4)] animate-pulse" />
                In Stock
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
