import React, { useEffect, useState } from 'react';
import { LightBulbIcon } from '@heroicons/react/24/outline';
import { apiEndpoints } from '../../config/apiEndpoints';

interface AdvicePoint {
  icon: string;
  title: string;
  detail: string;
}

interface Advice {
  advice_text: string;
  advice_points: AdvicePoint[];
  date: string;
}

const normalizeAdvice = (payload: any): Advice | null => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  return {
    advice_text: typeof payload.advice_text === 'string' ? payload.advice_text : '',
    advice_points: Array.isArray(payload.advice_points) ? payload.advice_points : [],
    date: typeof payload.date === 'string' ? payload.date : '',
  };
};

const DailyAdviceCard: React.FC = () => {
  const [advice, setAdvice] = useState<Advice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    fetch(apiEndpoints.ai.dailyAdvice, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAdvice(normalizeAdvice(d)))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3 py-1">
        <div className="advice-card__shimmer h-4 rounded-lg w-3/4" />
        <div className="advice-card__shimmer h-4 rounded-lg w-full" />
        <div className="advice-card__shimmer h-4 rounded-lg w-5/6" />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="advice-card__shimmer h-16 rounded-xl" />
          <div className="advice-card__shimmer h-16 rounded-xl" style={{ animationDelay: '0.15s' }} />
        </div>
      </div>
    );
  }

  if (!advice) return null;

  const advicePoints = advice.advice_points ?? [];

  const pointAccents = [
    { bg: '#006D7712', border: '#006D7730', dot: '#006D77' },
    { bg: '#E2957812', border: '#E2957830', dot: '#E29578' },
    { bg: '#0ea5e912', border: '#0ea5e930', dot: '#0ea5e9' },
    { bg: '#10b98112', border: '#10b98130', dot: '#10b981' },
  ];

  return (
    <div className="advice-card">
      {/* Main text block */}
      <div className="relative mb-4 pl-4">
        <span className="absolute left-0 top-0 bottom-0 w-1 rounded-full" style={{ background: 'linear-gradient(180deg,#006D77,#E29578)' }} />
        <div className="flex items-start gap-2 mb-1">
          <LightBulbIcon className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#006D77' }} />
          <p className="text-xs font-bold text-[#006D77] uppercase tracking-wide">Today's Insight</p>
        </div>
        <p className="text-sm text-[#334155] leading-relaxed font-medium">{advice.advice_text}</p>
      </div>

      {/* Points grid */}
      {advicePoints.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {advicePoints.map((pt, i) => {
            const accent = pointAccents[i % pointAccents.length];
            return (
              <div
                key={i}
                className="group flex items-start gap-3 p-3 rounded-xl border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm"
                style={{ background: accent.bg, borderColor: accent.border }}
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-base flex-shrink-0 shadow-sm"
                  style={{ background: accent.dot + '20', border: `1px solid ${accent.dot}30` }}
                >
                  {pt.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-black text-[#0F1923] leading-tight truncate">{pt.title}</p>
                  <p className="text-[11px] text-gray-500 leading-snug mt-0.5">{pt.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DailyAdviceCard;
