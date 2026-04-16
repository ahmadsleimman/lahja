import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './ScrollyHomePage.css';

/* ── Dialect scenes ─────────────────────────────────────── */
interface SceneData {
  id: string;
  arabicTitle: string;
  englishTitle: string;
  tag: string;
  heading: string;
  desc: string;
  bullets: string[];
  cta: string;
  symbol: string;
  symbolAr: string;
  accent: string;
  orbColor: string;
  bgFrom: string;
  bgTo: string;
  countries: string;
}

const SCENES: SceneData[] = [
  {
    id: 'hero',
    arabicTitle: 'لهجة',
    englishTitle: 'Lahja',
    tag: 'Your Arabic Journey',
    heading: 'Master Arabic Dialects with Native Tutors & AI',
    desc: 'Lahja connects you with certified native speakers and AI-powered practice across every major Arabic dialect.',
    bullets: ['Live 1-on-1 sessions', 'AI pronunciation feedback', '8 dialects covered'],
    cta: 'Start Learning Free',
    symbol: '🕌',
    symbolAr: 'لهجة عربية',
    accent: '#4ecdc4',
    orbColor: '#006D77',
    bgFrom: '#020d14',
    bgTo: '#041c28',
    countries: 'Egypt · Lebanon · Saudi Arabia · Morocco',
  },
  {
    id: 'levant',
    arabicTitle: 'الشامي',
    englishTitle: 'Levantine',
    tag: 'Levantine Arabic',
    heading: 'The Heart of the Mediterranean',
    desc: 'Spoken across Syria, Lebanon, Jordan and Palestine — the language of poets, filmmakers and storytellers.',
    bullets: ['Musical, melodic intonation', 'Rich in French & Turkish loanwords', 'Dominant in Arab cinema & poetry'],
    cta: 'Explore Levantine',
    symbol: '🌹',
    symbolAr: 'زهرة الياسمين',
    accent: '#4ecdc4',
    orbColor: '#2dada2',
    bgFrom: '#02110e',
    bgTo: '#041c18',
    countries: 'Syria · Lebanon · Jordan · Palestine',
  },
  {
    id: 'gulf',
    arabicTitle: 'الخليجي',
    englishTitle: 'Khaleeji',
    tag: 'Gulf Arabic',
    heading: 'Voice of the Desert & Sea',
    desc: 'Born across the Arabian Peninsula — from Oman to Kuwait. Deep, poetic and steeped in Bedouin heritage.',
    bullets: ['Classical Bedouin roots', 'Rhythmic, poetic cadence', 'Essential for Gulf business'],
    cta: 'Explore Khaleeji',
    symbol: '⛺',
    symbolAr: 'دلة القهوة',
    accent: '#4ecdc4',
    orbColor: '#00897b',
    bgFrom: '#021410',
    bgTo: '#04201a',
    countries: 'Saudi Arabia · UAE · Kuwait · Oman',
  },
  {
    id: 'egypt',
    arabicTitle: 'المصري',
    englishTitle: 'Egyptian',
    tag: 'Egyptian Arabic',
    heading: 'Soul of Arabic Cinema',
    desc: 'The most widely understood dialect — carried on a century of film, television and music across every Arab country.',
    bullets: ['Understood everywhere', 'Dominant in TV, film & music', 'Perfect first dialect'],
    cta: 'Explore Egyptian',
    symbol: '🏺',
    symbolAr: 'فانوس رمضان',
    accent: '#4ecdc4',
    orbColor: '#00796b',
    bgFrom: '#020f0c',
    bgTo: '#031c16',
    countries: 'Egypt · Sudan · Libya',
  },
];

/* ── Stars (fixed positions) ────────────────────────────── */
const STARS = Array.from({ length: 88 }, (_, i) => ({
  id: i,
  top: `${((i * 1373 + 513) % 9700 + 100) / 100}%`,
  left: `${((i * 2137 + 791) % 9800 + 50) / 100}%`,
  size: 1 + (i % 3),
  delay: `${((i * 7) % 49) / 10}s`,
  dur: `${2.5 + (i % 5)}s`,
  opacity: 0.14 + (i % 7) * 0.07,
}));

