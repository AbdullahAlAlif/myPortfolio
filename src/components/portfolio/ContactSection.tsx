import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ContactScene } from '../ThreeComponents';

export default function ContactSection() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, message }),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Send failed');
      setSent(true);
      setEmail('');
      setMessage('');
      setTimeout(() => setSent(false), 5000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to relay message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="py-32 px-8 md:px-24 border-t border-border">
      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 bg-foreground text-background rounded-[60px] p-8 md:p-20 overflow-hidden relative group"
      >
        {/* Animated 3D Contact Element Placeholder Background */}
        <div className="absolute -right-20 top-0 w-[500px] h-[500px] border border-background/10 rounded-full animate-spin-slow -z-0"></div>

        <div className="md:col-span-7 space-y-12 relative z-10">
          <h2 className="text-7xl font-black tracking-tighter uppercase leading-[0.85]">
            Let's <span className="text-primary italic">Build</span><br />Something Great.
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black tracking-[0.3em] opacity-40 uppercase">Your Email</label>
              <input 
                type="email" 
                placeholder="Where can I reach you?" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-background/5 border-b border-background/20 py-4 outline-none font-bold tracking-widest text-base focus:border-primary transition-colors text-background uppercase placeholder:text-background/10 lowercase" 
              />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black tracking-[0.3em] opacity-40 uppercase">Your Idea</label>
              <textarea 
                placeholder="Tell me about your project..." 
                rows={2} 
                value={message}
                onChange={e => setMessage(e.target.value)}
                required
                className="w-full bg-background/5 border-b border-background/20 py-4 outline-none font-bold tracking-widest text-base focus:border-primary transition-colors text-background uppercase placeholder:text-background/10"
              ></textarea>
            </div>

            <button 
              type="submit"
              disabled={sending}
              className="group flex items-center gap-6 text-xs font-black tracking-[0.3em] uppercase hover:text-primary transition-colors disabled:opacity-50 cursor-pointer"
            >
              <span className="relative">
                {sending ? 'Sending Message...' : sent ? 'Message Received' : 'Send Message'}
                <span className="absolute -bottom-2 left-0 h-0.5 w-full bg-primary origin-left scale-x-0 group-hover:scale-x-100 transition-transform"></span>
              </span>
              <div className={`p-4 border border-background/20 rounded-full group-hover:border-primary group-hover:bg-primary group-hover:text-white transition-all ${sending ? 'animate-pulse' : ''}`}>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
            {error && <div className="text-[10px] text-red-500 font-bold uppercase tracking-widest animate-pulse border border-red-500/20 p-3 rounded-lg bg-red-500/5 mt-4">Error: {error}</div>}
          </form>
        </div>

        <div className="md:col-span-5 flex items-center justify-center relative z-10">
          <div className="w-full aspect-square md:aspect-auto">
            <ContactScene />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
