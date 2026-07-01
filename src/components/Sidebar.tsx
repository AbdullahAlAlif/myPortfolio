import { useState } from 'react';
import { Home, User, Zap, Briefcase, Mail, Sun, Moon, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'About', path: '#about', icon: <User size={20} /> },
    { name: 'Skills', path: '#skills', icon: <Zap size={20} /> },
    { name: 'Projects', path: '#projects', icon: <Briefcase size={20} /> },
    { name: 'Contact', path: '#contact', icon: <Mail size={20} /> },
  ];

  const handleNavClick = (path: string) => {
    if (path.startsWith('#')) {
      const element = document.getElementById(path.substring(1));
      element?.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-6 left-6 z-50 p-2 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 md:hidden"
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        className={`fixed left-0 top-0 h-full w-20 z-40 bg-card/80 backdrop-blur-md border-r border-border flex flex-col items-center py-10 gap-12 transition-transform md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-black text-primary-foreground text-xl">
          AAA
        </div>

        <nav className="flex flex-col gap-8">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item.path)}
              className="p-2 text-muted-foreground hover:text-primary transition-colors hover:scale-110"
              title={item.name}
            >
              {item.icon}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-6">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link
            to="/login"
            className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all scale-90 hover:scale-100"
          >
            <Zap size={18} />
          </Link>
        </div>
      </motion.aside>
    </>
  );
}
