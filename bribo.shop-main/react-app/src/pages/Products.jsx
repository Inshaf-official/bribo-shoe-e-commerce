import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { getProducts, fetchProductsFromSupabase } from '../data/products';
import ProductCard from '../components/ui/ProductCard';
import { Search, ChevronDown } from 'lucide-react';

export default function Products() {
  const [productList, setProductList] = useState(() => getProducts());
  const [search, setSearch] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  useEffect(() => {
    fetchProductsFromSupabase().then(fetched => {
      setProductList(fetched);
    });
  }, []);

  const filteredProducts = useMemo(() => {
    return productList.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchSize = !sizeFilter || p.sizes.includes(sizeFilter);
      return matchSearch && matchSize;
    });
  }, [productList, search, sizeFilter]);

  const sizes = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

  return (
    <div className="py-18 max-w-[1280px] mx-auto px-8 min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <h2 className="font-heading text-[40px] text-white mb-2 tracking-[1px]">ALL PRODUCTS</h2>
        <p className="text-sm text-[#aaaaaa] font-light mb-8">Select a product to view details and sizes.</p>
        
        <div className="flex gap-3 mb-8 items-stretch flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#555] pointer-events-none" size={16} />
            <input 
              type="text" 
              placeholder="Search products (e.g., phantom, running)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-full min-h-[50px] bg-[#0f0f0f] border border-[#2a2a2a] rounded-xl pl-11 pr-4 text-sm text-white font-body outline-none transition-all duration-200 focus:border-[#555] focus:shadow-[0_0_0_3px_rgba(255,255,255,0.05)]"
            />
          </div>
          
          <div className="relative w-full sm:w-[220px] select-none">
            <div 
              className={`flex items-center justify-between px-4 min-h-[50px] bg-[#0f0f0f] border rounded-xl text-sm text-white font-body cursor-pointer transition-all duration-200 ${isSelectOpen ? 'border-[#555] shadow-[0_0_0_3px_rgba(255,255,255,0.05)]' : 'border-[#2a2a2a]'}`}
              onClick={() => setIsSelectOpen(!isSelectOpen)}
            >
              <span>{sizeFilter ? `EU ${sizeFilter}` : 'Filter by size'}</span>
              <ChevronDown className={`text-[#555] transition-transform duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${isSelectOpen ? 'rotate-180' : ''}`} size={16} />
            </div>
            
            <motion.div 
              initial={false}
              animate={{ 
                opacity: isSelectOpen ? 1 : 0, 
                y: isSelectOpen ? 0 : -10,
                pointerEvents: isSelectOpen ? 'auto' : 'none'
              }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="absolute top-[calc(100%+8px)] left-0 right-0 bg-[#0f0f0f]/85 backdrop-blur-md border border-[#2a2a2a] rounded-xl p-1.5 z-50 shadow-[0_12px_32px_rgba(0,0,0,0.4)] max-h-[240px] overflow-y-auto"
            >
              <div 
                className={`p-2.5 rounded-lg text-sm cursor-pointer transition-colors ${!sizeFilter ? 'bg-white text-black font-medium' : 'text-[#aaa] hover:bg-white/5 hover:text-white'}`}
                onClick={() => { setSizeFilter(''); setIsSelectOpen(false); }}
              >
                All Sizes
              </div>
              {sizes.map(s => (
                <div 
                  key={s}
                  className={`p-2.5 rounded-lg text-sm cursor-pointer transition-colors ${sizeFilter === s ? 'bg-white text-black font-medium' : 'text-[#aaa] hover:bg-white/5 hover:text-white'}`}
                  onClick={() => { setSizeFilter(s); setIsSelectOpen(false); }}
                >
                  EU {s}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-12 gap-6">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))
        ) : (
          <div className="col-span-12 py-12 text-center text-[#555]">
            No products found matching your search.
          </div>
        )}
      </div>
    </div>
  );
}
