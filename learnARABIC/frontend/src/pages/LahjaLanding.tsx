import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './LahjaLanding.css';
import LandingNav from '../components/landing/LandingNav';
import MarqueeStrip from '../components/landing/MarqueeStrip';
import CompareSection from '../components/landing/CompareSection';
import FAQSection from '../components/landing/FAQSection';
import ScrollRoadmap from '../components/landing/ScrollRoadmap';

/* ── SVG Icons ────────────────────────────────────────────────── */
const IcoSpark = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
);
const IcoUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IcoLoop = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>
);
const IcoChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);
const IcoAward = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="6"/><path d="M12 14v8"/><path d="M8 18l4-4 4 4"/>
  </svg>
);
const IcoCal = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

/* ── Data ─────────────────────────────────────────────────────── */
const DIALECTS = [
  { id: 'levant',  ar: 'الشامي',  en: 'Levantine',      region: 'Lebanon · Syria · Jordan',    accent: '#1A6B55', img: '/levantine.png', desc: 'Musical Mediterranean Arabic — the language of poetry, Arab cinema and the creative class.' },
  { id: 'egypt',   ar: 'المصري',  en: 'Egyptian',        region: 'Egypt · Sudan',               accent: '#B85C38', img: '/egyptian.png',  desc: 'The most widely understood dialect on earth. An ideal entry point for any Arabic learner.' },
  { id: 'gulf',    ar: 'الخليجي', en: 'Khaleeji',        region: 'Saudi · UAE · Kuwait · Oman', accent: '#8B6914', img: '/khaleej.png',   desc: 'Deep-rooted Bedouin cadence with rich poetic vocabulary — indispensable for Gulf business.' },
  { id: 'morocco', ar: 'المغربي', en: 'Moroccan',        region: 'Morocco · Algeria · Tunisia', accent: '#6B3FA0', img: '/morrocan.png',  desc: 'A living tapestry of classical Arabic, French and Amazigh — vibrant and distinctive.' },
  { id: 'msa',     ar: 'الفصحى', en: 'Modern Standard', region: 'All Arab countries',          accent: '#006D77', img: '/ms.png',        desc: 'The formal written and broadcast language — essential for media, education and literature.' },
];

const FEATURES = [
  { Icon: IcoSpark, title: 'AI Dialect Coach',    desc: 'Real-time pronunciation, grammar and vocabulary feedback powered by Claude and GPT-4o. Like having a tutor available every hour of the day.' },
  { Icon: IcoUsers, title: 'Native Tutors 24/7',  desc: '200+ certified native speakers across all five dialects. Live 1-on-1 sessions available in every timezone, every day.' },
  { Icon: IcoLoop,  title: 'Daily Learning Loop', desc: 'Spaced-repetition flashcards, daily dialect challenges and weakness analysis — personalised and auto-generated overnight.' },
  { Icon: IcoChart, title: 'Progress Analytics',  desc: 'AI-generated weekly sprint plans and weakness heat-maps give you a precise view of exactly where to focus next.' },
  { Icon: IcoAward, title: 'Rank System',         desc: 'Earn XP from every session, challenge and flashcard review. Climb through dialect ranks as your fluency grows.' },
  { Icon: IcoCal,   title: 'Flexible Booking',    desc: 'Book 25-minute or full-hour sessions. On-demand AI conversation available at any time between your live lessons.' },
];

const STEPS = [
  { n: '01', title: 'Choose Your Dialect', desc: 'Select Egyptian, Levantine, Gulf, Moroccan or Modern Standard. Every curriculum is built entirely around your dialect and goals.' },
  { n: '02', title: 'Map Your Level',      desc: 'A short assessment calibrates your starting point. Your AI coach and lesson plan adapt to you — not the other way around.' },
  { n: '03', title: 'Practice Every Day',  desc: 'AI-generated challenges, spaced flashcards and pronunciation drills keep your progress continuous between live sessions.' },
  { n: '04', title: 'Fluency with Tutors', desc: 'Book live 1-on-1 sessions with certified native speakers and build the conversational confidence that matters in real life.' },
];

