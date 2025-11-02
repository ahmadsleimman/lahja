import React from 'react';

interface BackgroundPatternProps {
  variant?: 'subtle' | 'elegant' | 'luxury' | 'minimal';
  opacity?: number;
}

const BackgroundPattern: React.FC<BackgroundPatternProps> = ({
  variant = 'elegant',
  opacity = 0.05,
}) => {
  const patterns = {
    subtle: (
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 right-10 w-72 h-72 bg-gradient-to-br from-arabic-gold/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-gradient-to-tr from-arabic-red/10 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>
    ),
    elegant: (
      <div className="absolute inset-0 overflow-hidden" style={{opacity}}>
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="arabic-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <circle cx="50" cy="50" r="2" fill="currentColor" className="text-arabic-gold">
                <animate attributeName="r" values="1;3;1" dur="4s" repeatCount="indefinite" />
              </circle>
              <circle cx="20" cy="20" r="1.5" fill="currentColor" className="text-arabic-red">
                <animate attributeName="r" values="0.5;2;0.5" dur="3s" repeatCount="indefinite" />
              </circle>
              <circle cx="80" cy="80" r="1" fill="currentColor" className="text-arabic-sand">
                <animate attributeName="r" values="0.5;1.5;0.5" dur="5s" repeatCount="indefinite" />
              </circle>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#arabic-pattern)" />
        </svg>
      </div>
    ),
    luxury: (
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-gradient-to-br from-arabic-gold/30 via-arabic-red/20 to-transparent rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-gradient-to-tr from-arabic-red/20 via-arabic-sand/30 to-transparent rounded-full blur-2xl animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-arabic-gold/10 to-arabic-black/10 rounded-full blur-3xl animate-pulse"></div>
      </div>
    ),
    minimal: (
      <div className="absolute inset-0 overflow-hidden" style={{opacity}}>
        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-arabic-gold/50 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-arabic-red/50 to-transparent"></div>
        <div className="absolute left-0 top-0 w-1 h-full bg-gradient-to-b from-transparent via-arabic-sand/50 to-transparent"></div>
        <div className="absolute right-0 top-0 w-1 h-full bg-gradient-to-b from-transparent via-arabic-green/50 to-transparent"></div>
      </div>
    ),
  };

  return patterns[variant];
};

export default BackgroundPattern;
