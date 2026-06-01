import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/admin/dashboard');
      }
    });
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-[#0f0f0f] border border-[#2a2a2a] rounded-2xl p-8 shadow-[0_24px_48px_rgba(0,0,0,0.4)]"
      >
        <div className="text-center mb-8">
          <h1 className="font-heading text-[32px] text-white tracking-[1px] mb-2">RESTRICTED ACCESS</h1>
          <p className="text-[#aaa] text-sm font-light">Enter credentials to access admin dashboard.</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg text-center">
              {error}
            </div>
          )}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-black border border-[#2a2a2a] rounded-xl h-[48px] px-4 text-sm text-white outline-none transition-all focus:border-[#555] focus:shadow-[0_0_0_3px_rgba(255,255,255,0.05)]"
            />
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] tracking-[2px] uppercase text-[#555] font-medium">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-black border border-[#2a2a2a] rounded-xl h-[48px] px-4 text-sm text-white outline-none transition-all focus:border-[#555] focus:shadow-[0_0_0_3px_rgba(255,255,255,0.05)]"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="bg-white text-black border-none rounded-xl h-[50px] font-body text-sm font-medium tracking-[0.3px] transition-all hover:bg-gray-200 active:scale-[0.98] mt-2 disabled:opacity-50 flex justify-center items-center cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
            ) : (
              'Login'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
