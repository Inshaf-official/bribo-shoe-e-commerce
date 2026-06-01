import { motion } from 'framer-motion';
import { Mail, MessageCircle, MapPin } from 'lucide-react';

export default function Contact() {
  return (
    <div className="py-18 max-w-[1280px] mx-auto px-8 min-h-[70vh]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <h2 className="font-heading text-[40px] text-white mb-2 tracking-[1px] text-center">GET IN TOUCH</h2>
        <p className="text-sm text-[#aaaaaa] font-light mb-12 text-center">We're here to help you secure your next pair.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-300 hover:border-[#444] hover:-translate-y-1 hover:shadow-lg">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white mb-4">
              <MessageCircle size={20} />
            </div>
            <strong className="text-white font-medium mb-2">WhatsApp</strong>
            <p className="text-[#aaa] text-sm font-light mb-4">Fastest way to reach us for orders and queries.</p>
            <a href="https://wa.me/918891529943" target="_blank" rel="noopener noreferrer" className="mt-auto text-sm text-white underline underline-offset-4 hover:text-[#aaa] transition-colors">+91 88915 29943</a>
          </div>

          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-300 hover:border-[#444] hover:-translate-y-1 hover:shadow-lg">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white mb-4">
              <Mail size={20} />
            </div>
            <strong className="text-white font-medium mb-2">Email</strong>
            <p className="text-[#aaa] text-sm font-light mb-4">For business inquiries and support.</p>
            <a href="mailto:bribo.kerala@gmail.com" className="mt-auto text-sm text-white underline underline-offset-4 hover:text-[#aaa] transition-colors">bribo.kerala@gmail.com</a>
          </div>

          <div className="bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-8 flex flex-col items-center text-center transition-all duration-300 hover:border-[#444] hover:-translate-y-1 hover:shadow-lg">
            <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white mb-4">
              <MapPin size={20} />
            </div>
            <strong className="text-white font-medium mb-2">Location</strong>
            <p className="text-[#aaa] text-sm font-light mb-4">Based in Kerala, delivering across India.</p>
            <span className="mt-auto text-sm text-[#555] uppercase tracking-wider">Online Store Only</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
