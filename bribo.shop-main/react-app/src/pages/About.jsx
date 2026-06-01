import { motion } from 'framer-motion';

export default function About() {
  return (
    <div className="py-18 max-w-[1280px] mx-auto px-8 min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="max-w-2xl mx-auto text-center"
      >
        <h2 className="font-heading text-[40px] text-white mb-6 tracking-[1px]">ABOUT BRIBO.SHOP</h2>
        <div className="text-left bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-8 shadow-2xl">
          <p className="text-[#aaaaaa] font-light leading-relaxed mb-6">
            Welcome to <strong className="text-white font-medium">BRIBO.SHOP</strong> — your ultimate destination for premium sneakers and streetwear culture in India.
          </p>
          <p className="text-[#aaaaaa] font-light leading-relaxed mb-6">
            Born out of a pure passion for sneaker culture, we source and curate the most sought-after silhouettes from around the world. Whether you're looking for the latest Jordan drops, classic Dunks, or exclusive New Balance collaborations, we ensure you get 100% authentic products.
          </p>
          <p className="text-[#aaaaaa] font-light leading-relaxed mb-6">
            Our mission is simple: to provide a seamless, premium, and trustworthy platform for sneakerheads across India to cop their grails without the stress.
          </p>
          <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-[#2a2a2a]">
            <div>
              <strong className="block text-white text-lg font-heading tracking-wide mb-1">AUTHENTICITY</strong>
              <span className="text-xs text-[#555] uppercase tracking-wider">100% Guaranteed</span>
            </div>
            <div>
              <strong className="block text-white text-lg font-heading tracking-wide mb-1">SHIPPING</strong>
              <span className="text-xs text-[#555] uppercase tracking-wider">PAN India</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
