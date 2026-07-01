import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  twinkleSpeed: number;
  parallax: number;
  color: string;
}

interface CosmicDust {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  dx: number;
  dy: number;
  length: number;
  opacity: number;
  speed: number;
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    let dust: CosmicDust[] = [];
    let shootingStars: ShootingStar[] = [];

    // Smooth mouse coordinates relative to the center
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const init = () => {
      stars = [];
      dust = [];
      shootingStars = [];

      const width = canvas.width;
      const height = canvas.height;

      if (theme === 'dark') {
        // A. Generate 250 Twinkling Background Stars
        for (let i = 0; i < 250; i++) {
          const size = Math.random() * 1.5 + 0.3; // sizes: 0.3px to 1.8px
          // Smaller stars are deeper, larger stars are closer
          const parallax = (size / 1.8) * 0.04; 
          
          stars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size,
            phase: Math.random() * Math.PI * 2,
            twinkleSpeed: Math.random() * 0.02 + 0.005,
            parallax,
            // Vary colors slightly for temperature: white, soft blue, pale yellow
            color: Math.random() > 0.8 
              ? 'rgba(147, 197, 253, 0.9)' // pale blue
              : Math.random() > 0.9 
                ? 'rgba(253, 230, 138, 0.9)' // pale gold/yellow
                : 'rgba(255, 255, 255, 0.9)'
          });
        }

        // B. Generate 50 Floating Cosmic Dust Particles
        const dustColors = [
          'rgba(96, 165, 250, 0.08)', // soft translucent blue
          'rgba(192, 132, 252, 0.08)', // soft translucent purple
          'rgba(56, 189, 248, 0.06)'   // soft cyan
        ];

        for (let i = 0; i < 50; i++) {
          dust.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 20 + 10, // larger soft nebula blobs
            vx: (Math.random() - 0.5) * 0.15, // drifting slowly
            vy: (Math.random() - 0.5) * 0.15,
            color: dustColors[Math.floor(Math.random() * dustColors.length)]
          });
        }
      } else {
        // Soft minimalist light mode floating elements (warm summer breeze vibes)
        for (let i = 0; i < 40; i++) {
          dust.push({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 4 + 2,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3 - 0.1, // slightly drifting upwards
            color: `rgba(99, 102, 241, ${Math.random() * 0.05 + 0.02})`
          });
        }
      }
    };

    const draw = () => {
      // Clear with correct mode colors: transparent to reveal high quality background CSS
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Interpolate smooth mouse tracking
      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      if (theme === 'dark') {
        // --- 1. Draw Twinkling Background Stars (250 count) with Cosmic Parallax ---
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];

          // Progressive twinkle phase
          s.phase += s.twinkleSpeed;
          const currentOpacity = Math.sin(s.phase) * 0.45 + 0.55;

          // Parallax relative to smooth target mouse shifts
          let sx = s.x - currentMouseX * s.parallax;
          let sy = s.y - currentMouseY * s.parallax;

          // Wrap around canvas boundaries to avoid stars clipping completely out
          if (sx < 0) sx += canvas.width;
          if (sx > canvas.width) sx -= canvas.width;
          if (sy < 0) sy += canvas.height;
          if (sy > canvas.height) sy -= canvas.height;

          ctx.fillStyle = s.color;
          ctx.globalAlpha = currentOpacity;
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1.0;

        // --- 2. Draw Floating Cosmic Dust (50 Particles) ---
        for (let i = 0; i < dust.length; i++) {
          const d = dust[i];

          // Slowly float
          d.x += d.vx;
          d.y += d.vy;

          // Wrap back around if offstage
          if (d.x < -d.size) d.x = canvas.width + d.size;
          if (d.x > canvas.width + d.size) d.x = -d.size;
          if (d.y < -d.size) d.y = canvas.height + d.size;
          if (d.y > canvas.height + d.size) d.y = -d.size;

          // Soft nebula glow using radial paths
          const gradient = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.size);
          gradient.addColorStop(0, d.color);
          gradient.addColorStop(0.5, d.color.replace('0.08', '0.03').replace('0.06', '0.02'));
          gradient.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // --- 3. Draw Ambient Shooting Stars (Tiny 0.8% tick rate) ---
        if (Math.random() < 0.008 && shootingStars.length < 3) {
          shootingStars.push({
            x: Math.random() * canvas.width * 0.8,
            y: Math.random() * canvas.height * 0.4,
            dx: Math.random() * 8 + 8, // Diagonal high-speed
            dy: Math.random() * 4 + 4,
            length: Math.random() * 80 + 70, // 70-150px length
            opacity: 1.0,
            speed: Math.random() * 1.5 + 1.2
          });
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const ss = shootingStars[i];

          // Paint gradient trail streak
          const trailX = ss.x - ss.dx * (ss.length / 100);
          const trailY = ss.y - ss.dy * (ss.length / 100);

          const grad = ctx.createLinearGradient(trailX, trailY, ss.x, ss.y);
          grad.addColorStop(0, 'rgba(147, 197, 253, 0)');
          grad.addColorStop(1, `rgba(147, 197, 253, ${ss.opacity * 0.7})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(trailX, trailY);
          ctx.lineTo(ss.x, ss.y);
          ctx.stroke();

          // Advance physics
          ss.x += ss.dx * ss.speed;
          ss.y += ss.dy * ss.speed;
          ss.opacity -= 0.025; // fade away naturally

          // Prune dead shooting stars
          if (ss.opacity <= 0 || ss.x > canvas.width || ss.y > canvas.height) {
            shootingStars.splice(i, 1);
          }
        }
      } else {
        // --- Warm twilight/light breeze fallback rendering ---
        for (let i = 0; i < dust.length; i++) {
          const d = dust[i];
          d.x += d.vx;
          d.y += d.vy;

          if (d.x < -d.size) d.x = canvas.width + d.size;
          if (d.x > canvas.width + d.size) d.x = -d.size;
          if (d.y < -d.size) d.y = canvas.height + d.size;
          if (d.y > canvas.height + d.size) d.y = -d.size;

          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Offset relative to viewport center
      targetMouseX = e.clientX - window.innerWidth / 2;
      targetMouseY = e.clientY - window.innerHeight / 2;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    
    // Trigger initial positioning & kick off animation frame loop
    handleResize();
    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      id="starfield"
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, pointerEvents: 'none' }}
    />
  );
}
