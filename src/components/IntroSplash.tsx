import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { GlassSlabLogo } from '@/components/glass-slab-logo';

interface IntroSplashProps {
  onScatterStart: () => void;
  onComplete: () => void;
}

interface Mote {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  alpha: number;
  baseAlpha: number;
  color: string;
  haloColor: string;
  kind: 'glow' | 'pinpoint' | 'glint';
  orbitAngle: number;
  orbitRadiusX: number;
  orbitRadiusY: number;
  orbitSpeed: number;
  wobblePhase: number;
  wobbleFreq: number;
  burstSpeed: number;
  burstAngle: number;
  drag: number;
}

const MOTE_COLORS = [
  { core: '#7F011F', halo: 'rgba(127, 1, 31, 0.28)' },
  { core: '#9E1132', halo: 'rgba(158, 17, 50, 0.24)' },
  { core: '#2D5F4E', halo: 'rgba(45, 95, 78, 0.26)' },
  { core: '#4B8974', halo: 'rgba(75, 137, 116, 0.22)' },
  { core: '#C89B6E', halo: 'rgba(200, 155, 110, 0.26)' },
  { core: '#FFFFFF', halo: 'rgba(255, 255, 255, 0.55)' },
];

export function IntroSplash({ onScatterStart, onComplete }: IntroSplashProps) {
  const [phase, setPhase] = useState<'enter' | 'scatter'>('enter');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<'enter' | 'scatter'>('enter');
  const scatterStartedAtRef = useRef<number>(0);
  const scatterTriggeredRef = useRef(false);
  const completedRef = useRef(false);
  const onScatterStartRef = useRef(onScatterStart);
  const onCompleteRef = useRef(onComplete);
  onScatterStartRef.current = onScatterStart;
  onCompleteRef.current = onComplete;

  const triggerScatter = () => {
    if (scatterTriggeredRef.current) return;
    scatterTriggeredRef.current = true;
    phaseRef.current = 'scatter';
    scatterStartedAtRef.current = performance.now();
    setPhase('scatter');
    onScatterStartRef.current();
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const enterDuration = reduced ? 700 : 2350;
    const scatterDuration = reduced ? 450 : 1200;

    const scatterTimer = window.setTimeout(() => {
      triggerScatter();
    }, enterDuration);

    const completeTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    }, enterDuration + scatterDuration);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerScatter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(scatterTimer);
      window.clearTimeout(completeTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'scatter') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scatterDuration = reduced ? 450 : 1200;
    const timer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    }, scatterDuration);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = reduced ? 40 : 96;
    const minDim = Math.min(width, height);
    const maxDiag = Math.hypot(width, height);

    const motes: Mote[] = Array.from({ length: count }, (_, i) => {
      const goldenAngle = i * 2.399963229728653;
      const radialFactor = 0.22 + Math.pow(Math.random(), 0.72) * 0.78;
      const rx = minDim * 0.16 + radialFactor * minDim * 0.24;
      const ry = rx * (0.68 + Math.random() * 0.28);
      const palette = MOTE_COLORS[i % MOTE_COLORS.length];
      const depth = 0.45 + Math.random() * 0.85;
      const kindRoll = Math.random();
      const kind: Mote['kind'] =
        kindRoll < 0.42 ? 'glow' : kindRoll < 0.82 ? 'pinpoint' : 'glint';

      const startX = width / 2 + Math.cos(goldenAngle) * rx;
      const startY = height / 2 + Math.sin(goldenAngle) * ry;

      return {
        x: startX,
        y: startY,
        prevX: startX,
        prevY: startY,
        vx: 0,
        vy: 0,
        radius:
          kind === 'glow'
            ? (3.2 + Math.random() * 5.2) * depth
            : (1.4 + Math.random() * 2.4) * depth,
        depth,
        alpha: 0,
        baseAlpha: (kind === 'glow' ? 0.34 : 0.68) * (0.65 + depth * 0.35),
        color: palette.core,
        haloColor: palette.halo,
        kind,
        orbitAngle: goldenAngle,
        orbitRadiusX: rx,
        orbitRadiusY: ry,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.08 + Math.random() * 0.16),
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleFreq: 1.2 + Math.random() * 1.6,
        burstSpeed: maxDiag * (0.36 + Math.random() * 0.62) * (0.7 + depth * 0.45),
        burstAngle: goldenAngle + (Math.random() - 0.5) * 0.45,
        drag: 0.942 + Math.random() * 0.025,
      };
    });

    let burstApplied = false;
    let lastTime = performance.now();
    const mountTime = lastTime;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      const elapsed = (now - mountTime) / 1000;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;

      if (phaseRef.current === 'scatter' && !burstApplied) {
        burstApplied = true;
        for (const m of motes) {
          const outAngle = Math.atan2(m.y - cy, m.x - cx) + (Math.random() - 0.5) * 0.32;
          m.burstAngle = outAngle;
          m.vx = Math.cos(outAngle) * m.burstSpeed;
          m.vy = Math.sin(outAngle) * m.burstSpeed;
          m.prevX = m.x;
          m.prevY = m.y;
        }
      }

      const scatterElapsed =
        phaseRef.current === 'scatter' ? (now - scatterStartedAtRef.current) / 1000 : 0;

      for (const m of motes) {
        m.prevX = m.x;
        m.prevY = m.y;

        if (phaseRef.current === 'enter') {
          m.orbitAngle += m.orbitSpeed * dt;
          const breath = 1 + Math.sin(elapsed * m.wobbleFreq + m.wobblePhase) * 0.035;
          const targetX = cx + Math.cos(m.orbitAngle) * m.orbitRadiusX * breath;
          const targetY = cy + Math.sin(m.orbitAngle) * m.orbitRadiusY * breath;
          m.x += (targetX - m.x) * Math.min(1, dt * 4);
          m.y += (targetY - m.y) * Math.min(1, dt * 4);

          const fadeIn = Math.min(1, Math.max(0, (elapsed - 0.15) / 0.85));
          const shimmer = 0.82 + 0.18 * Math.sin(elapsed * 2.2 + m.wobblePhase);
          m.alpha = m.baseAlpha * fadeIn * shimmer;
        } else {
          const damping = Math.pow(m.drag, dt * 60);
          m.vx *= damping;
          m.vy *= damping;

          // Subtle organic drift perpendicular to travel vector as motes settle out
          const sway = Math.sin(scatterElapsed * 4.5 + m.wobblePhase) * 32 * dt;
          m.x += m.vx * dt - Math.sin(m.burstAngle) * sway;
          m.y += m.vy * dt + Math.cos(m.burstAngle) * sway;

          const fadeT = Math.max(0, Math.min(1, (scatterElapsed - 0.25) / 0.85));
          const easeFade = 1 - fadeT * fadeT * (3 - 2 * fadeT);
          m.alpha = m.baseAlpha * easeFade;
        }

        if (m.alpha <= 0.008) continue;

        ctx.save();
        ctx.globalAlpha = m.alpha;

        if (m.kind === 'glow') {
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 2.6);
          grad.addColorStop(0, m.color);
          grad.addColorStop(0.35, m.haloColor);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius * 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (m.kind === 'glint') {
          ctx.strokeStyle = m.color;
          ctx.lineWidth = Math.max(1, m.radius * 0.45);
          ctx.lineCap = 'round';
          const arm = m.radius * 1.55;
          ctx.beginPath();
          ctx.moveTo(m.x - arm, m.y);
          ctx.lineTo(m.x + arm, m.y);
          ctx.moveTo(m.x, m.y - arm);
          ctx.lineTo(m.x, m.y + arm);
          ctx.stroke();
        } else {
          if (phaseRef.current === 'scatter' && scatterElapsed < 0.75) {
            ctx.strokeStyle = m.haloColor;
            ctx.lineWidth = m.radius * 1.1;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(m.prevX - m.vx * 0.025, m.prevY - m.vy * 0.025);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const isScattering = phase === 'scatter';

  return (
    <div
      onClick={triggerScatter}
      className={`fixed inset-0 z-50 no-print flex items-center justify-center overflow-hidden select-none ${
        isScattering ? 'pointer-events-none' : 'cursor-pointer'
      }`}
      aria-label="Maloxie brand intro"
    >
      {/* Studio radial spotlight scrim over live Plasma */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isScattering ? 0 : 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 backdrop-blur-xl"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(251, 246, 232, 0.90) 0%, rgba(245, 235, 208, 0.84) 44%, rgba(235, 217, 178, 0.78) 100%)',
        }}
      />

      {/* Soft optical backlight behind the GlassSlabLogo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={
          isScattering
            ? { opacity: 0, scale: 1.25 }
            : { opacity: 0.85, scale: 1 }
        }
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
        className="absolute w-[28rem] h-[28rem] sm:w-[36rem] sm:h-[36rem] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.72) 0%, rgba(245, 235, 208, 0.25) 45%, rgba(127, 1, 31, 0.04) 70%, transparent 100%)',
        }}
      />

      {/* Full-screen luminous mote scatter canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Centered Editorial Lockup: GlassSlabLogo + Maloxie */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={
          isScattering
            ? { opacity: 0, scale: 1.05, y: -8, filter: 'blur(8px)' }
            : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
        }
        transition={
          isScattering
            ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <div className="w-56 h-40 sm:w-72 sm:h-52">
          <GlassSlabLogo
            logo="/assets/maloxie-logo.png"
            aria-label="Maloxie"
            slabs={30}
            logoScale={0.86}
            colors={['#7F011F', '#9D1234', '#C47D64', '#2D5F4E']}
            backgroundColor="transparent"
            lightColor="#FFFFFF"
            ambient={0.1}
            exposure={1.24}
            reflectivity={1.05}
            ior={1.45}
            tilt={5}
            intro={true}
            introDuration={1.3}
            samples={56}
          />
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 14, letterSpacing: '0.02em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '-0.03em' }}
          transition={{ duration: 0.75, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[2.75rem] sm:text-[3.5rem] leading-none font-bold text-[#7F011F] mt-1"
        >
          Maloxie
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="w-10 h-px bg-[#7F011F]/25 mt-4 mb-3 origin-center"
        />

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="text-sm font-medium text-[#1F1215]/60 tracking-[0.02em]"
        >
          Study Planner & Focus System
        </motion.p>
      </motion.div>

      {/* Subtle bottom skip hint */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: isScattering ? 0 : 0.45 }}
        transition={{ duration: 0.5, delay: isScattering ? 0 : 1.0 }}
        className="absolute bottom-8 z-10 text-xs font-medium text-[#1F1215] tracking-wide pointer-events-none"
      >
        Click anywhere to enter
      </motion.span>
    </div>
  );
}
