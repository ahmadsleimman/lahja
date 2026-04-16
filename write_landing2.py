import pathlib

TSX = r"""import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './LahjaLanding.css';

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
  { id: 'levant',  ar: 'الشامي',  en: 'Levantine',      region: 'Lebanon · Syria · Jordan',    accent: '#1A6B55', desc: 'Musical Mediterranean Arabic — the language of poetry, Arab cinema and the creative class.' },
  { id: 'egypt',   ar: 'المصري',  en: 'Egyptian',        region: 'Egypt · Sudan',               accent: '#B85C38', desc: 'The most widely understood dialect on earth. An ideal entry point for any Arabic learner.' },
  { id: 'gulf',    ar: 'الخليجي', en: 'Khaleeji',        region: 'Saudi · UAE · Kuwait · Oman', accent: '#8B6914', desc: 'Deep-rooted Bedouin cadence with rich poetic vocabulary — indispensable for Gulf business.' },
  { id: 'morocco', ar: 'المغربي', en: 'Moroccan',        region: 'Morocco · Algeria · Tunisia', accent: '#6B3FA0', desc: 'A living tapestry of classical Arabic, French and Amazigh — vibrant and distinctive.' },
  { id: 'msa',     ar: 'الفصحى', en: 'Modern Standard', region: 'All Arab countries',          accent: '#006D77', desc: 'The formal written and broadcast language — essential for media, education and literature.' },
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

/* ── Component ────────────────────────────────────────────────── */
const LahjaLanding: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const go = () => navigate(isAuthenticated ? '/bundle-selection' : '/register?next=/bundle-selection');
  const goDialect = () => navigate(isAuthenticated ? '/dialect-selection' : '/register?next=/dialect-selection');

  return (
    <div className="ll">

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
              <div className="ll-hero__metrics">
                {[['50K+','Active learners'],['200+','Native tutors'],['4.9','Rating'],['5','Dialects']].map(([v, l], i) => (
                  <React.Fragment key={l}>
                    {i > 0 && <span className="ll-hero__metric-sep" aria-hidden />}
                    <div className="ll-hero__metric">
                      <strong>{v}</strong>
                      <span>{l}</span>
                    </div>
                  </React.Fragment>
                ))}
              </div>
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
          <div className="ll-trust__inner">
            <span className="ll-trust__label">Learners in</span>
            <span className="ll-trust__sep" aria-hidden />
            {['New York','London','Dubai','Paris','Toronto','Singapore','Berlin','Sydney'].map(c => (
              <span key={c} className="ll-trust__city">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ── DIALECTS ──────────────────────────────────────── */}
      <section className="ll-sec ll-sec--white" id="dialects">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Choose Your Dialect</span>
            <h2 className="ll-h2">Arabic is not one language</h2>
            <p className="ll-lead">Each dialect is a distinct window into culture, history and human connection. Which one speaks to you?</p>
          </div>
          <div className="ll-dialects">
            {DIALECTS.map((d, i) => (
              <motion.button
                key={d.id}
                className="ll-dialect"
                style={{ '--dc': d.accent } as React.CSSProperties}
                onClick={goDialect}
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
              >
                <div className="ll-dialect__head">
                  <div className="ll-dialect__ar">{d.ar}</div>
                </div>
                <div className="ll-dialect__body">
                  <div className="ll-dialect__en">{d.en}</div>
                  <div className="ll-dialect__region">{d.region}</div>
                  <p className="ll-dialect__desc">{d.desc}</p>
                  <span className="ll-dialect__cta">Explore this dialect →</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────── */}
      <section className="ll-sec ll-sec--cream" id="how">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">Your Journey</span>
            <h2 className="ll-h2">Four steps to fluency</h2>
            <p className="ll-lead">From complete beginner to confident speaker — Lahja guides every stage of the journey.</p>
          </div>
          <div className="ll-steps">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.n}
                className="ll-step"
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
              >
                <div className="ll-step__head">
                  <div className="ll-step__num">{s.n}</div>
                  {i < STEPS.length - 1 && <div className="ll-step__connector" />}
                </div>
                <h3 className="ll-step__title">{s.title}</h3>
                <p className="ll-step__desc">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section className="ll-sec ll-sec--white" id="features">
        <div className="ll-wrap">
          <div className="ll-hd">
            <span className="ll-eyebrow">What You Get</span>
            <h2 className="ll-h2">A complete Arabic learning system</h2>
            <p className="ll-lead">AI precision and human expertise working together in a single platform built for serious learners.</p>
          </div>
          <div className="ll-feats">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="ll-feat"
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-30px' }}
              >
                <div className="ll-feat__icon"><f.Icon /></div>
                <h3 className="ll-feat__title">{f.title}</h3>
                <p className="ll-feat__desc">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────── */}
      <section className="ll-nums">
        <div className="ll-wrap">
          <div className="ll-nums__row">
            {[['50K+','Active learners'],['200+','Native tutors'],['5','Arabic dialects'],['4.9 / 5','Platform rating'],['1M+','AI messages sent']].map(([v, l], i) => (
              <motion.div key={l} className="ll-num" variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <strong>{v}</strong>
                <span>{l}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────────────────── */}
      <section className="ll-sec ll-sec--cream" id="pricing">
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
                variants={fadeUp}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-20px' }}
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
      <section className="ll-sec ll-sec--white" id="reviews">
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

      {/* ── CTA ───────────────────────────────────────────── */}
      <section className="ll-cta">
        <div className="ll-cta__bg" aria-hidden />
        <div className="ll-wrap">
          <div className="ll-cta__inner">
            <div className="ll-cta__ar" aria-hidden>ابدأ رحلتك</div>
            <h2 className="ll-cta__h2">Ready to speak Arabic?</h2>
            <p className="ll-cta__sub">Join 50,000 learners already on the journey. Your first session is free.</p>
            <button className="ll-btn ll-btn--white ll-btn--lg" onClick={go}>
              Start Learning Free
            </button>
            <p className="ll-cta__note">No credit card required</p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LahjaLanding;
"""

