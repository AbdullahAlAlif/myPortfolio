import { motion } from 'motion/react';
import { Sun, Moon, Download, Briefcase } from 'lucide-react';
import { HeroScene } from '../ThreeComponents';
import { PortfolioData } from '../../types';

interface HeroSectionProps {
  data: PortfolioData;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function HeroSection({ data, theme, toggleTheme }: HeroSectionProps) {
  return (
    <section id="home" className="min-h-screen flex flex-col md:flex-row items-center justify-center p-8 md:p-24 relative overflow-hidden">
      <div className="flex-1 space-y-8 z-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-[10px] tracking-[0.3em] font-black text-primary uppercase">Espresso-Powered Engineering</span>
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
        </div>
        
        <motion.h1 
          initial={{ opacity: 0, x: -20, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="font-black-h1"
        >
          HELLO <span className="text-primary">I'M</span><br/>Abdullah AL Alif
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, x: -15, y: 5 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="text-lg text-muted-foreground max-w-md italic font-serif leading-relaxed"
        >
          Crafting digital experiences through elegant code and architectural precision. Specializing in modern web systems.
        </motion.p>

        <div className="flex gap-6 pt-4 items-center">
          <button 
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-xs font-black tracking-widest px-10 py-5 bg-foreground text-background rounded-full hover:bg-primary transition-all uppercase cursor-pointer"
          >
            /Projects
          </button>
          <button 
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-xs font-black tracking-widest px-10 py-5 border-2 border-border text-foreground rounded-full hover:bg-white/5 transition-all uppercase cursor-pointer"
          >
            Contact
          </button>
          <button
            onClick={toggleTheme}
            className="p-5 rounded-full border-2 border-border hover:bg-primary hover:border-primary hover:text-white transition-all text-foreground cursor-pointer"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {data.about.cvUrl ? (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="pt-2"
          >
            <a 
              href={data.about.cvUrl}
              download="Abdullah_Al_Alif_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 text-[10px] font-black tracking-[0.2em] uppercase px-12 py-5 bg-primary text-white rounded-2xl hover:scale-105 hover:shadow-2xl hover:shadow-primary/20 transition-all border border-primary/20"
            >
              <Download size={14} className="" /> Download Curriculum Vitae
            </a>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="pt-2"
          >
            <div className="inline-flex items-center gap-3 text-[10px] font-black tracking-[0.2em] uppercase px-12 py-5 bg-card text-muted-foreground/40 rounded-2xl border border-dashed border-border select-none cursor-not-allowed">
              <Briefcase size={14} /> CV Placeholder 
            </div>
          </motion.div>
        )}
      </div>
      <motion.div 
        initial={{ opacity: 0, x: 20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1 relative flex justify-center items-center"
      >
        <div className="absolute inset-0 bg-primary/20 blur-[120px] rounded-full scale-150 -z-10"></div>
        <HeroScene />
      </motion.div>
    </section>
  );
}