const PLANS = [
  { name: 'Starter', price: '$109', period: '/month',    sessions: '5 sessions',  hot: false, features: ['5 live tutor sessions', 'Unlimited AI dialect chat', 'Daily challenge access', 'Basic progress dashboard'] },
  { name: 'Growth',  price: '$259', period: '/month',    sessions: '12 sessions', hot: false, features: ['12 live tutor sessions', 'Unlimited AI dialect chat', '2 proficiency assessments', 'Full analytics dashboard', '1 course included'] },
  { name: 'Pro',     price: '$499', period: '/2 months', sessions: '25 sessions', hot: true,  features: ['25 live tutor sessions', 'Unlimited AI + voice chat', '3 proficiency assessments', '3 courses included', 'Weekly AI sprint plan', 'Priority scheduling'] },
  { name: 'Elite',   price: '$999', period: '/3 months', sessions: '50 sessions', hot: false, features: ['50 live tutor sessions', 'Full AI + voice access', '5 proficiency assessments', 'All courses unlocked', 'Priority tutor matching', 'Dedicated account support'] },
];

const REVIEWS = [
  { name: 'Michael Chen',   role: 'Software Engineer — San Francisco', init: 'MC', q: 'Lahja transformed my Arabic entirely. The AI coach caught pronunciation nuances I had been getting wrong for months. Conversationally confident in under three months.' },
  { name: 'Amara Diallo',   role: 'UN Programme Officer — Geneva',     init: 'AD', q: 'The dialect specialisation is remarkable. I needed Gulf Arabic specifically for my work — Lahja built a curriculum around exactly that. Nothing else comes close.' },
  { name: 'Laura Martinez', role: 'Business Consultant — Madrid',      init: 'LM', q: 'The best professional investment I have made in years. Gulf clients genuinely appreciate that I speak Khaleeji — it opens conversations simply not possible otherwise.' },
];

const CHECK = (
  <svg className="ll-plan__check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2 8 6 12 14 4"/>
  </svg>
);

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

/* ── Animated counter ─────────────────────────────────────────── */
function useCountUp(to: number, dec = 0) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const dur = 1600;
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - t0) / dur, 1);
            const e = 1 - Math.pow(1 - p, 3);
            setVal(e * to);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);
  return { display: dec ? val.toFixed(dec) : String(Math.round(val)), ref };
}

function StatNum({ to, suf, label, dec = 0 }: { to: number; suf: string; label: string; dec?: number }) {
  const { display, ref } = useCountUp(to, dec);
  return (
    <div className="ll-num" ref={ref}>
      <strong>{display}{suf}</strong>
      <span>{label}</span>
    </div>
  );
}

/* ── Typing animation ─────────────────────────────────────────── */
const TYPING_PHRASES = [
  { ar: 'أهلاً وسهلاً',           en: 'Welcome — Egyptian Arabic' },
  { ar: 'كيف حالك يا صديقي؟',    en: 'How are you, my friend? — Levantine' },
  { ar: 'وش أخبارك؟',             en: 'What\'s your news? — Khaleeji' },
  { ar: 'لاباس عليك؟',            en: 'Are you okay? — Moroccan Darija' },
  { ar: 'مساء الخير والسرور',     en: 'Good evening — Modern Standard' },
  { ar: 'الله يعطيك العافية',     en: 'May God grant you health — Gulf' },
];

function TypingSection() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [cursorOn, setCursorOn] = useState(true);
  const tmr = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const phrase = TYPING_PHRASES[phraseIdx].ar;
    const speed = deleting ? 55 : 100;
    if (!deleting && displayed === phrase) {
      tmr.current = setTimeout(() => setDeleting(true), 2000);
      return;
    }
    if (deleting && displayed === '') {
      setDeleting(false);
      setPhraseIdx(i => (i + 1) % TYPING_PHRASES.length);
      return;
    }
    tmr.current = setTimeout(() => {
      setDisplayed(d => deleting ? d.slice(0, -1) : phrase.slice(0, d.length + 1));
    }, speed);
    return () => { if (tmr.current) clearTimeout(tmr.current); };
  }, [displayed, deleting, phraseIdx]);

  useEffect(() => {
    const id = setInterval(() => setCursorOn(v => !v), 520);
    return () => clearInterval(id);
  }, []);

  const { en } = TYPING_PHRASES[phraseIdx];

  return (
    <section className="ll-typing-sec">
      <div className="ll-typing-sec__glow" aria-hidden />
      <div className="ll-wrap">
        <p className="ll-typing-sec__eyebrow">Arabic sounds like this</p>
        <div className="ll-typing-sec__card">
          <div className="ll-typing-sec__bar">
            <span className="ll-typing-sec__dot ll-typing-sec__dot--r" />
            <span className="ll-typing-sec__dot ll-typing-sec__dot--y" />
            <span className="ll-typing-sec__dot ll-typing-sec__dot--g" />
            <span className="ll-typing-sec__title">Lahja — Live Practice</span>
          </div>
          <div className="ll-typing-sec__body">
            <p className="ll-typing-sec__label">{en}</p>
            <p className="ll-typing-sec__ar" dir="rtl">
              {displayed}
              <span className={`ll-typing-sec__cursor${cursorOn ? ' ll-typing-sec__cursor--on' : ''}`}>|</span>
            </p>
          </div>
        </div>
        <p className="ll-typing-sec__sub">
          Native Arabic typed in real time — one of five distinct dialects you can learn on Lahja.
        </p>
      </div>
    </section>
  );
}