/* ── Three.js sphere ────────────────────────────────────── */
const GlobeInner: React.FC<{ color: string; distort: number }> = ({ color, distort }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.22;
      meshRef.current.rotation.x += delta * 0.06;
    }
  });
  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.42, 80, 80]} />
      <MeshDistortMaterial color={color} distort={distort} speed={2.2} roughness={0.08} metalness={0.65} />
    </mesh>
  );
};

/* ── Cultural building SVGs ─────────────────────────────── */
const BuildingHero: React.FC = () => (
  <svg viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="cult-svg">
    <rect x="0" y="240" width="320" height="40" rx="4" fill="rgba(78,205,196,0.06)" />
    <path d="M160 80 C110 80 80 110 80 140 L240 140 C240 110 210 80 160 80Z" fill="rgba(78,205,196,0.13)" stroke="rgba(78,205,196,0.42)" strokeWidth="1.5" />
    <ellipse cx="160" cy="140" rx="80" ry="10" fill="rgba(78,205,196,0.08)" />
    <rect x="68" y="110" width="18" height="130" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.32)" strokeWidth="1" />
    <path d="M68 110 C68 96 86 88 86 88 C86 88 104 96 104 110Z" fill="rgba(78,205,196,0.22)" stroke="rgba(78,205,196,0.48)" strokeWidth="1" />
    <rect x="234" y="110" width="18" height="130" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.32)" strokeWidth="1" />
    <path d="M234 110 C234 96 252 88 252 88 C252 88 270 96 270 110Z" fill="rgba(78,205,196,0.22)" stroke="rgba(78,205,196,0.48)" strokeWidth="1" />
    <rect x="98" y="140" width="124" height="100" rx="3" fill="rgba(78,205,196,0.08)" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <path d="M145 240 L145 185 Q160 170 175 185 L175 240Z" fill="rgba(78,205,196,0.16)" stroke="rgba(78,205,196,0.42)" strokeWidth="1" />
    <path d="M108 165 L108 185 Q117 193 126 185 L126 165Z" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    <path d="M194 165 L194 185 Q203 193 212 185 L212 165Z" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    <circle cx="160" cy="72" r="8" fill="none" stroke="rgba(78,205,196,0.65)" strokeWidth="1.5" />
    <path d="M160 64 L162 69 L168 69 L163 73 L165 79 L160 75 L155 79 L157 73 L152 69 L158 69Z" fill="rgba(78,205,196,0.75)" />
    <circle cx="86" cy="84" r="4" fill="rgba(78,205,196,0.55)" stroke="rgba(78,205,196,0.8)" strokeWidth="1" />
    <circle cx="252" cy="84" r="4" fill="rgba(78,205,196,0.55)" stroke="rgba(78,205,196,0.8)" strokeWidth="1" />
    <circle cx="86" cy="84" r="1.5" fill="#4ecdc4" />
    <circle cx="252" cy="84" r="1.5" fill="#4ecdc4" />
    <circle cx="160" cy="64" r="1.5" fill="#4ecdc4" opacity="0.9" />
  </svg>
);

