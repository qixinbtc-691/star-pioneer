import React, { useEffect, useRef } from 'react';

const Starfield: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const stars: { x: number; y: number; z: number; size: number; speed: number; color: string }[] = [];
    const meteors: { x: number; y: number; len: number; speed: number; opacity: number; color: string }[] = [];
    const numStars = 1500; // Optimized from 2000

    const initStars = () => {
      stars.length = 0;
      const colors = ['#ffffff', '#e0e7ff', '#fae8ff', '#dcfce7', '#fff7ed', '#bae6fd'];
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width - canvas.width / 2,
          y: Math.random() * canvas.height - canvas.height / 2,
          z: Math.random() * canvas.width,
          size: Math.random() * 1.5 + 0.1, 
          speed: Math.random() * 10 + 2, // Wider range of speeds
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    const spawnMeteor = () => {
      if (Math.random() > 0.92) { // More frequent meteors
        const colors = ['#ffffff', '#818cf8', '#22d3ee', '#f472b6'];
        meteors.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height / 2,
          len: Math.random() * 300 + 150, 
          speed: Math.random() * 35 + 25, 
          opacity: 1,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Central Wormhole/Destination Glow
      const wormholeGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, canvas.width * 0.5);
      wormholeGrad.addColorStop(0, 'rgba(99, 102, 241, 0.15)');
      wormholeGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = wormholeGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle Nebula Glows
      const time = Date.now() * 0.0005;
      const nebulaX = centerX + Math.sin(time) * 300;
      const nebulaY = centerY + Math.cos(time * 0.7) * 300;
      
      const grad = ctx.createRadialGradient(nebulaX, nebulaY, 0, nebulaX, nebulaY, canvas.width);
      grad.addColorStop(0, 'rgba(79, 70, 229, 0.1)'); 
      grad.addColorStop(0.5, 'rgba(147, 51, 234, 0.05)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Stars
      stars.forEach((star) => {
        star.z -= star.speed;

        if (star.z <= 0) {
          star.z = canvas.width;
          star.x = Math.random() * canvas.width - canvas.width / 2;
          star.y = Math.random() * canvas.height - canvas.height / 2;
        }

        const k = 128.0 / star.z;
        const px = star.x * k + centerX;
        const py = star.y * k + centerY;

        if (px >= 0 && px <= canvas.width && py >= 0 && py <= canvas.height) {
          const size = star.size * k;
          const shade = Math.min(1, 1 - star.z / canvas.width);
          
          ctx.fillStyle = star.color;
          ctx.globalAlpha = shade;
          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();

          // Warp speed trails - shorter to keep "dotted" feel
          ctx.strokeStyle = star.color;
          ctx.globalAlpha = shade * 0.4;
          ctx.lineWidth = size;
          ctx.beginPath();
          ctx.moveTo(px, py);
          const prevK = 128.0 / (star.z + star.speed * 1.2); // Shorter trail
          const ppx = star.x * prevK + centerX;
          const ppy = star.y * prevK + centerY;
          ctx.lineTo(ppx, ppy);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });

      // Draw Meteors
      spawnMeteor();
      meteors.forEach((m, i) => {
        m.x -= m.speed;
        m.y += m.speed * 0.3;
        m.opacity -= 0.015;

        if (m.opacity <= 0 || m.x < -m.len || m.y > canvas.height + m.len) {
          meteors.splice(i, 1);
          return;
        }

        const grad = ctx.createLinearGradient(m.x, m.y, m.x + m.len, m.y - m.len * 0.3);
        grad.addColorStop(0, m.color);
        grad.addColorStop(1, 'transparent');
        
        ctx.strokeStyle = grad;
        ctx.globalAlpha = m.opacity;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + m.len, m.y - m.len * 0.3);
        ctx.stroke();
        ctx.globalAlpha = 1;
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-0 pointer-events-none will-change-transform"
    />
  );
};

export default React.memo(Starfield);
