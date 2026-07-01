import { useState, useEffect } from 'react';
import ParticleBackground from './ParticleBackground';
import AIChat from './AIChat';
import HeroSection from './portfolio/HeroSection';
import AboutSection from './portfolio/AboutSection';
import SkillsSection from './portfolio/SkillsSection';
import ProjectsSection from './portfolio/ProjectsSection';
import ContactSection from './portfolio/ContactSection';
import { useTheme } from '../context/ThemeContext';
import { PortfolioData } from '../types';

export default function Portfolio() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const { theme, toggleTheme } = useTheme();
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/portfolio')
      .then(res => {
        if (!res.ok) throw new Error('API Error');
        return res.json();
      })
      .then(setData)
      .catch(err => {
        console.error('Portfolio Fetch Error:', err);
        setError('Connection lost. Please refresh.');
      });
  }, []);

  if (error && !data) {
    return (
      <div className="h-screen flex items-center justify-center bg-background text-red-500 font-mono px-8 text-center uppercase tracking-widest text-xs">
        [ Fatal Error: {error} ]<br/>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 p-4 border border-red-500 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
        >
          Retry Link
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-screen flex items-center justify-center font-mono bg-background text-foreground">
        Loading Experience...
      </div>
    );
  }

  return (
    <div className="md:ml-20 min-h-screen bg-transparent transition-colors duration-500">
      <ParticleBackground />
      <AIChat portfolioData={data} />

      <HeroSection data={data} theme={theme} toggleTheme={toggleTheme} />
      <AboutSection data={data} />
      <SkillsSection data={data} />
      <ProjectsSection data={data} />
      <ContactSection />

      <footer className="py-24 px-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="text-xl font-black uppercase tracking-tighter italic">AAA // Digital Craftsman.</div>
        <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black tracking-[0.5em] uppercase text-foreground/80 italic select-none">
          <span>Coffee</span>
          <span>Code</span>
          <span>Commit</span>
          <span>Create</span>
        </div>
        <div className="text-xs font-mono text-muted-foreground uppercase opacity-50 font-bold">@ {new Date().getFullYear()} - Abdullah Al Alif</div>
      </footer>
    </div>
  );
}
