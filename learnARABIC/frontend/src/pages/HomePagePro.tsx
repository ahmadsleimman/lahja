import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './HomePage.css';

const HomePagePro = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Smart CTA: authenticated users go straight to bundle selection;
  // guests are sent to register with a ?next redirect so after sign-up
  // they land on the bundle selection page automatically.
  const handleStartLearning = () => {
    if (isAuthenticated) {
      navigate('/bundle-selection');
    } else {
      navigate('/register?next=/bundle-selection');
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const CheckIcon = ({ light }: { light?: boolean }) => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M2 7l3.5 3.5 6.5-6"
        stroke={light ? 'rgba(255,255,255,0.85)' : '#006D77'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div className="hp">

      {/*
          HERO
           */}
      <section className="hp-hero">
        <div className="hp-hero__bg" />
        <div className="hp-hero__particles">
          {[...Array(6)].map((_, i) => <span key={i} className="hp-hero__particle" />)}
        </div>

        <div className="hp-wrap hp-hero__inner">

          {/* Left  copy */}
          <div className="hp-hero__text reveal fade-up">
            <span className="hp-badge"> AI-Powered Arabic Learning</span>
            <h1 className="hp-hero__h1">
              Master Arabic<br />
              <span className="hp-hero__accent">with Confidence</span>
            </h1>
            <p className="hp-hero__sub">
              Join 50,000&nbsp;+ learners on the only platform that pairs native tutors,
              AI-powered feedback, and authentic cultural immersion.
            </p>
            <div className="hp-hero__actions">
              <button onClick={handleStartLearning} className="hp-btn hp-btn--primary">Start Learning Free</button>
              <a href="#features" className="hp-btn hp-btn--ghost">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                  <polygon points="10,8 16,12 10,16" fill="currentColor" />
                </svg>
                See How It Works
              </a>
            </div>
            <div className="hp-hero__stats">
              <div className="hp-hero__stat">
                <strong>50K+</strong><span>Active Learners</span>
              </div>
              <div className="hp-hero__stat-divider" />
              <div className="hp-hero__stat">
                <strong>200+</strong><span>Native Tutors</span>
              </div>
              <div className="hp-hero__stat-divider" />
              <div className="hp-hero__stat">
                <strong>4.9</strong><span>Avg Rating</span>
              </div>
            </div>
          </div>

          {/* Right  image */}
          <div className="hp-hero__visual reveal fade-right">
            <div className="hp-hero__img-wrap">
              <img src="/brand-1.png" alt="Lahja learning environment" className="hp-hero__img" />
              <div className="hp-hero__img-badge hp-hero__img-badge--tl">
                <span className="hp-hero__img-badge-icon"></span>
                <div>
                  <strong>8 Dialects</strong>
                  <span>All Arabic varieties</span>
                </div>
              </div>
              <div className="hp-hero__img-badge hp-hero__img-badge--br">
                <span className="hp-hero__img-badge-icon"></span>
                <div>
                  <strong>AI Feedback</strong>
                  <span>Instant corrections</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="hp-hero__wave">
          <svg viewBox="0 0 1440 70" fill="none" preserveAspectRatio="none">
            <path d="M0,35 C360,80 1080,0 1440,35 L1440,70 L0,70 Z" fill="#F8F5F0" />
          </svg>
        </div>
      </section>


      {/*
          FEATURES
           */}
      <section className="hp-features" id="features">
        <div className="hp-wrap">
          <div className="hp-section-header reveal fade-up">
            <span className="hp-eyebrow">What You Get</span>
            <h2 className="hp-section-title">Everything You Need to Master Arabic</h2>
            <p className="hp-section-sub">
              A complete learning ecosystem powered by AI and supported by native speakers.
            </p>
          </div>

          <div className="hp-features__grid">
            {[
              { icon: '🤖', title: 'AI-Powered Learning', desc: 'Get instant feedback on pronunciation, grammar and vocabulary with advanced AI technology.' },
              { icon: '👩‍🏫', title: 'Native Tutors 24/7', desc: 'Connect with certified native Arabic tutors available around the clock for personalised lessons.' },
              { icon: '📋', title: 'Structured Curriculum', desc: 'Follow a proven learning path from beginner to advanced with comprehensive course materials.' },
              { icon: '📊', title: 'Progress Tracking', desc: 'Monitor your improvement with detailed analytics, XP points and milestone achievements.' },
              { icon: '🌍', title: 'Multiple Dialects', desc: 'Learn MSA plus Egyptian, Levantine, Gulf, and Moroccan dialects with specialist tutors.' },
              { icon: '🗓️', title: 'Flexible Scheduling', desc: 'Learn at your own pace with on-demand lessons and fully flexible tutor availability.' },
            ].map((f, i) => (
              <div
                key={f.title}
                className="hp-feature-card reveal fade-up"
                style={{ transitionDelay: `${i * 70}ms` }}
              >
                <div className="hp-feature-card__icon-wrap">
                  <span className="hp-feature-card__emoji">{f.icon}</span>
                </div>
                <h3 className="hp-feature-card__title">{f.title}</h3>
                <p className="hp-feature-card__desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/*
          TIMELINE  vertical top-to-bottom
           */}
      <section className="hp-timeline" id="journey">
        <div className="hp-wrap">
          <div className="hp-section-header reveal fade-up">
            <span className="hp-eyebrow hp-eyebrow--light">Your Journey</span>
            <h2 className="hp-section-title hp-section-title--light">Your Path to Arabic Fluency</h2>
            <p className="hp-section-sub hp-section-sub--light">
              Four clear steps from complete beginner to confident speaker.
            </p>
          </div>

          <div className="hp-timeline__track">
            <div className="hp-timeline__line" />

            {[
              { n: '01', title: 'Choose Your Dialect', desc: 'Select your preferred Arabic dialect  MSA, Egyptian, Levantine, Gulf, or Moroccan. Every path is unique to you.' },
              { n: '02', title: 'Get Your Learning Plan', desc: 'Receive a personalised curriculum tailored to your proficiency level, goals, and available time.' },
              { n: '03', title: 'Learn & Practice Daily', desc: 'Study with interactive lessons, AI pronunciation tools and vocabulary drills at your own pace.' },
              { n: '04', title: 'Master with Live Tutors', desc: 'Perfect your fluency through live sessions with certified native Arabic tutors. Real conversations, real results.' },
            ].map((step, i) => (
              <div
                key={step.n}
                className="hp-timeline__item reveal fade-up"
                style={{ transitionDelay: `${i * 110}ms` }}
              >
                <div className="hp-timeline__node">
                  <span className="hp-timeline__num">{step.n}</span>
                </div>
                <div className="hp-timeline__card">
                  <h3 className="hp-timeline__title">{step.title}</h3>
                  <p className="hp-timeline__desc">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/*
          BRAND SHOWCASE
           */}
      <section className="hp-brand">
        <div className="hp-wrap hp-brand__inner">
          <div className="hp-brand__img-wrap reveal fade-right">
            <img src="/brand-2.png" alt="Lahja experience" className="hp-brand__img" />
          </div>
          <div className="hp-brand__content reveal fade-up" style={{ transitionDelay: '80ms' }}>
            <h2 className="hp-brand__title">More Than a Platform —<br />It's an Experience</h2>
            <p className="hp-brand__text">
              Lahja was built on a simple belief: language is culture. Every dialect carries centuries of
              history, poetry, and human connection. We designed Lahja not just as a learning tool, but as
              a gateway into the Arab world — pairing AI-driven precision with the warmth of real native tutors.
            </p>
            <div className="hp-brand__stats">
              <div className="hp-brand__stat"><strong>50K+</strong><span>Learners</span></div>
              <div className="hp-brand__stat"><strong>8</strong><span>Dialects</span></div>
              <div className="hp-brand__stat"><strong>200+</strong><span>Tutors</span></div>
            </div>
          </div>
        </div>
      </section>


      {/*
          PRICING
           */}
      <section className="hp-pricing" id="pricing">
        <div className="hp-wrap">
          <div className="hp-section-header reveal fade-up">
            <span className="hp-eyebrow hp-eyebrow--light">Pricing</span>
            <h2 className="hp-section-title hp-section-title--light">Choose Your Learning Path</h2>
            <p className="hp-section-sub hp-section-sub--light">
              All plans include live native tutors, AI practice tools, and flexible scheduling.
            </p>
          </div>

          <div className="hp-pricing__grid">

            {/* Starter */}
            <div className="hp-plan reveal fade-up">
              <p className="hp-plan__name">Starter</p>
              <div className="hp-plan__price"><span>$109</span><em>/month</em></div>
              <p className="hp-plan__meta">5 live sessions  1-month access</p>
              <hr className="hp-plan__divider" />
              <ul className="hp-plan__features">
                {['5 live tutor sessions', 'AI practice tools', 'Flexible scheduling', '1-month access'].map((f) => (
                  <li key={f}><CheckIcon />{f}</li>
                ))}
              </ul>
              <button className="hp-plan__btn" onClick={handleStartLearning}>Get Started</button>
            </div>

            {/* Growth */}
            <div className="hp-plan reveal fade-up" style={{ transitionDelay: '80ms' }}>
              <p className="hp-plan__name">Growth</p>
              <div className="hp-plan__price"><span>$259</span><em>/month</em></div>
              <p className="hp-plan__meta">12 live sessions  1-month access</p>
              <hr className="hp-plan__divider" />
              <ul className="hp-plan__features">
                {['12 live tutor sessions', 'AI practice tools', '2 proficiency tests', 'Flexible scheduling', '1-month access'].map((f) => (
                  <li key={f}><CheckIcon />{f}</li>
                ))}
              </ul>
              <button className="hp-plan__btn" onClick={handleStartLearning}>Get Started</button>
            </div>

            {/* Pro  featured */}
            <div className="hp-plan hp-plan--featured reveal fade-up" style={{ transitionDelay: '160ms' }}>
              <div className="hp-plan__badge">Most Popular</div>
              <p className="hp-plan__name">Pro</p>
              <div className="hp-plan__price"><span>$499</span><em>/2 months</em></div>
              <p className="hp-plan__meta">25 live sessions  2-month access</p>
              <hr className="hp-plan__divider" />
              <ul className="hp-plan__features">
                {['25 live tutor sessions', 'AI practice tools', '3 proficiency tests', '3 courses included', 'Flexible scheduling', '2-month access'].map((f) => (
                  <li key={f}><CheckIcon light />{f}</li>
                ))}
              </ul>
              <button className="hp-plan__btn hp-plan__btn--white" onClick={handleStartLearning}>Start Learning</button>
            </div>

            {/* Elite */}
            <div className="hp-plan reveal fade-up" style={{ transitionDelay: '240ms' }}>
              <p className="hp-plan__name">Elite</p>
              <div className="hp-plan__price"><span>$999</span><em>/3 months</em></div>
              <p className="hp-plan__meta">50 live sessions  3-month access</p>
              <hr className="hp-plan__divider" />
              <ul className="hp-plan__features">
                {['50 live tutor sessions', 'AI practice tools', '5 proficiency tests', 'Full course access', 'Flexible scheduling', '3-month access'].map((f) => (
                  <li key={f}><CheckIcon />{f}</li>
                ))}
              </ul>
              <button className="hp-plan__btn" onClick={handleStartLearning}>Go Elite</button>
            </div>

          </div>
          <p className="hp-pricing__note">All plans include flexible scheduling  Cancel anytime  No hidden fees</p>
        </div>
      </section>


      {/*
          TESTIMONIALS
           */}
      <section className="hp-testimonials" id="reviews">
        <div className="hp-wrap">
          <div className="hp-section-header reveal fade-up">
            <span className="hp-eyebrow">Testimonials</span>
            <h2 className="hp-section-title">Trusted by Thousands of Learners</h2>
            <p className="hp-section-sub">Real results from real people across the world.</p>
          </div>

          <div className="hp-testimonials__grid">
            {[
              { quote: 'Lahja transformed my Arabic learning experience. The AI pronunciation tool is incredible, and my tutor Sarah is amazing. I went from zero to conversational in just 3 months!', name: 'Michael Chen', role: 'Software Engineer', init: 'MC' },
              { quote: 'As a business consultant working in the Middle East, Lahja gave me the confidence to communicate with clients in their native language. The dialect courses are exceptional!', name: 'Laura Martinez', role: 'Business Consultant', init: 'LM' },
              { quote: 'The structured curriculum and native tutors make all the difference. I love the flexibility to learn at my own pace. Highly recommend for serious language learners!', name: 'Ahmed Al-Sayed', role: 'Medical Student', init: 'AA' },
            ].map((t, i) => (
              <div
                key={t.name}
                className="hp-tcard reveal fade-up"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="hp-tcard__stars"></div>
                <p className="hp-tcard__quote">"{t.quote}"</p>
                <div className="hp-tcard__author">
                  <div className="hp-tcard__avatar">{t.init}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePagePro;