/* ── TiltCard — cursor-tracked 3D tilt wrapper ───────────────── */
function TiltCard({
  children, className, isRight, inDelay,
}: {
  children: React.ReactNode;
  className: string;
  isRight: boolean;
  inDelay: number;
}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 280, damping: 24 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 280, damping: 24 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width  - 0.5);
    my.set((e.clientY - r.top)  / r.height - 0.5);
  };
  const handleLeave = () => { mx.set(0); my.set(0); };

  return (
    <motion.div
      initial={{ opacity: 0, x: isRight ? 72 : -72, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: isRight ? 72 : -72, filter: 'blur(4px)' }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: inDelay }}
      viewport={{ once: false, margin: '-60px' }}
    >
      <motion.div
        className={className}
        style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ── Component ────────────────────────────────────────────────── */
const LahjaLanding: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const go = () => navigate(isAuthenticated ? '/bundle-selection' : '/register?next=/bundle-selection');
  const goDialect = () => navigate(isAuthenticated ? '/dialect-selection' : '/register?next=/dialect-selection');
  const [activeDi, setActiveDi] = useState(0);

  return (
    <>
    <LandingNav />
    <ScrollRoadmap />
    <div className="ll" id="top">

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="ll-hero">
        <div className="ll-hero__bg" aria-hidden />
        <div className="ll-wrap">
          <div className="ll-hero__layout">

            {/* Copy */}
            <motion.div className="ll-hero__copy" variants={fadeUp} initial="hidden" animate="visible">
              <span className="ll-pill">AI-Powered Arabic Learning Platform</span>
              <h1 className="ll-hero__h1">
                Speak Arabic<br />
                <em>like a native.</em>
              </h1>
              <p className="ll-hero__sub">
                Lahja pairs an AI dialect coach with live certified native tutors —
                Egyptian, Levantine, Gulf, Moroccan or Modern Standard.
                Real fluency, built around you.
              </p>
              <div className="ll-hero__actions">
                <button className="ll-btn ll-btn--primary ll-btn--lg" onClick={go}>
                  Start Learning Free
                </button>
                <a href="#dialects" className="ll-btn ll-btn--ghost">
                  Explore Dialects
                </a>
              </div>
              <p className="ll-hero__fine">No credit card required &nbsp;·&nbsp; 7-day money-back guarantee</p>
            </motion.div>

            {/* UI Mockup */}
            <motion.div
              className="ll-hero__mockup-wrap"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.75, delay: 0.18, ease: [0.22,1,0.36,1] } }}
            >
              <div className="ll-mock__badge ll-mock__badge--tl">
                <strong>Lesson complete</strong>
                <span>Gulf · Unit 3 · 94%</span>
              </div>
              <div className="ll-mock__badge ll-mock__badge--br">
                <strong>+120 XP</strong>
                <span>Daily streak: 14 days</span>
              </div>

              <div className="ll-mock">
                <div className="ll-mock__chrome">
                  <div className="ll-mock__dots"><span /><span /><span /></div>
                  <span className="ll-mock__title">Lahja — AI Coach</span>
                  <span className="ll-mock__live">
                    <span className="ll-mock__live-dot" />Live
                  </span>
                </div>
                <div className="ll-mock__chat">
                  <div className="ll-mock__msg ll-mock__msg--ai">
                    <div className="ll-mock__bubble">
                      <span className="ll-mock__ar">كيف حالك؟ وش أخبارك؟</span>
                      <span className="ll-mock__tr">How are you? What's your news? (Khaleeji)</span>
                    </div>
                  </div>
                  <div className="ll-mock__msg ll-mock__msg--user">
                    <div className="ll-mock__bubble">الحمد لله، بخير</div>
                  </div>
                  <div className="ll-mock__msg ll-mock__msg--ai">
                    <div className="ll-mock__bubble">
                      <span className="ll-mock__ar">ممتاز! نطقك تحسّن كثير</span>
                      <span className="ll-mock__tr">Excellent! Your pronunciation has improved a lot.</span>
                    </div>
                  </div>
                  <div className="ll-mock__msg ll-mock__msg--ai">
                    <div className="ll-mock__typing"><span /><span /><span /></div>
                  </div>
                </div>
                <div className="ll-mock__foot">
                  <div className="ll-mock__prog-hd">
                    <span>Pronunciation score</span>
                    <span className="ll-mock__prog-pct">87%</span>
                  </div>
                  <div className="ll-mock__prog-track">
                    <div className="ll-mock__prog-fill" style={{ width: '87%' }} />
                  </div>
                  <div className="ll-mock__session">
                    <span className="ll-mock__session-dot" />
                    <div>
                      <strong>Next tutor session</strong>
                      <span>Tomorrow, 9 AM — Hassan (Gulf)</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── TRUST BAR ─────────────────────────────────────── */}
      <div className="ll-trust">
        <div className="ll-wrap">
          <div className="ll-trust__stats">
            {[
              { value: '12,000+', label: 'Active Learners' },
              { value: '200+',    label: 'Native Tutors' },
              { value: '50+',     label: 'Countries' },
              { value: '4.9 ★',  label: 'Average Rating' },
            ].map(({ value, label }) => (
              <div key={label} className="ll-trust__stat">
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="ll-trust__cities">
            <span className="ll-trust__cities-label">Active in</span>
            {['New York','London','Dubai','Paris','Toronto','Singapore','Berlin','Sydney'].map(c => (
              <span key={c} className="ll-trust__pill">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section className="ll-sec ll-sec--white" id="features">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">What You Get</span>
            <h2 className="ll-h2">A complete Arabic learning system</h2>
            <p className="ll-lead">AI precision and human expertise working together in a single platform built for serious learners.</p>
          </div>
          <div className="ll-bento">

            {/* 1 — Hero: AI Dialect Coach — slides from left */}
            <motion.div
              className="ll-bf ll-bf--hero"
              initial={{ opacity: 0, x: -60, scale: 0.96 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ scale: 1.015, transition: { duration: 0.22 } }}
            >
              <span className="ll-bf__tag">AI-Powered · GPT-4o + Claude</span>
              <div className="ll-bf__icon-wrap ll-bf__icon-wrap--inv"><IcoSpark /></div>
              <h3 className="ll-bf__h">AI Dialect Coach</h3>
              <p className="ll-bf__p">Real-time pronunciation, grammar and vocabulary feedback powered by Claude and GPT-4o. Like having a tutor available every hour of the day.</p>
              <div className="ll-bf__chips">
                <span>Pronunciation</span><span>Grammar</span><span>Vocabulary</span>
              </div>
              <div className="ll-bf__ar" aria-hidden>المدرب الذكي</div>
            </motion.div>

            {/* 2 — Tall: Native Tutors — drops from top */}
            <motion.div
              className="ll-bf ll-bf--tall"
              initial={{ opacity: 0, y: -48, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ y: -6, transition: { duration: 0.22 } }}
            >
              <div className="ll-bf__ar ll-bf__ar--pale" aria-hidden>معلم</div>
              <div className="ll-bf__stat">200<sup>+</sup></div>
              <div className="ll-bf__icon-wrap"><IcoUsers /></div>
              <h3 className="ll-bf__h">Native Tutors 24/7</h3>
              <p className="ll-bf__p">Certified native speakers across all five dialects. Live 1-on-1 sessions in every timezone, every day.</p>
            </motion.div>

            {/* 3 — Small: Daily Loop — slides up */}
            <motion.div
              className="ll-bf ll-bf--sm"
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <div className="ll-bf__icon-wrap"><IcoLoop /></div>
              <h3 className="ll-bf__h">Daily Learning Loop</h3>
              <p className="ll-bf__p">Spaced-repetition flashcards, daily dialect challenges and weakness analysis — personalised and auto-generated overnight.</p>
            </motion.div>

            {/* 4 — Small: Progress Analytics — slides up */}
            <motion.div
              className="ll-bf ll-bf--sm"
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <div className="ll-bf__icon-wrap"><IcoChart /></div>
              <h3 className="ll-bf__h">Progress Analytics</h3>
              <p className="ll-bf__p">AI-generated weekly sprint plans and weakness heat-maps give you a precise view of exactly where to focus next.</p>
            </motion.div>

            {/* 5 — Small: Rank System — slides up */}
            <motion.div
              className="ll-bf ll-bf--sm"
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.26 }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <div className="ll-bf__icon-wrap ll-bf__icon-wrap--gold"><IcoAward /></div>
              <h3 className="ll-bf__h">Rank System</h3>
              <p className="ll-bf__p">Earn XP from every session, challenge and flashcard review. Climb through dialect ranks as your fluency grows.</p>
            </motion.div>

            {/* 6 — Wide: Flexible Booking — slides from right */}
            <motion.div
              className="ll-bf ll-bf--wide"
              initial={{ opacity: 0, x: 60, scale: 0.97 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              viewport={{ once: false, margin: '-40px' }}
              whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
            >
              <div className="ll-bf__icon-wrap ll-bf__icon-wrap--lg"><IcoCal /></div>
              <div className="ll-bf__wide-body">
                <h3 className="ll-bf__h">Flexible Booking</h3>
                <p className="ll-bf__p">Book 25-minute or full-hour sessions. On-demand AI conversation available at any time between your live lessons.</p>
              </div>
              <div className="ll-bf__wide-tags">
                <span>25-min session</span>
                <span>60-min session</span>
                <span>On-demand AI</span>
                <span>Any timezone</span>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── DIALECTS ──────────────────────────────────────── */}
      <section className="ll-sec ll-sec--cream" id="dialects">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Five Distinct Worlds</span>
            <h2 className="ll-h2">Arabic is not one language</h2>
            <p className="ll-lead">Each dialect carries centuries of culture, poetry and identity. Choose yours.</p>
          </div>

          <div className="ll-dsel">
            {/* Left: feature panel */}
            <AnimatePresence mode="wait">
              <motion.div
                key={DIALECTS[activeDi].id}
                className="ll-dsel__panel"
                style={{
                  '--dc': DIALECTS[activeDi].accent,
                  ...(DIALECTS[activeDi].img ? {
                    backgroundImage: `url(${DIALECTS[activeDi].img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  } : {}),
                } as React.CSSProperties}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="ll-dsel__panel-ar" aria-hidden>{DIALECTS[activeDi].ar}</div>
                <div className="ll-dsel__panel-body">
                  <span className="ll-dsel__panel-num">{String(activeDi + 1).padStart(2, '0')} / {String(DIALECTS.length).padStart(2, '0')}</span>
                  <h3 className="ll-dsel__panel-en">{DIALECTS[activeDi].en} Arabic</h3>
                  <p className="ll-dsel__panel-region">{DIALECTS[activeDi].region}</p>
                  <p className="ll-dsel__panel-desc">{DIALECTS[activeDi].desc}</p>
                  <button className="ll-btn ll-btn--primary" onClick={goDialect}>
                    Start {DIALECTS[activeDi].en} →
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Right: selector tabs */}
            <div className="ll-dsel__list">
              {DIALECTS.map((d, i) => (
                <button
                  key={d.id}
                  className={`ll-dsel__tab${activeDi === i ? ' ll-dsel__tab--active' : ''}`}
                  style={{ '--dc': d.accent } as React.CSSProperties}
                  onMouseEnter={() => setActiveDi(i)}
                  onClick={() => setActiveDi(i)}
                >
                  <span className="ll-dsel__tab-ar">{d.ar}</span>
                  <div className="ll-dsel__tab-info">
                    <strong>{d.en}</strong>
                    <span>{d.region}</span>
                  </div>
                  <span className="ll-dsel__tab-arrow">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MarqueeStrip />

      <CompareSection />

      {/* ── HOW IT WORKS — 3D Timeline ─────────────────── */}
      <section className="ll-sec ll-sec--white" id="how">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Your Journey</span>
            <h2 className="ll-h2">Four steps to fluency</h2>
            <p className="ll-lead">From complete beginner to confident speaker — Lahja guides every stage of the journey.</p>
          </div>

          <div className="ll-tl">
            <motion.div
              className="ll-tl__rail"
              aria-hidden
              initial={{ scaleY: 0, opacity: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: false, margin: '-40px' }}
              style={{ transformOrigin: 'top center' }}
            />
            {STEPS.map((s, i) => {
              const isRight = i % 2 === 1;
              const card = (
                <TiltCard
                  key={s.n}
                  className={`ll-tl__card${isRight ? ' ll-tl__card--right' : ''}`}
                  isRight={isRight}
                  inDelay={i * 0.09}
                >
                  <div className="ll-tl__card-inner">
                    <span className="ll-tl__step-label">Step {s.n}</span>
                    <h3 className="ll-tl__title">{s.title}</h3>
                    <p className="ll-tl__desc">{s.desc}</p>
                  </div>
                </TiltCard>
              );
              return (
                <div key={s.n} className="ll-tl__row">
                  {!isRight ? card : <div className="ll-tl__spacer" />}
                  <div className="ll-tl__node-col">
                    <motion.div
                      className="ll-tl__node"
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1], delay: i * 0.09 + 0.15 }}
                      viewport={{ once: false, margin: '-60px' }}
                    >
                      <span className="ll-tl__node-num">{s.n}</span>
                    </motion.div>
                  </div>
                  {isRight ? card : <div className="ll-tl__spacer" />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TYPING ANIMATION ──────────────────────────────── */}
      <TypingSection />

      {/* ── STATS ─────────────────────────────────────────── */}
      {/* ── PRICING ───────────────────────────────────────── */}
      <section className="ll-sec ll-sec--white" id="pricing">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Pricing</span>
            <h2 className="ll-h2">Choose your learning path</h2>
            <p className="ll-lead">Every plan includes live tutor sessions, AI coaching and flexible scheduling.</p>
          </div>
          <div className="ll-plans">
            {PLANS.map((p, i) => (
              <motion.div
                key={p.name}
                className={`ll-plan${p.hot ? ' ll-plan--hot' : ''}`}
                style={{ transformPerspective: 900 }}
                initial={{ opacity: 0, y: 36, rotateX: 8 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 }}
                viewport={{ once: true, margin: '-20px' }}
                whileHover={{
                  y: -10,
                  rotateY: p.hot ? 0 : 3,
                  scale: p.hot ? 1.03 : 1.02,
                  transition: { duration: 0.28, ease: 'easeOut' },
                }}
              >
                {p.hot && <div className="ll-plan__badge">Most Popular</div>}
                <div className="ll-plan__hd">
                  <p className="ll-plan__name">{p.name}</p>
                  <div className="ll-plan__price">
                    <b>{p.price}</b><em>{p.period}</em>
                  </div>
                  <p className="ll-plan__sessions">{p.sessions}</p>
                </div>
                <ul className="ll-plan__list">
                  {p.features.map(f => (
                    <li key={f}>{CHECK}<span>{f}</span></li>
                  ))}
                </ul>
                <button
                  className={`ll-plan__btn${p.hot ? ' ll-plan__btn--prim' : ''}`}
                  onClick={go}
                >
                  {p.hot ? 'Start Learning' : 'Get Started'}
                </button>
              </motion.div>
            ))}
          </div>
          <p className="ll-plans-note">Cancel anytime &nbsp;·&nbsp; No hidden fees &nbsp;·&nbsp; 7-day money-back guarantee</p>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────── */}
      <section className="ll-sec ll-sec--cream" id="reviews">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Testimonials</span>
            <h2 className="ll-h2">Trusted by thousands of learners</h2>
          </div>
          <div className="ll-reviews">
            {REVIEWS.map((r, i) => (
              <motion.div
                key={r.name}
                className="ll-review"
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-30px' }}
              >
                <div className="ll-review__mark">"</div>
                <p className="ll-review__q">{r.q}</p>
                <div className="ll-review__author">
                  <div className="ll-review__av">{r.init}</div>
                  <div className="ll-review__info">
                    <strong>{r.name}</strong>
                    <span>{r.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <FAQSection />

    </div>
    </>
  );
};

export default LahjaLanding;
