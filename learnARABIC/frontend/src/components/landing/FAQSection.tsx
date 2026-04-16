import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const FAQS = [
  {
    q: 'Which dialect should I choose to start with?',
    a: 'It depends on your goal. Egyptian Arabic is the most universally understood and a great entry point. Gulf Arabic is essential for business in the Arabian Peninsula. Levantine connects you with Syria, Lebanon, Jordan and Palestinian culture. Moroccan is distinctively North African and rich with French and Amazigh influence. Modern Standard Arabic (MSA) is used across formal media, education and pan-Arab communication. You can start one dialect and add a second at any time — your progress is tracked independently per dialect.',
  },
  {
    q: 'How does the AI coach actually work?',
    a: "Lahja's AI coach is powered by Claude and GPT-4o. It analyses your spoken and written responses for pronunciation accuracy, grammar correctness and vocabulary depth — then delivers real-time, dialect-specific feedback. Between live sessions it auto-generates daily challenges, spaced-repetition flashcard decks and pronunciation drills targeting your specific weak points.",
  },
  {
    q: 'How are tutors selected and vetted?',
    a: 'Every tutor is a certified native speaker who passes a structured interview and an in-session teaching quality assessment before being listed on the platform. They are matched to you based on your chosen dialect, proficiency level, goals and availability. You can switch tutors at any time without losing session history.',
  },
  {
    q: 'Can I switch dialects without losing my progress?',
    a: 'Yes. Your XP rank, lesson history and AI feedback data are stored independently per dialect. Starting a second dialect does not affect your existing one. You can even study two dialects in parallel under the same subscription.',
  },
  {
    q: 'What happens after I book a session?',
    a: "You'll receive a session confirmation email and a pre-session vocabulary brief tailored to your level. After the session, your tutor submits detailed feedback notes, the AI scores your pronunciation and fluency, and your next auto-generated practice plan is updated based on the combined assessment.",
  },
  {
    q: 'Is there a free trial before I subscribe?',
    a: 'Yes. Your first live tutor session is completely free — no credit card required. You also get 3 days of full AI coach and daily challenge access to explore the platform before choosing a plan.',
  },
];

const FAQSection: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);

  const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: (i = 0) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.42, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
    }),
  };

  return (
    <section className="ll-sec ll-sec--white">
      <div className="ll-wrap">
        <div className="ll-hd">
          <span className="ll-eyebrow">FAQ</span>
          <h2 className="ll-h2">Common questions</h2>
          <p className="ll-lead">Everything you need to know before starting your Arabic journey.</p>
        </div>

        <div className="ll-faq">
          {FAQS.map((f, i) => (
            <motion.div
              key={f.q}
              className={`ll-faq__item${open === i ? ' ll-faq__item--open' : ''}`}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-20px' }}
            >
              <button
                className="ll-faq__q"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <span>{f.q}</span>
                <span className="ll-faq__icon" aria-hidden>
                  {open === i ? '−' : '+'}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    className="ll-faq__a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: 'auto',
                      opacity: 1,
                      transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: { duration: 0.22, ease: 'easeIn' },
                    }}
                  >
                    <p>{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