const BuildingLevant: React.FC = () => (
  <svg viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="cult-svg">
    <rect x="0" y="245" width="320" height="35" fill="rgba(78,205,196,0.06)" />
    <rect x="55" y="110" width="210" height="135" rx="3" fill="rgba(78,205,196,0.07)" stroke="rgba(78,205,196,0.26)" strokeWidth="1.2" />
    {[80, 115, 150, 185, 220].map((x, i) => (
      <path key={i} d={`M${x} 160 L${x} 135 Q${x + 12} 122 ${x + 24} 135 L${x + 24} 160Z`} fill="rgba(78,205,196,0.13)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    ))}
    <rect x="45" y="75" width="230" height="38" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.30)" strokeWidth="1" />
    {[55,75,95,115,135,155,175,195,215,235,255].map((x,i) => <line key={i} x1={x} y1="75" x2={x} y2="113" stroke="rgba(78,205,196,0.20)" strokeWidth="1" />)}
    {[82,92,102].map((y,i) => <line key={i} x1="45" y1={y} x2="275" y2={y} stroke="rgba(78,205,196,0.16)" strokeWidth="1" />)}
    <rect x="40" y="62" width="240" height="16" rx="2" fill="rgba(78,205,196,0.12)" stroke="rgba(78,205,196,0.32)" strokeWidth="1" />
    {[48,68,88,108,128,148,168,188,208,228,248].map((x,i) => <rect key={i} x={x} y="52" width="12" height="12" rx="1" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.36)" strokeWidth="1" />)}
    <path d="M142 245 L142 195 Q160 178 178 195 L178 245Z" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.48)" strokeWidth="1.2" />
    <path d="M150 245 L150 205 Q160 196 170 205 L170 245Z" fill="rgba(78,205,196,0.26)" />
    <rect x="75" y="190" width="40" height="30" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <rect x="205" y="190" width="40" height="30" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <path d="M55 110 Q40 140 55 170 Q40 200 55 230" stroke="rgba(78,205,196,0.28)" strokeWidth="1.5" fill="none" strokeDasharray="4 3" />
    <path d="M265 110 Q280 140 265 170 Q280 200 265 230" stroke="rgba(78,205,196,0.28)" strokeWidth="1.5" fill="none" strokeDasharray="4 3" />
    <circle cx="160" cy="188" r="2.5" fill="#4ecdc4" opacity="0.7" />
    <circle cx="95" cy="206" r="1.5" fill="#4ecdc4" opacity="0.5" />
    <circle cx="225" cy="206" r="1.5" fill="#4ecdc4" opacity="0.5" />
  </svg>
);

const BuildingGulf: React.FC = () => (
  <svg viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="cult-svg">
    <rect x="0" y="248" width="320" height="32" fill="rgba(78,205,196,0.06)" />
    <rect x="70" y="130" width="180" height="118" rx="2" fill="rgba(78,205,196,0.07)" stroke="rgba(78,205,196,0.26)" strokeWidth="1.2" />
    <rect x="55" y="115" width="36" height="133" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <rect x="229" y="115" width="36" height="133" rx="2" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    {[55,65,75].map((x,i) => <rect key={i} x={x} y="104" width="10" height="13" rx="1" fill="rgba(78,205,196,0.20)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />)}
    {[229,239,249].map((x,i) => <rect key={i} x={x} y="104" width="10" height="13" rx="1" fill="rgba(78,205,196,0.20)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />)}
    {[78,93,108,123,138,153,168,183,198,213,228].map((x,i) => <rect key={i} x={x} y="119" width="10" height="13" rx="1" fill="rgba(78,205,196,0.16)" stroke="rgba(78,205,196,0.32)" strokeWidth="1" />)}
    <rect x="135" y="55" width="50" height="90" rx="2" fill="rgba(78,205,196,0.12)" stroke="rgba(78,205,196,0.36)" strokeWidth="1.2" />
    <rect x="135" y="65" width="12" height="40" rx="1" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    <rect x="173" y="65" width="12" height="40" rx="1" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    <path d="M135 55 L160 38 L185 55Z" fill="rgba(78,205,196,0.22)" stroke="rgba(78,205,196,0.44)" strokeWidth="1" />
    <circle cx="160" cy="35" r="5" fill="rgba(78,205,196,0.45)" stroke="rgba(78,205,196,0.7)" strokeWidth="1" />
    {[90,130,175,215].map((x,i) => <rect key={i} x={x} y="155" width="12" height="28" rx="1" fill="rgba(78,205,196,0.16)" stroke="rgba(78,205,196,0.36)" strokeWidth="1" />)}
    <path d="M142 248 L142 192 Q160 175 178 192 L178 248Z" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.46)" strokeWidth="1.2" />
    <path d="M0 265 Q80 248 160 255 Q240 262 320 248 L320 280 L0 280Z" fill="rgba(78,205,196,0.05)" />
    <circle cx="160" cy="33" r="2" fill="#4ecdc4" opacity="0.95" />
    <circle cx="73" cy="115" r="1.5" fill="#4ecdc4" opacity="0.6" />
    <circle cx="247" cy="115" r="1.5" fill="#4ecdc4" opacity="0.6" />
  </svg>
);

const BuildingEgypt: React.FC = () => (
  <svg viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="cult-svg">
    <rect x="0" y="250" width="320" height="30" fill="rgba(78,205,196,0.06)" />
    <path d="M160 48 L42 245 L278 245Z" fill="rgba(78,205,196,0.06)" stroke="rgba(78,205,196,0.24)" strokeWidth="1.5" />
    {[1,2,3,4,5,6,7].map(n => {
      const y = 48 + n * 28;
      const s = n * 17;
      return <line key={n} x1={160-s} y1={y} x2={160+s} y2={y} stroke="rgba(78,205,196,0.11)" strokeWidth="1" />;
    })}
    <path d="M160 48 L152 76 L168 76Z" fill="rgba(78,205,196,0.32)" stroke="rgba(78,205,196,0.65)" strokeWidth="1" />
    <circle cx="160" cy="44" r="6" fill="rgba(78,205,196,0.38)" stroke="rgba(78,205,196,0.75)" strokeWidth="1.2" />
    <path d="M30 220 Q50 200 70 210 Q80 200 85 215 L100 215 L100 245 L20 245Z" fill="rgba(78,205,196,0.08)" stroke="rgba(78,205,196,0.20)" strokeWidth="1" />
    <circle cx="84" cy="207" r="8" fill="rgba(78,205,196,0.10)" stroke="rgba(78,205,196,0.26)" strokeWidth="1" />
    <path d="M270 145 L232 245 L308 245Z" fill="rgba(78,205,196,0.05)" stroke="rgba(78,205,196,0.16)" strokeWidth="1" />
    <line x1="42" y1="244" x2="42" y2="195" stroke="rgba(78,205,196,0.26)" strokeWidth="2" />
    <path d="M42 195 Q28 180 18 170 M42 195 Q38 178 30 168 M42 195 Q48 178 56 170 M42 195 Q56 182 64 172" stroke="rgba(78,205,196,0.32)" strokeWidth="1.5" fill="none" />
    <line x1="278" y1="244" x2="278" y2="195" stroke="rgba(78,205,196,0.26)" strokeWidth="2" />
    <path d="M278 195 Q264 180 254 170 M278 195 Q274 178 266 168 M278 195 Q284 178 292 170 M278 195 Q292 182 300 172" stroke="rgba(78,205,196,0.32)" strokeWidth="1.5" fill="none" />
    <path d="M154 118 L154 105 Q160 98 166 105 L166 118Z" fill="rgba(78,205,196,0.20)" stroke="rgba(78,205,196,0.48)" strokeWidth="1" />
    <path d="M150 118 L150 138 Q160 148 170 138 L170 118Z" fill="rgba(78,205,196,0.16)" stroke="rgba(78,205,196,0.42)" strokeWidth="1" />
    <path d="M152 138 L156 152 L164 152 L168 138Z" fill="rgba(78,205,196,0.18)" stroke="rgba(78,205,196,0.38)" strokeWidth="1" />
    <line x1="150" y1="124" x2="170" y2="124" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <line x1="150" y1="131" x2="170" y2="131" stroke="rgba(78,205,196,0.28)" strokeWidth="1" />
    <line x1="156" y1="118" x2="156" y2="138" stroke="rgba(78,205,196,0.22)" strokeWidth="1" />
    <line x1="160" y1="118" x2="160" y2="138" stroke="rgba(78,205,196,0.22)" strokeWidth="1" />
    <line x1="164" y1="118" x2="164" y2="138" stroke="rgba(78,205,196,0.22)" strokeWidth="1" />
    <ellipse cx="160" cy="128" rx="5" ry="7" fill="rgba(78,205,196,0.30)" />
    <circle cx="160" cy="40" r="2.5" fill="#4ecdc4" opacity="0.95" />
    <circle cx="80" cy="120" r="1.5" fill="#4ecdc4" opacity="0.38" />
    <circle cx="240" cy="155" r="1.5" fill="#4ecdc4" opacity="0.32" />
  </svg>
);

const BUILDINGS: Record<string, React.FC> = {
  hero: BuildingHero,
  levant: BuildingLevant,
  gulf: BuildingGulf,
  egypt: BuildingEgypt,
};

/* ── Marketing section ──────────────────────────────────── */
const MarketingSection: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  const Tick = ({ white }: { white?: boolean }) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
      <circle cx="8" cy="8" r="8" fill={white ? 'rgba(255,255,255,0.14)' : 'rgba(78,205,196,0.14)'} />
      <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke={white ? 'rgba(255,255,255,0.9)' : '#4ecdc4'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const FEATURES = [
    { icon: '🤖', title: 'AI-Powered Feedback', desc: 'Instant corrections on pronunciation, grammar and vocabulary.' },
    { icon: '👩‍🏫', title: 'Native Tutors 24/7', desc: '200+ certified native speakers available around the clock.' },
    { icon: '🌍', title: '8 Arabic Dialects', desc: 'MSA, Egyptian, Levantine, Gulf, Moroccan and more.' },
    { icon: '📊', title: 'Progress Tracking', desc: 'XP points, streaks and visual milestones every day.' },
    { icon: '📋', title: 'Structured Curriculum', desc: 'A proven pathway from A1 beginner to C2 fluent.' },
    { icon: '🗓️', title: 'Flexible Scheduling', desc: 'On-demand lessons that fit any timezone.' },
  ];
  const PLANS = [
    { name: 'Starter', price: '$109', period: '/month', meta: '5 sessions', feats: ['5 live tutor sessions', 'AI practice tools', 'Flexible scheduling', '1-month access'], hot: false },
    { name: 'Growth',  price: '$259', period: '/month', meta: '12 sessions', feats: ['12 live tutor sessions','AI practice tools','2 proficiency tests','Flexible scheduling'], hot: false },
    { name: 'Pro',     price: '$499', period: '/2 months', meta: '25 sessions', feats: ['25 live tutor sessions','AI practice tools','3 proficiency tests','3 courses included'], hot: true },
    { name: 'Elite',   price: '$999', period: '/3 months', meta: '50 sessions', feats: ['50 live tutor sessions','AI practice tools','5 proficiency tests','Full course access'], hot: false },
  ];
  const REVIEWS = [
    { q: 'Lahja transformed my Arabic. The AI pronunciation tool is incredible — conversational in 3 months!', name: 'Michael Chen', role: 'Software Engineer', init: 'MC' },
    { q: 'As a consultant in the Middle East, Lahja gave me the confidence to speak with clients in their language.', name: 'Laura Martinez', role: 'Business Consultant', init: 'LM' },
    { q: 'The structured curriculum and native tutors make all the difference. Highly recommend!', name: 'Ahmed Al-Sayed', role: 'Medical Student', init: 'AA' },
  ];
  return (
    <div className="smkt">
      <section className="ssec ssec--dark" id="features">
        <div className="swrap">
          <div className="ssec-hd">
            <span className="seyebrow">What You Get</span>
            <h2 className="sh2">Everything to Master Arabic</h2>
            <p className="slead">A complete ecosystem powered by AI and supported by native speakers.</p>
          </div>
          <div className="sfeat-grid">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} className="sfeat-card" initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * 0.08, duration: 0.5 }}>
                <div className="sfeat-card__ico">{f.icon}</div>
                <h3 className="sfeat-card__title">{f.title}</h3>
                <p className="sfeat-card__desc">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="ssec ssec--teal">
        <div className="swrap sstats">
          {[['50K+','Learners'],['200+','Native Tutors'],['8','Dialects'],['4.9★','Avg Rating']].map(([v,l]) => (
            <motion.div key={l} className="sstat" initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <strong>{v}</strong><span>{l}</span>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="ssec ssec--darker" id="pricing">
        <div className="swrap">
          <div className="ssec-hd">
            <span className="seyebrow seyebrow--lt">Pricing</span>
            <h2 className="sh2 sh2--lt">Choose Your Learning Path</h2>
            <p className="slead slead--lt">All plans include live tutors, AI tools, and flexible scheduling.</p>
          </div>
          <div className="splans-grid">
            {PLANS.map((p, i) => (
              <motion.div key={p.name} className={`splan${p.hot ? ' splan--hot' : ''}`} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.09, duration: 0.5 }}>
                {p.hot && <div className="splan__badge">Most Popular</div>}
                <p className="splan__name">{p.name}</p>
                <div className="splan__price"><b>{p.price}</b><em>{p.period}</em></div>
                <p className="splan__meta">{p.meta}</p>
                <ul className="splan__feats">{p.feats.map(f => <li key={f}><Tick white={p.hot} /><span>{f}</span></li>)}</ul>
                <button className={`splan__btn${p.hot ? ' splan__btn--fill' : ''}`} onClick={onStart}>{p.hot ? 'Start Learning' : 'Get Started'}</button>
              </motion.div>
            ))}
          </div>
          <p className="splans-note">Cancel anytime · No hidden fees · 7-day money-back guarantee</p>
        </div>
      </section>
      <section className="ssec ssec--dark" id="reviews">
        <div className="swrap">
          <div className="ssec-hd">
            <span className="seyebrow">Testimonials</span>
            <h2 className="sh2">Trusted by Thousands</h2>
            <p className="slead">Real results from real learners around the world.</p>
          </div>
          <div className="sreviews-grid">
            {REVIEWS.map((r, i) => (
              <motion.div key={r.name} className="sreview" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}>
                <div className="sreview__stars">★★★★★</div>
                <p className="sreview__q">"{r.q}"</p>
                <div className="sreview__author">
                  <div className="sreview__av">{r.init}</div>
                  <div><strong>{r.name}</strong><span>{r.role}</span></div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="ssec ssec--teal">
        <div className="swrap scta">
          <h2 className="scta__h2">Ready to Speak Arabic?</h2>
          <p className="scta__sub">Join 50,000+ learners already on the journey. Start free today.</p>
          <button className="scta__btn" onClick={onStart}>Start Learning Free →</button>
        </div>
      </section>
    </div>
  );
};

/* ── Globe orb wrapper ──────────────────────────────────── */
const GlobeOrb: React.FC<{ scene: SceneData }> = ({ scene }) => (
  <div className="sorb-wrap">
    <motion.div
      className="sorb-ring"
      animate={{ scale: [1, 1.2, 1], opacity: [0.16, 0.5, 0.16] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ boxShadow: `0 0 90px 50px ${scene.orbColor}55` }}
    />
    <div className="sorb-canvas">
      <Canvas camera={{ position: [0, 0, 3.6], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.38} />
        <directionalLight position={[4, 5, 4]} intensity={1.9} color="#e0fffe" />
        <pointLight position={[-4, -2, -3]} color="#4ecdc4" intensity={2.0} />
        <Float speed={1.3} floatIntensity={0.5} rotationIntensity={0.16}>
          <GlobeInner color={scene.orbColor} distort={scene.id === 'hero' ? 0.13 : 0.24} />
        </Float>
      </Canvas>
    </div>
    <AnimatePresence mode="wait">
      <motion.div key={scene.id + '-badge'} className="sorb-badge"
        initial={{ opacity: 0, y: 18, scale: 0.72 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.72 }}
        transition={{ duration: 0.42, ease: [0.34, 1.56, 0.64, 1] }}>
        <span className="sorb-badge__em">{scene.symbol}</span>
        <div>
          <div className="sorb-badge__ar">{scene.symbolAr}</div>
          <div className="sorb-badge__countries">{scene.countries}</div>
        </div>
      </motion.div>
    </AnimatePresence>
  </div>
);

/* ── Scene card ─────────────────────────────────────────── */
const SceneCard: React.FC<{ scene: SceneData; onCta: () => void; onJump: (i: number) => void }> = ({ scene, onCta, onJump }) => (
  <div className="scard">
    {scene.id === 'hero' ? (
      <>
        <img src="/logo-lahja-full.png" alt="Lahja" className="scard__logo" />
        <div className="scard__ar">{scene.arabicTitle}</div>
        <div className="scard__en-title">{scene.englishTitle}</div>
        <p className="scard__tagline">Master Arabic Dialects with Native Tutors &amp; AI Feedback</p>
        <div className="scard__pills">
          {[{ ar: 'الشامي', en: 'Levantine', i: 1 }, { ar: 'الخليجي', en: 'Gulf', i: 2 }, { ar: 'المصري', en: 'Egyptian', i: 3 }].map(d => (
            <button key={d.en} className="spill" onClick={() => onJump(d.i)}>
              <span className="spill__ar">{d.ar}</span>
              <span className="spill__en">{d.en}</span>
            </button>
          ))}
        </div>
        <button className="scard__cta" onClick={onCta}>Start Learning Free →</button>
      </>
    ) : (
      <>
        <div className="scard__tag">{scene.tag}</div>
        <div className="scard__ar">{scene.arabicTitle}</div>
        <h2 className="scard__heading">{scene.heading}</h2>
        <p className="scard__desc">{scene.desc}</p>
        <ul className="scard__bullets">
          {scene.bullets.map(b => <li key={b}><span className="sbullet" />{b}</li>)}
        </ul>
        <button className="scard__cta" onClick={onCta}>{scene.cta} →</button>
      </>
    )}
  </div>
);

/* ── Side navigation dots ───────────────────────────────── */
const SceneDots: React.FC<{ active: number; total: number; onDot: (i: number) => void }> = ({ active, total, onDot }) => (
  <div className="sdots">
    {Array.from({ length: total }, (_, i) => (
      <button key={i}
        className={`sdot${i === active ? ' sdot--on' : ''}`}
        onClick={() => onDot(i)}
        aria-label={`Go to section ${i + 1}`}
      />
    ))}
  </div>
);

/* ── Main page — 4 full-height dialect sections ─────────── */
const ScrollyHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  const handleStart = () => {
    navigate(isAuthenticated ? '/bundle-selection' : '/register?next=/bundle-selection');
  };

  /* IntersectionObserver — update active dot when section ≥45% visible */
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    SCENES.forEach((_, i) => {
      const el = sectionRefs.current[i];
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveIdx(i); },
        { threshold: 0.45 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, []);

  const jumpTo = (i: number) => {
    sectionRefs.current[i]?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="shp">
      {/* Fixed side-dot nav */}
      <SceneDots active={activeIdx} total={SCENES.length} onDot={jumpTo} />

      {/* 4 full-height dialect sections */}
      {SCENES.map((scene, i) => {
        const BuildingComp = BUILDINGS[scene.id];
        return (
          <section
            key={scene.id}
            ref={(el) => { sectionRefs.current[i] = el; }}
            className="shp-scene"
            style={{ background: `linear-gradient(145deg, ${scene.bgFrom} 0%, ${scene.bgTo} 100%)` }}
          >
            {/* Stars + bloom */}
            <div className="shp-bg" aria-hidden="true">
              {STARS.map(s => (
                <span key={s.id} className="shp-star"
                  style={{ top: s.top, left: s.left, width: s.size, height: s.size, opacity: s.opacity, animationDuration: s.dur, animationDelay: s.delay }} />
              ))}
              <div className="shp-bloom" style={{ background: `radial-gradient(ellipse at 20% 65%, ${scene.orbColor}44 0%, transparent 60%)` }} />
            </div>

            {/* Large Arabic watermark */}
            <div className="shp-water" aria-hidden="true">{scene.arabicTitle}</div>

            {/* Top nav — hero section only */}
            {i === 0 && (
              <header className="shp-topbar">
                <img src="/logo-lahja-full.png" alt="Lahja" className="shp-logo" />
                <nav className="shp-topbar__nav">
                  <button className="shp-btn-ghost" onClick={() => navigate('/login')}>Sign In</button>
                  <button className="shp-btn-cta" onClick={handleStart}>Start Free</button>
                </nav>
              </header>
            )}

            {/* Orb (left) + Card (right) */}
            <div className="shp-stage">
              <motion.div className="shp-stage__l"
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}>
                <GlobeOrb scene={scene} />
                <div className="shp-building">
                  <BuildingComp />
                </div>
              </motion.div>

              <motion.div className="shp-stage__r"
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.8, delay: 0.16, ease: [0.25, 0.46, 0.45, 0.94] }}>
                <SceneCard scene={scene} onCta={handleStart} onJump={jumpTo} />
              </motion.div>
            </div>

            {/* Bouncing scroll arrow — hidden on last section */}
            {i < SCENES.length - 1 && (
              <motion.button
                className="shp-down"
                onClick={() => jumpTo(i + 1)}
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                aria-label="Scroll to next section"
              >↓</motion.button>
            )}
          </section>
        );
      })}

      <MarketingSection onStart={handleStart} />
    </div>
  );
};

export default ScrollyHomePage;
