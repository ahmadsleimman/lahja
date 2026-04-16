import React from 'react';

// ─── Variant definitions ────────────────────────────────────────────────────
// All variants share the same brand color palette: brand-* (navy) + accent (gold)
// Only the animation shape differs between variants.

type Variant =
  | 'dashboard'   // student / tutor / lp dashboards   – orbiting rings
  | 'booking'     // booking & checkout pages           – pulsing calendar
  | 'tutors'      // tutor selection/listing            – card skeleton
  | 'courses'     // courses pages                      – flipping book
  | 'profile'     // profile pages                      – avatar pulse
  | 'sessions'    // my-sessions / session credits      – rotating clock
  | 'ai'          // AI chat / analytics                – typing dots bubble
  | 'availability'; // LP availability                  – slot grid

interface PageLoaderProps {
  variant?: Variant;
  message?: string;
  fullScreen?: boolean;
}

// ─── Individual loaders (same brand colors, different shapes) ───────────────

const DashboardLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Three orbiting rings */}
    <div className="relative w-20 h-20">
      <div className="absolute inset-0 rounded-full border-4 border-brand-200" />
      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-500 animate-spin" />
      <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-brand-300 animate-spin" style={{ animationDuration: '0.8s', animationDirection: 'reverse' }} />
      <div className="absolute inset-4 rounded-full bg-brand-100 flex items-center justify-center">
        <span className="text-brand-500 text-xs font-bold">لهجة</span>
      </div>
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="flex justify-center gap-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
    </div>
  </div>
);

const BookingLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Pulsing calendar icon */}
    <div className="relative">
      <div className="w-20 h-20 bg-brand-50 rounded-2xl flex items-center justify-center shadow-lg">
        <div className="w-12 h-12 flex flex-col items-center">
          {/* Calendar header */}
          <div className="w-full h-3 bg-brand-500 rounded-t-md" />
          {/* Calendar body */}
          <div className="w-full flex-1 bg-white rounded-b-md border border-brand-200 grid grid-cols-3 gap-0.5 p-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={`rounded-sm h-2 ${i === 2 ? 'bg-accent-500' : 'bg-brand-200'}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="absolute -inset-2 rounded-3xl border-2 border-brand-300 animate-ping opacity-40" />
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="w-40 h-1.5 bg-brand-100 rounded-full overflow-hidden mx-auto">
        <div className="h-full bg-brand-500 rounded-full animate-pulse" style={{ width: '60%' }} />
      </div>
    </div>
  </div>
);

const TutorsLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Three skeleton tutor cards staggered */}
    <div className="flex gap-3">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-16 bg-brand-50 rounded-xl p-2 flex flex-col items-center gap-1.5 shadow animate-pulse"
          style={{ animationDelay: `${i * 0.18}s` }}
        >
          <div className="w-8 h-8 bg-brand-200 rounded-full" />
          <div className="w-10 h-1.5 bg-brand-200 rounded" />
          <div className="w-8 h-1.5 bg-brand-100 rounded" />
        </div>
      ))}
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="flex justify-center gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  </div>
);

const CoursesLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Flipping book */}
    <div className="relative w-20 h-20 flex items-center justify-center">
      <div className="w-14 h-16 bg-brand-500 rounded-r-lg rounded-tl-sm shadow-lg flex items-center justify-center"
        style={{ animation: 'flip-book 1.2s ease-in-out infinite alternate' }}>
        <div className="space-y-1.5 px-2 w-full">
          {[100, 70, 90, 60].map((w, i) => (
            <div key={i} className="h-1 bg-brand-200 rounded" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
      {/* Shadow page */}
      <div className="absolute left-7 top-1 w-14 h-16 bg-brand-300 rounded-r-lg rounded-tl-sm -z-10" />
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="w-40 h-1.5 bg-brand-100 rounded-full overflow-hidden mx-auto">
        <div className="h-full bg-brand-500 rounded-full animate-pulse" style={{ width: '55%' }} />
      </div>
    </div>
  </div>
);

const ProfileLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Avatar pulse with rings */}
    <div className="relative">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-400 to-brand-500 flex items-center justify-center shadow-lg animate-pulse">
        <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
        </svg>
      </div>
      <div className="absolute -inset-2 rounded-full border-2 border-brand-300 animate-ping opacity-50" />
      <div className="absolute -inset-4 rounded-full border border-brand-200 animate-ping opacity-30" style={{ animationDelay: '0.3s' }} />
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="flex justify-center gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  </div>
);

const SessionsLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Rotating clock */}
    <div className="relative w-20 h-20">
      <div className="w-20 h-20 rounded-full border-4 border-brand-200 flex items-center justify-center bg-brand-50">
        {/* Clock hands */}
        <div className="relative w-8 h-8">
          {/* Hour hand */}
          <div className="absolute bottom-1/2 left-1/2 w-0.5 h-3 bg-brand-500 rounded origin-bottom -translate-x-1/2 animate-spin" style={{ animationDuration: '6s' }} />
          {/* Minute hand */}
          <div className="absolute bottom-1/2 left-1/2 w-0.5 h-4 bg-brand-400 rounded origin-bottom -translate-x-1/2 animate-spin" style={{ animationDuration: '1s' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-brand-500 rounded-full" />
          </div>
        </div>
      </div>
      {/* Tick marks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
        <div key={deg} className="absolute inset-0 flex justify-center"
          style={{ transform: `rotate(${deg}deg)` }}>
          <div className={`w-0.5 rounded-full bg-brand-300 ${deg % 90 === 0 ? 'h-2 mt-1' : 'h-1 mt-1.5'}`} />
        </div>
      ))}
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="flex justify-center gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 bg-brand-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  </div>
);

const AILoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Chat bubble with typing dots */}
    <div className="relative">
      <div className="w-20 h-14 bg-brand-50 rounded-2xl rounded-bl-sm flex items-center justify-center shadow-lg border border-brand-200">
        <div className="flex gap-2">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-3 h-3 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
      </div>
      {/* Bubble tail */}
      <div className="absolute -bottom-2 left-4 w-4 h-4 bg-brand-50 border-b border-l border-brand-200"
        style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
      {/* Sparkle */}
      <div className="absolute -top-2 -right-2 w-5 h-5 text-accent-500 animate-spin" style={{ animationDuration: '3s' }}>
        ✦
      </div>
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <p className="text-xs text-brand-400">AI is thinking...</p>
    </div>
  </div>
);

const AvailabilityLoader: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center gap-6">
    {/* Slot grid animating in */}
    <div className="grid grid-cols-4 gap-1.5">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className={`w-8 h-5 rounded ${i % 4 === 2 ? 'bg-brand-500' : 'bg-brand-100'} animate-pulse`}
          style={{ animationDelay: `${i * 0.08}s` }}
        />
      ))}
    </div>
    <div className="space-y-1 text-center">
      <p className="font-semibold text-brand-500 animate-pulse">{message}</p>
      <div className="w-40 h-1.5 bg-brand-100 rounded-full overflow-hidden mx-auto">
        <div className="h-full bg-brand-500 rounded-full animate-pulse" style={{ width: '70%' }} />
      </div>
    </div>
  </div>
);

// ─── Variant map ────────────────────────────────────────────────────────────

// Single shared background — consistent brand look across all pages
const SHARED_BG = 'from-brand-50 via-white to-brand-100';

const LOADER_MAP: Record<Variant, React.FC<{ message: string }>> = {
  dashboard: DashboardLoader,
  booking: BookingLoader,
  tutors: TutorsLoader,
  courses: CoursesLoader,
  profile: ProfileLoader,
  sessions: SessionsLoader,
  ai: AILoader,
  availability: AvailabilityLoader,
};

// ─── Main component ─────────────────────────────────────────────────────────

const PageLoader: React.FC<PageLoaderProps> = ({
  variant = 'dashboard',
  message = 'Loading...',
  fullScreen = true,
}) => {
  const Loader = LOADER_MAP[variant];

  return (
    <div className={`${fullScreen ? 'min-h-screen' : 'py-24'} bg-gradient-to-br ${SHARED_BG} flex items-center justify-center`}>
      <Loader message={message} />
    </div>
  );
};

export default PageLoader;