CSS = """/* ================================================================
   LahjaLanding.css  —  Lahja Platform  —  Dashboard-Matched Theme
   Background: #F8F5F0 cream  |  Cards: #FFFFFF  |  Primary: #006D77
================================================================ */

/* ── Tokens ──────────────────────────────────────────────────── */
.ll {
  --primary:    #006D77;
  --primary-lt: #e6f4f5;
  --primary-md: #c2e4e8;
  --secondary:  #E29578;
  --secondary-d:#c4714e;
  --gold:       #EDC06A;
  --bg:         #F8F5F0;
  --bg-alt:     #FFFFFF;
  --card:       #FFFFFF;
  --text:       #2B2D42;
  --text-2:     #5a5c70;
  --text-3:     #9a9baa;
  --border:     #E5E0D8;
  --border-lt:  #f0ebe4;
  font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
  overflow-x: hidden;
}

/* ── Layout ──────────────────────────────────────────────────── */
.ll-wrap { max-width: 1200px; margin: 0 auto; padding: 0 48px; }
@media (max-width: 860px) { .ll-wrap { padding: 0 24px; } }

.ll-sec        { padding: 96px 0; }
.ll-sec--white { background: var(--bg-alt); }
.ll-sec--cream { background: var(--bg); }

/* ── Section heading ─────────────────────────────────────────── */
.ll-hd { text-align: center; margin-bottom: 60px; }

/* ── Typography ──────────────────────────────────────────────── */
.ll-eyebrow {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--primary);
  margin-bottom: 12px;
}

.ll-h2 {
  font-size: clamp(26px, 3.6vw, 40px);
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--text);
  line-height: 1.15;
  margin: 0 0 12px;
}

.ll-lead {
  font-size: 16px;
  color: var(--text-2);
  max-width: 520px;
  margin: 0 auto;
  line-height: 1.75;
}

/* ── Buttons ─────────────────────────────────────────────────── */
.ll-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  border: 2px solid transparent;
  transition: background 0.18s, box-shadow 0.18s, transform 0.18s, border-color 0.18s;
  white-space: nowrap;
  text-decoration: none;
  line-height: 1;
}
.ll-btn--primary {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
.ll-btn--primary:hover {
  background: #005660;
  border-color: #005660;
  box-shadow: 0 6px 20px rgba(0,109,119,0.28);
  transform: translateY(-1px);
}
.ll-btn--ghost {
  background: transparent;
  color: var(--primary);
  border-color: var(--primary-md);
}
.ll-btn--ghost:hover {
  background: var(--primary-lt);
  border-color: var(--primary-md);
}
.ll-btn--white {
  background: #fff;
  color: var(--primary);
  border-color: #fff;
}
.ll-btn--white:hover {
  background: var(--primary-lt);
  border-color: var(--primary-lt);
  box-shadow: 0 6px 20px rgba(0,0,0,0.12);
}
.ll-btn--lg { padding: 14px 36px; font-size: 16px; }

/* ================================================================
   HERO  — cream background, teal radial accent
================================================================ */
.ll-hero {
  position: relative;
  background: var(--bg);
  border-bottom: 1px solid var(--border-lt);
  overflow: hidden;
}
.ll-hero__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 55% 65% at 68% 45%, rgba(0,109,119,0.06) 0%, transparent 60%),
    radial-gradient(ellipse 30% 40% at 10% 80%,  rgba(237,192,106,0.07) 0%, transparent 55%);
  pointer-events: none;
}

.ll-hero__layout {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 72px;
  align-items: center;
  padding-top: 100px;
  padding-bottom: 88px;
}
@media (max-width: 980px) {
  .ll-hero__layout { grid-template-columns: 1fr; gap: 48px; padding-top: 100px; }
  .ll-hero__mockup-wrap { display: none; }
}

/* Pill */
.ll-pill {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--primary);
  background: var(--primary-lt);
  border: 1px solid var(--primary-md);
  padding: 5px 14px;
  border-radius: 20px;
  margin-bottom: 20px;
}

.ll-hero__h1 {
  font-size: clamp(36px, 5vw, 64px);
  font-weight: 900;
  letter-spacing: -0.035em;
  color: var(--text);
  line-height: 1.06;
  margin: 0 0 18px;
}
.ll-hero__h1 em {
  font-style: italic;
  color: var(--primary);
}

.ll-hero__sub {
  font-size: 16.5px;
  color: var(--text-2);
  line-height: 1.75;
  max-width: 480px;
  margin-bottom: 28px;
}
.ll-hero__actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
.ll-hero__fine    { font-size: 12px; color: var(--text-3); margin-bottom: 36px; }

/* Metrics */
.ll-hero__metrics {
  display: flex;
  align-items: center;
  padding-top: 26px;
  border-top: 1px solid var(--border-lt);
}
.ll-hero__metric { display: flex; flex-direction: column; padding-right: 20px; }
.ll-hero__metric strong { font-size: 19px; font-weight: 800; color: var(--text); letter-spacing: -0.02em; line-height: 1; }
.ll-hero__metric span   { font-size: 11px; color: var(--text-3); margin-top: 3px; white-space: nowrap; }
.ll-hero__metric-sep    { width: 1px; height: 24px; background: var(--border); margin-right: 20px; flex-shrink: 0; }

/* ── UI Mockup ───────────────────────────────────────────────── */
.ll-hero__mockup-wrap {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}
.ll-mock {
  width: 100%;
  max-width: 415px;
  background: #1a2740;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 14px;
  overflow: hidden;
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.04) inset,
    0 32px 72px rgba(0,0,0,0.18),
    0 8px 24px rgba(0,0,0,0.12);
}

/* Window chrome */
.ll-mock__chrome {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  background: rgba(255,255,255,0.03);
}
.ll-mock__dots { display: flex; gap: 5px; }
.ll-mock__dots span { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,0.15); }
.ll-mock__title { flex:1; font-size:11.5px; font-weight:500; color:rgba(220,238,236,0.4); text-align:center; }
.ll-mock__live  { display:flex; align-items:center; gap:5px; font-size:10.5px; font-weight:600; color:#3BBFB8; letter-spacing:0.05em; }
.ll-mock__live-dot { width:6px; height:6px; border-radius:50%; background:#3BBFB8; animation:ll-pulse 2s ease-in-out infinite; }

/* Chat */
.ll-mock__chat { padding: 14px; display:flex; flex-direction:column; gap:10px; }
.ll-mock__msg       { display:flex; }
.ll-mock__msg--ai   { justify-content:flex-start; }
.ll-mock__msg--user { justify-content:flex-end; }
.ll-mock__bubble    { max-width:82%; padding:10px 13px; font-size:13px; line-height:1.5; border-radius:11px; }
.ll-mock__msg--ai .ll-mock__bubble {
  background: rgba(255,255,255,0.07);
  border:1px solid rgba(255,255,255,0.07);
  border-top-left-radius:3px;
  color:rgba(220,238,236,0.85);
}
.ll-mock__msg--user .ll-mock__bubble {
  background:rgba(0,109,119,0.38);
  border:1px solid rgba(59,191,184,0.18);
  border-top-right-radius:3px;
  color:rgba(220,238,236,0.9);
}
.ll-mock__ar { display:block; font-size:15px; font-weight:600; direction:rtl; text-align:right; margin-bottom:3px; color:rgba(220,238,236,0.95); }
.ll-mock__tr { display:block; font-size:11px; color:rgba(220,238,236,0.36); }
.ll-mock__typing      { display:flex; gap:4px; padding:10px 12px; background:rgba(255,255,255,0.05); border-radius:11px; border-top-left-radius:3px; width:fit-content; border:1px solid rgba(255,255,255,0.07); }
.ll-mock__typing span { width:6px; height:6px; border-radius:50%; background:rgba(220,238,236,0.28); animation:ll-typing 1.4s ease-in-out infinite; }
.ll-mock__typing span:nth-child(2) { animation-delay:.2s; }
.ll-mock__typing span:nth-child(3) { animation-delay:.4s; }

/* Footer */
.ll-mock__foot { border-top:1px solid rgba(255,255,255,0.07); padding:13px 15px; display:flex; flex-direction:column; gap:9px; }
.ll-mock__prog-hd    { display:flex; justify-content:space-between; font-size:11px; color:rgba(220,238,236,0.38); }
.ll-mock__prog-pct   { color:#3BBFB8; font-weight:700; }
.ll-mock__prog-track { height:4px; background:rgba(255,255,255,0.07); border-radius:2px; overflow:hidden; }
.ll-mock__prog-fill  { height:100%; background:linear-gradient(90deg,#006D77,#3BBFB8); border-radius:2px; }
.ll-mock__session      { display:flex; align-items:center; gap:9px; }
.ll-mock__session-dot  { width:7px; height:7px; border-radius:50%; background:#3BBFB8; flex-shrink:0; }
.ll-mock__session strong { display:block; font-size:11.5px; font-weight:600; color:rgba(220,238,236,0.78); }
.ll-mock__session span   { font-size:11px; color:rgba(220,238,236,0.35); }

/* Badges */
.ll-mock__badge {
  position:absolute;
  background:#fff;
  border:1px solid var(--border);
  border-radius:10px;
  padding:9px 14px;
  box-shadow:0 4px 20px rgba(0,0,0,0.1);
  z-index:2;
}
.ll-mock__badge strong { display:block; font-size:12px; font-weight:700; color:var(--primary); }
.ll-mock__badge span   { display:block; font-size:11px; color:var(--text-2); margin-top:2px; }
.ll-mock__badge--tl { top:-16px; left:-28px; animation:ll-float 4.2s ease-in-out infinite; }
.ll-mock__badge--br { bottom:-16px; right:-28px; animation:ll-float 5s ease-in-out infinite 0.9s; }

/* Keyframes */
@keyframes ll-pulse  { 0%,100%{opacity:1;}50%{opacity:.35;} }
@keyframes ll-typing { 0%,80%,100%{opacity:.28;transform:translateY(0);}40%{opacity:1;transform:translateY(-3px);} }
@keyframes ll-float  { 0%,100%{transform:translateY(0);}50%{transform:translateY(-7px);} }

/* ================================================================
   TRUST BAR
================================================================ */
.ll-trust {
  background: var(--bg-alt);
  border-top: 1px solid var(--border-lt);
  border-bottom: 1px solid var(--border-lt);
  padding: 14px 0;
}
.ll-trust__inner { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.ll-trust__label { font-size:12px; font-weight:600; color:var(--text-3); white-space:nowrap; text-transform:uppercase; letter-spacing:0.06em; }
.ll-trust__sep   { width:1px; height:14px; background:var(--border); flex-shrink:0; }
.ll-trust__city  { font-size:12px; color:var(--text-3); }
.ll-trust__city::after { content:" ·"; color:var(--border); }
.ll-trust__city:last-child::after { content:""; }

/* ================================================================
   DIALECTS
================================================================ */
.ll-dialects {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}
@media (max-width:1100px) { .ll-dialects { grid-template-columns:repeat(3,1fr); } }
@media (max-width: 680px) { .ll-dialects { grid-template-columns:1fr 1fr; } }
@media (max-width: 440px) { .ll-dialects { grid-template-columns:1fr; } }

.ll-dialect {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  width: 100%;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.22s, transform 0.22s, border-color 0.22s;
  box-shadow: 0 1px 6px rgba(0,0,0,0.05);
}
.ll-dialect:hover {
  border-color: var(--primary-md);
  box-shadow: 0 8px 28px rgba(0,109,119,0.12);
  transform: translateY(-4px);
}
.ll-dialect__head {
  background: var(--bg);
  border-bottom: 3px solid var(--dc, var(--primary));
  padding: 20px 18px 16px;
}
.ll-dialect__ar {
  font-size: 32px;
  font-weight: 900;
  color: var(--dc, var(--primary));
  direction: rtl;
  line-height: 1.1;
  letter-spacing: -0.01em;
  filter: brightness(0.88);
}
.ll-dialect__body  { padding:16px; flex:1; display:flex; flex-direction:column; }
.ll-dialect__en    { font-size:15px; font-weight:700; color:var(--text); margin:0 0 3px; }
.ll-dialect__region{ font-size:11px; color:var(--text-3); margin:0 0 8px; }
.ll-dialect__desc  { font-size:12.5px; color:var(--text-2); line-height:1.65; margin:0 0 12px; flex:1; }
.ll-dialect__cta   { font-size:12.5px; font-weight:700; color:var(--primary); opacity:0.65; }
.ll-dialect:hover .ll-dialect__cta { opacity:1; }

/* ================================================================
   HOW IT WORKS
================================================================ */
.ll-steps { display:grid; grid-template-columns:repeat(4,1fr); gap:32px; }
@media (max-width:860px) { .ll-steps { grid-template-columns:1fr 1fr; } }
@media (max-width:520px)  { .ll-steps { grid-template-columns:1fr; } }

.ll-step__head { display:flex; align-items:center; margin-bottom:16px; }
.ll-step__num {
  width:40px; height:40px; border-radius:50%;
  background:var(--primary-lt);
  border:1.5px solid var(--primary-md);
  color:var(--primary);
  font-size:12px; font-weight:800;
  display:flex; align-items:center; justify-content:center; flex-shrink:0;
  letter-spacing:0.04em;
}
.ll-step__connector {
  flex:1; height:1px;
  background:linear-gradient(90deg,var(--primary-md),rgba(194,228,232,0.2));
  margin-left:10px;
}
.ll-step__title { font-size:15.5px; font-weight:700; color:var(--text); margin:0 0 7px; letter-spacing:-0.01em; }
.ll-step__desc  { font-size:13.5px; color:var(--text-2); line-height:1.65; margin:0; }

/* ================================================================
   FEATURES
================================================================ */
.ll-feats { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
@media (max-width:900px) { .ll-feats { grid-template-columns:1fr 1fr; } }
@media (max-width:560px) { .ll-feats { grid-template-columns:1fr; } }

.ll-feat {
  background:var(--card);
  border:1px solid var(--border);
  border-radius:12px;
  padding:26px 22px;
  box-shadow:0 1px 6px rgba(0,0,0,0.05);
  transition:box-shadow 0.22s, transform 0.22s, border-color 0.22s;
}
.ll-feat:hover {
  transform:translateY(-4px);
  border-color:var(--primary-md);
  box-shadow:0 10px 32px rgba(0,109,119,0.1);
}
.ll-feat__icon {
  width:44px; height:44px;
  background:var(--primary-lt);
  border:1px solid var(--primary-md);
  border-radius:10px;
  display:flex; align-items:center; justify-content:center;
  margin-bottom:14px;
  color:var(--primary);
}
.ll-feat__icon svg { width:20px; height:20px; }
.ll-feat__title { font-size:15px; font-weight:700; color:var(--text); margin:0 0 7px; letter-spacing:-0.01em; }
.ll-feat__desc  { font-size:13.5px; color:var(--text-2); line-height:1.65; margin:0; }

/* ================================================================
   STATS — teal band matching primary
================================================================ */
.ll-nums { background:var(--primary); padding:56px 0; }
.ll-nums__row { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:28px; }
.ll-num { display:flex; flex-direction:column; align-items:center; flex:1; min-width:100px; }
.ll-num strong { font-size:36px; font-weight:900; color:#fff; letter-spacing:-0.03em; line-height:1; }
.ll-num span   { font-size:11px; color:rgba(255,255,255,0.62); margin-top:5px; letter-spacing:0.06em; text-transform:uppercase; text-align:center; }

/* ================================================================
   PRICING
================================================================ */
.ll-plans { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:24px; }
@media (max-width:1000px) { .ll-plans { grid-template-columns:1fr 1fr; } }
@media (max-width: 560px) { .ll-plans { grid-template-columns:1fr; } }

.ll-plan {
  background:var(--card);
  border:1px solid var(--border);
  border-radius:12px;
  padding:28px 20px 22px;
  position:relative;
  display:flex; flex-direction:column;
  box-shadow:0 1px 6px rgba(0,0,0,0.05);
  transition:box-shadow 0.2s, transform 0.2s, border-color 0.2s;
}
.ll-plan:hover { transform:translateY(-4px); box-shadow:0 12px 36px rgba(0,0,0,0.1); border-color:var(--primary-md); }
.ll-plan--hot  { border-color:var(--primary); border-width:2px; box-shadow:0 4px 20px rgba(0,109,119,0.14); }

.ll-plan__badge {
  position:absolute; top:-13px; left:50%; transform:translateX(-50%);
  background:var(--primary); color:#fff;
  font-size:10.5px; font-weight:700;
  padding:4px 18px; border-radius:20px;
  white-space:nowrap; letter-spacing:0.06em; text-transform:uppercase;
}
.ll-plan__hd       { margin-bottom:18px; padding-bottom:18px; border-bottom:1px solid var(--border-lt); }
.ll-plan__name     { font-size:11px; font-weight:700; color:var(--primary); text-transform:uppercase; letter-spacing:0.12em; margin:0 0 10px; }
.ll-plan__price    { display:flex; align-items:baseline; gap:3px; margin-bottom:4px; }
.ll-plan__price b  { font-size:34px; font-weight:900; color:var(--text); letter-spacing:-0.03em; line-height:1; }
.ll-plan__price em { font-size:13px; font-style:normal; color:var(--text-3); }
.ll-plan__sessions { font-size:12px; color:var(--text-3); margin:0; }

.ll-plan__list {
  list-style:none; padding:0; margin:0 0 20px;
  display:flex; flex-direction:column; gap:9px; flex:1;
}
.ll-plan__list li {
  display:flex; align-items:flex-start; gap:9px;
  font-size:13px; color:var(--text-2); line-height:1.5;
}
.ll-plan__check { width:16px; height:16px; flex-shrink:0; color:var(--primary); margin-top:1px; }

.ll-plan__btn {
  width:100%; padding:11px; border-radius:8px;
  font-size:13.5px; font-weight:600; cursor:pointer;
  border:1.5px solid var(--border);
  background:transparent; color:var(--text-2);
  transition:all 0.18s;
}
.ll-plan__btn:hover       { background:var(--bg); border-color:var(--primary-md); color:var(--primary); }
.ll-plan__btn--prim       { background:var(--primary); color:#fff; border-color:var(--primary); box-shadow:0 4px 14px rgba(0,109,119,0.25); }
.ll-plan__btn--prim:hover { background:#005660; border-color:#005660; box-shadow:0 8px 22px rgba(0,109,119,0.3); }

.ll-plans-note { text-align:center; font-size:12.5px; color:var(--text-3); }

/* ================================================================
   TESTIMONIALS
================================================================ */
.ll-reviews { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
@media (max-width:860px) { .ll-reviews { grid-template-columns:1fr; max-width:540px; margin:0 auto; } }

.ll-review {
  background:var(--card);
  border:1px solid var(--border);
  border-radius:12px;
  padding:28px 24px;
  box-shadow:0 1px 6px rgba(0,0,0,0.05);
  display:flex; flex-direction:column;
  transition:box-shadow 0.22s, border-color 0.22s;
}
.ll-review:hover { border-color:var(--primary-md); box-shadow:0 8px 28px rgba(0,109,119,0.08); }
.ll-review__mark { font-size:52px; font-weight:900; line-height:1; color:var(--primary); opacity:0.2; margin-bottom:6px; font-family:Georgia,serif; }
.ll-review__q    { font-size:14px; color:var(--text-2); line-height:1.7; margin:0 0 20px; flex:1; font-style:italic; }
.ll-review__author { display:flex; align-items:center; gap:11px; }
.ll-review__av {
  width:40px; height:40px; border-radius:50%;
  background:var(--primary); color:#fff;
  font-size:12.5px; font-weight:700;
  display:flex; align-items:center; justify-content:center; flex-shrink:0;
}
.ll-review__info strong { display:block; font-size:13.5px; font-weight:700; color:var(--text); }
.ll-review__info span   { font-size:12px; color:var(--text-3); }

/* ================================================================
   CTA — teal background
================================================================ */
.ll-cta {
  position:relative;
  background:var(--primary);
  padding:112px 0;
  text-align:center;
  overflow:hidden;
}
.ll-cta__bg {
  position:absolute; inset:0;
  background:
    radial-gradient(ellipse 50% 70% at 50% 50%, rgba(255,255,255,0.06) 0%, transparent 60%),
    radial-gradient(ellipse 30% 40% at 15% 85%, rgba(0,0,0,0.1) 0%, transparent 50%);
}
.ll-cta__inner { position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; gap:14px; }
.ll-cta__ar   { font-size:clamp(24px,4vw,46px); font-weight:900; direction:rtl; color:rgba(255,255,255,0.08); letter-spacing:-0.02em; user-select:none; line-height:1; }
.ll-cta__h2   { font-size:clamp(26px,3.8vw,46px); font-weight:900; letter-spacing:-0.028em; color:#fff; margin:0; line-height:1.1; }
.ll-cta__sub  { font-size:17px; color:rgba(255,255,255,0.7); max-width:420px; line-height:1.65; margin:0; }
.ll-cta__note { font-size:12px; color:rgba(255,255,255,0.45); margin:0; }
"""

pathlib.Path(r'c:\Users\user_2\Desktop\lahja2\learnARABIC\frontend\src\pages\LahjaLanding.tsx').write_text(TSX, encoding='utf-8')
pathlib.Path(r'c:\Users\user_2\Desktop\lahja2\learnARABIC\frontend\src\pages\LahjaLanding.css').write_text(CSS, encoding='utf-8')
print(f"TSX: {TSX.count(chr(10))} lines | CSS: {CSS.count(chr(10))} lines")
