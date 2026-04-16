import React from 'react';
import { motion } from 'framer-motion';

const OLD_WAY = [
  'Generic apps with no dialect focus',
  'Grammar drills with zero live conversation',
  'Slow plateau — months with no real progress',
  'One-size-fits-all curriculum',
  'No pronunciation coaching or accountability',
];

const LAHJA_WAY = [
  'Dialect-specific curriculum from day one',
  'Live native tutors + AI conversation coach',
  'Measurable fluency milestones in weeks',
  'Adaptive to your level, goals and schedule',
  'Real-time pronunciation scoring every session',
];

const IcoX = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
    <line x1="3" y1="3" x2="11" y2="11" />
    <line x1="11" y1="3" x2="3" y2="11" />
  </svg>
);

const IcoCheck = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2 7 5.5 10.5 12 3" />
  </svg>
);

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.46, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const CompareSection: React.FC = () => (
  <section className="ll-sec ll-sec--cream">
    <div className="ll-wrap">
      <div className="ll-hd">
        <span className="ll-eyebrow">Why Lahja</span>
        <h2 className="ll-h2">A smarter way to learn Arabic</h2>
        <p className="ll-lead">
          Most Arabic learners plateau within months. Lahja is built to break that ceiling.
        </p>
      </div>

      <div className="ll-cmp">
        {/* Old way */}
        <motion.div
          className="ll-cmp__col ll-cmp__col--bad"
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          <div className="ll-cmp__head ll-cmp__head--bad">
            <span className="ll-cmp__head-label">Traditional Learning</span>
          </div>
          <ul className="ll-cmp__list">
            {OLD_WAY.map((t) => (
              <li key={t}>
                <span className="ll-cmp__ico ll-cmp__ico--bad">
                  <IcoX />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* VS divider */}
        <motion.div
          className="ll-cmp__divider"
          variants={fadeUp}
          custom={1}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="ll-cmp__vs">VS</div>
        </motion.div>

        {/* Lahja way */}
        <motion.div
          className="ll-cmp__col ll-cmp__col--good"
          variants={fadeUp}
          custom={2}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          <div className="ll-cmp__head ll-cmp__head--good">
            <span className="ll-cmp__head-label">The Lahja Way</span>
          </div>
          <ul className="ll-cmp__list">
            {LAHJA_WAY.map((t) => (
              <li key={t}>
                <span className="ll-cmp__ico ll-cmp__ico--good">
                  <IcoCheck />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  </section>
);

export default CompareSection;
