import React from 'react';

interface ProfessionalCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'luxury' | 'gradient' | 'minimal';
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
}

const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  children,
  variant = 'default',
  hover = true,
  padding = 'md',
  className = '',
  onClick,
}) => {
  const baseClasses = 'rounded-3xl transition-all duration-500';
  
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  const variantClasses = {
    default: 'bg-white shadow-soft border border-arabic-sand/20',
    glass: 'bg-white/80 backdrop-blur-xl shadow-xl border border-arabic-gold/20',
    luxury: 'bg-gradient-to-br from-white to-sand-50/50 shadow-2xl border border-arabic-gold/30',
    gradient: 'bg-gradient-to-br from-arabic-luxury shadow-2xl border border-arabic-gold/40',
    minimal: 'bg-white/60 backdrop-blur-sm shadow-soft border border-arabic-sand/10',
  };

  const hoverClasses = hover ? {
    default: 'hover:shadow-xl hover:-translate-y-2 hover:border-arabic-gold/40',
    glass: 'hover:shadow-2xl hover:-translate-y-2 hover:border-arabic-gold/40 hover:bg-white/90',
    luxury: 'hover:shadow-glow hover:-translate-y-2 hover:border-arabic-gold/50',
    gradient: 'hover:shadow-glow-red hover:scale-105 hover:border-arabic-gold/60',
    minimal: 'hover:shadow-xl hover:-translate-y-1 hover:border-arabic-sand/30 hover:bg-white/80',
  }[variant] : '';

  const cursorClass = onClick ? 'cursor-pointer' : '';

  const classes = `${baseClasses} ${paddingClasses[padding]} ${variantClasses[variant]} ${hoverClasses} ${cursorClass} ${className}`;

  return (
    <div className={classes} onClick={onClick}>
      <div className="relative">
        {children}
      </div>
    </div>
  );
};

interface CardHeaderProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  icon,
  badge,
  className = '',
}) => {
  return (
    <div className={`flex items-center justify-between mb-6 ${className}`}>
      <div className="flex items-center space-x-4">
        {icon && (
          <div className="p-3 bg-gradient-to-br from-arabic-gold/20 to-arabic-red/20 rounded-2xl border border-arabic-gold/30">
            {icon}
          </div>
        )}
        <div>
          {children}
        </div>
      </div>
      {badge && (
        <div className="px-3 py-1 bg-gradient-to-r from-arabic-gold/20 to-arabic-red/20 text-arabic-gold text-sm font-semibold rounded-full border border-arabic-gold/30">
          {badge}
        </div>
      )}
    </div>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`text-sand-700 leading-relaxed ${className}`}>
      {children}
    </div>
  );
};

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`mt-6 pt-6 border-t border-arabic-sand/20 ${className}`}>
      {children}
    </div>
  );
};

export default ProfessionalCard;
