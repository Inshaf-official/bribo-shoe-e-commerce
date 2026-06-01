import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProducts, fetchProductsFromSupabase } from '../data/products';
import ProductCard from '../components/ui/ProductCard';
import { useState, useEffect } from 'react';

export default function Home() {
  const [productList, setProductList] = useState(() => getProducts());

  useEffect(() => {
    const views = parseInt(localStorage.getItem('briboPageViews') || '0', 10);
    localStorage.setItem('briboPageViews', (views + 1).toString());

    fetchProductsFromSupabase().then(fetched => {
      setProductList(fetched);
    });
  }, []);

  const trending = productList.filter(p => p.featured).length > 0 
    ? productList.filter(p => p.featured).slice(0, 4) 
    : productList.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[radial-gradient(1200px_500px_at_10%_-10%,rgba(255,255,255,0.03),transparent),radial-gradient(1100px_500px_at_90%_-10%,rgba(255,255,255,0.02),transparent)] flex items-center min-h-[68vh] py-18">
        <div className="max-w-[1280px] mx-auto px-8 w-full grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h1 className="font-heading text-[clamp(48px,6vw,84px)] leading-[0.95] m-0 mb-4 text-white">
              SNEAKERS<br />THAT DEFINE<br />YOU.
            </h1>
            <p className="text-[#aaaaaa] text-[clamp(16px,2vw,18px)] font-light mb-6 leading-[1.6] max-w-[480px]">
              Explore the most exclusive collection of premium sneakers delivered right to your doorstep.
            </p>
            <Link 
              to="/products"
              className="inline-flex items-center justify-center font-body text-[13px] font-medium px-5 h-[50px] rounded-xl bg-white text-black transition-all duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:opacity-90 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-[0_8px_24px_rgba(255,255,255,0.15)] active:translate-y-0 active:scale-95"
            >
              SHOP NEW ARRIVALS
            </Link>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
            className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-[18px] p-[18px] overflow-hidden shadow-[0_24px_48px_rgba(0,0,0,0.65)]"
          >
            <video src="/Black and White Modern Business Animated Social Media Graphic.mp4" autoPlay loop muted playsInline className="w-full rounded-xl" />
          </motion.div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="py-18 max-w-[1280px] mx-auto px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <h2 className="font-heading text-[40px] text-white mb-2 tracking-[1px]">TRENDING NOW</h2>
          <p className="text-sm text-[#aaaaaa] font-light mb-8">The most hyped drops of the season.</p>
        </motion.div>
        
        <div className="grid grid-cols-12 gap-6">
          {trending.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* Categories / Banner */}
      <section className="py-18 max-w-[1280px] mx-auto px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative h-[300px] rounded-2xl overflow-hidden group"
          >
            <img src="/hred.jpg" alt="Collection" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[0.8s] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
              <h3 className="font-heading text-3xl text-white mb-2 tracking-wide">SUMMER COLLECTION</h3>
              <Link to="/products" className="text-sm text-white underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors w-fit">Explore collection</Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 }}
            className="relative h-[300px] rounded-2xl overflow-hidden group"
          >
            <img src="/nikejordan black.jpg" alt="Classics" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[0.8s] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
              <h3 className="font-heading text-3xl text-white mb-2 tracking-wide">THE CLASSICS</h3>
              <Link to="/products" className="text-sm text-white underline underline-offset-4 decoration-white/50 hover:decoration-white transition-colors w-fit">Shop classics</Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
