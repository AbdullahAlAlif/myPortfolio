import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { askAI } from '../services/geminiService';
import { PortfolioData } from '../types';

interface AIChatProps {
  portfolioData: PortfolioData;
}

export default function AIChat({ portfolioData }: AIChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: 'Hi! I am the portfolio assistant. Ask me anything about the developer!' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const context = `
      The developer's bio is: ${portfolioData.about.bio}.
      Their skills include: ${portfolioData.skills.map((s) => `${s.title} (${s.year})`).join(', ')}.
      Featured projects: ${portfolioData.projects.map((p) => p.title).join(', ')}.
    `;
    
    const response = await askAI(userMsg, context);
    setMessages(prev => [...prev, { role: 'ai', text: response || "I'm not sure about that." }]);
    setLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-80 h-96 bg-card backdrop-blur-2xl border border-border rounded-[32px] shadow-3xl flex flex-col overflow-hidden"
          >
            <div className="p-5 border-b border-border bg-foreground/5 flex justify-between items-center">
              <span className="font-black text-[10px] tracking-widest uppercase flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div> AI ASSISTANT
              </span>
              <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform">
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4 font-serif italic text-sm">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === 'user' ? 'bg-primary text-primary-foreground font-sans not-italic' : 'bg-secondary/50 border border-border'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && <div className="text-[10px] uppercase font-black tracking-widest text-muted-foreground animate-pulse">Processing...</div>}
            </div>
            <div className="p-4 border-t border-border flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                className="flex-1 bg-secondary/50 rounded-2xl px-4 py-3 text-xs outline-none border border-transparent focus:border-primary/30 transition-all uppercase tracking-widest font-black"
              />
              <button onClick={handleSend} className="w-10 h-10 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center hover:scale-105 transition-transform">
                <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-foreground text-background rounded-2xl shadow-xl flex items-center justify-center hover:rotate-12 hover:scale-110 transition-all border border-border"
      >
        <div className="text-[10px] font-black tracking-tighter">AI</div>
      </button>
    </div>
  );
}
