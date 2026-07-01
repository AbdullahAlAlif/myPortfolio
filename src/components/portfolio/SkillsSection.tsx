import { motion } from 'motion/react';
import { PortfolioData } from '../../types';

interface SkillsSectionProps {
  data: PortfolioData;
}

export default function SkillsSection({ data }: SkillsSectionProps) {
  return (
    <section id="skills" className="py-32 px-8 md:px-24 border-t border-border">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-24">
          <h2 className="text-sm font-black tracking-[0.4em] text-primary uppercase">Journey Pipeline</h2>
          <div className="h-[1px] flex-1 bg-border mx-8 opacity-20"></div>
        </div>
        
        <div className="relative">
          {/* The Pipeline Line */}
          <div className="absolute left-0 md:left-12 top-0 bottom-0 w-px bg-border/30">
            <motion.div 
              className="absolute top-0 left-0 w-full bg-primary origin-top"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2, ease: "easeInOut" }}
              style={{ height: '100%' }}
            />
          </div>

          <div className="space-y-40 relative">
            {data.skills.map((skill, i) => (
              <motion.div 
                key={skill.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ 
                  duration: 1, 
                  delay: 0.1,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="flex flex-col md:flex-row gap-12 items-start relative group pl-8 md:pl-24"
              >
                {/* Point Marker */}
                <div className="absolute left-[-4.5px] md:left-[43.5px] top-6 w-2.5 h-2.5 rounded-full bg-background border-2 border-primary z-10 group-hover:scale-150 transition-transform duration-500"></div>

                <span className="text-5xl md:text-7xl font-black text-foreground/10 font-mono tracking-tighter group-hover:text-primary/20 transition-all duration-700 select-none">
                  {skill.year}
                </span>
                
                <div className="pt-2">
                  <motion.h3 
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 + (i * 0.1) }}
                    className="text-3xl md:text-5xl font-black mb-6 tracking-tighter uppercase group-hover:text-primary transition-colors duration-500"
                  >
                    {skill.title}
                  </motion.h3>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.3 + (i * 0.1) }}
                    className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl group-hover:text-foreground transition-colors duration-500"
                  >
                    {skill.desc}
                  </motion.p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
