import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PortfolioData } from '../../types';

interface ProjectsSectionProps {
  data: PortfolioData;
}

export default function ProjectsSection({ data }: ProjectsSectionProps) {
  return (
    <section id="projects" className="py-32 px-8 md:px-24 border-t border-border">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col items-center mb-20 space-y-4">
          <h2 className="text-sm font-black tracking-[0.4em] text-primary uppercase">EXPLORE MY</h2>
          <h3 className="text-6xl font-black tracking-tighter uppercase">DIGITAL ARCHIVE</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 auto-rows-[300px]">
          {data.projects.map((proj, i) => (
            <motion.a
              href={proj.githubUrl}
              target="_blank"
              key={proj.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -8, scale: 0.98 }}
              className={`${proj.span === 'md:col-span-2' ? 'md:col-span-8' : 'md:col-span-4'} relative rounded-[40px] overflow-hidden group border border-border flex flex-col p-8 transition-all`}
            >
              {/* Background Image with grayscale filter */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={proj.img} 
                  alt={proj.title} 
                  className="w-full h-full object-cover grayscale opacity-20 transition-all duration-700 group-hover:grayscale-0 group-hover:opacity-40 group-hover:scale-105" 
                  referrerPolicy="no-referrer" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
              </div>

              <div className="mt-auto relative z-10 space-y-4">
                <div className="flex justify-between items-start">
                  <h4 className="text-4xl font-black tracking-tighter uppercase leading-[0.9]">{proj.title}</h4>
                  <ArrowRight className="text-primary group-hover:translate-x-2 transition-transform" />
                </div>
                <div className="h-1 w-12 bg-primary transition-all group-hover:w-24"></div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
