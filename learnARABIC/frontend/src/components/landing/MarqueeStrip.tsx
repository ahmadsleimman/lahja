import React, { useEffect, useRef, useState } from 'react';
import './MarqueeStrip.css';

const ALL_PHRASES = [
  { ar: 'مرحباً',              en: 'Hello' },
  { ar: 'كيف حالك؟',          en: 'How are you?' },
  { ar: 'شكراً جزيلاً',        en: 'Thank you' },
  { ar: 'صباح الخير',          en: 'Good morning' },
  { ar: 'أحبك',               en: 'I love you' },
  { ar: 'يلا',                en: "Let's go" },
  { ar: 'إنشالله',             en: 'God willing' },
  { ar: 'حبيبي',               en: 'My dear' },
  { ar: 'ماشاء الله',          en: 'Wonderful' },
  { ar: 'أهلاً وسهلاً',        en: 'Welcome' },
  { ar: 'والله',               en: 'Honestly' },
  { ar: 'يعطيك العافية',       en: 'Bless you' },
  { ar: 'بخير',               en: 'I\'m fine' },
  { ar: 'تكرم',               en: 'With pleasure' },
  { ar: 'وش أخبارك؟',          en: 'What\'s up?' },
];

interface Bubble {
  id: number;
  phrase: { ar: string; en: string };
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  opacity: number;
}

let nextId = 0;

const MarqueeStrip: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const lastSpawnRef = useRef<number>(0);
  const phraseIdxRef = useRef(0);

  // Spawn on mouse move
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };

      const now = Date.now();
      if (now - lastSpawnRef.current > 350) {
        lastSpawnRef.current = now;
        const phrase = ALL_PHRASES[phraseIdxRef.current % ALL_PHRASES.length];
        phraseIdxRef.current++;
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 0.7;
        setBubbles(prev => [
          ...prev.slice(-14),
          {
            id: nextId++,
            phrase,
            x: mouseRef.current.x,
            y: mouseRef.current.y,
            vx: Math.cos(angle) * speed,
            vy: -1.2 - Math.random() * 0.8 + Math.sin(angle) * speed * 0.4,
            scale: 0.7 + Math.random() * 0.5,
            opacity: 1,
          },
        ]);
      }
    };

    el.addEventListener('mousemove', onMove);
    return () => el.removeEventListener('mousemove', onMove);
  }, []);

  // Animate bubbles
  useEffect(() => {
    const tick = () => {
      setBubbles(prev =>
        prev
          .map(b => ({
            ...b,
            x: b.x + b.vx,
            y: b.y + b.vy,
            vy: b.vy + 0.018,
            opacity: b.opacity - 0.008,
          }))
          .filter(b => b.opacity > 0.05)
      );
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div className="mq-row">
      {/* Left: copy */}
      <div className="mq-copy">
        <span className="mq-copy__eyebrow">مفردات حية</span>
        <h2 className="mq-copy__h2">Arabic is alive<br /><em>in every word.</em></h2>
        <p className="mq-copy__p">
          From a simple "مرحباً" to a heartfelt "حبيبي" — every phrase
          carries culture, warmth and identity. Move your cursor over
          the canvas to watch Arabic float to life.
        </p>
        <div className="mq-copy__tags">
          {['Egyptian', 'Levantine', 'Gulf', 'Moroccan', 'MSA'].map(d => (
            <span key={d} className="mq-copy__tag">{d}</span>
          ))}
        </div>
      </div>

      {/* Right: interactive bubble canvas */}
      <div className="mq-canvas-wrap">
        <div className="mq-canvas" ref={containerRef} aria-hidden="true">
          <div className="mq-canvas__hint">Move cursor here</div>
          {bubbles.map(b => (
            <div
              key={b.id}
              className="mq-bubble__pill"
              style={{
                left: b.x,
                top: b.y,
                opacity: b.opacity,
                transform: `translate(-50%, -50%) scale(${b.scale})`,
              }}
            >
              <b>{b.phrase.ar}</b>
              <span>{b.phrase.en}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarqueeStrip;
