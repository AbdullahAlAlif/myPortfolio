import { Mail, Github, Linkedin, Twitter, ExternalLink } from 'lucide-react';
import { PortfolioData } from '../../types';

interface AboutSectionProps {
  data: PortfolioData;
}

export default function AboutSection({ data }: AboutSectionProps) {
  return (
    <section id="about" className="py-32 px-8 md:px-24">
      <div className="max-w-6xl mx-auto glass-card rounded-[40px] p-12 md:p-20 flex flex-col md:flex-row items-center gap-16">
        <div className="relative group">
          <div className="absolute -inset-4 bg-primary/20 rounded-[50px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-64 h-64 md:w-80 md:h-80 rounded-[40px] overflow-hidden border border-white/10 relative">
            <img 
              src={data.about.imageUrl} 
              alt="Me" 
              className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" 
              referrerPolicy="no-referrer" 
            />
          </div>
        </div>
        <div className="flex-1 space-y-8">
          <div className="space-y-4">
            <h2 className="text-sm font-black tracking-[0.4em] text-primary uppercase">THE VISION</h2>
            <h3 className="text-5xl font-black tracking-tighter">Product Engineer | Web & AI</h3>
          </div>
          <p className="text-xl text-muted-foreground leading-relaxed font-serif italic">
            "{data.about.bio}"
          </p>
          
          {/* Skills Badges */}
          <div className="flex flex-wrap gap-2 pt-4">
            {data.about.badges?.map((badge: string, i: number) => (
              <span 
                key={i} 
                className="px-4 py-2 bg-secondary border border-border rounded-full text-xs font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-colors"
              >
                {badge}
              </span>
            ))}
          </div>

          {/* Social Links */}
          <div className="flex gap-4 pt-6">
            <a 
              href="https://mail.google.com/mail/?view=cm&fs=1&to=alif126426@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-red-600 text-white rounded-xl hover:scale-110 hover:shadow-xl hover:shadow-red-600/30 transition-all flex items-center justify-center font-bold"
              title="Send Message via Gmail"
            >
              <Mail size={20} />
            </a>
            {data.about.socialLinks?.map((link, i) => (
              <a 
                key={i} 
                href={link.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-3 bg-foreground text-background rounded-xl hover:scale-110 transition-transform flex items-center justify-center"
              >
                {link.platform === 'Github' && <Github size={20} />}
                {link.platform === 'LinkedIn' && <Linkedin size={20} />}
                {link.platform === 'Twitter' && <Twitter size={20} />}
                {link.platform !== 'Github' && link.platform !== 'LinkedIn' && link.platform !== 'Twitter' && <ExternalLink size={20} />}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
