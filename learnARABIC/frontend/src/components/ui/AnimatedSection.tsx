import React from 'react';
import { useInView } from '../../hooks/useAnimations';

interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  animation?: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scaleIn' | 'rotateIn';
  delay?: number;
  duration?: number;
}

const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  children,
  className = '',
  animation = 'fadeIn',
  delay = 0,
  duration = 600
}) => {
  const [ref, isInView] = useInView();

  const animationClasses = {
    fadeIn: isInView 
      ? 'opacity-100 translate-y-0' 
      : 'opacity-0 translate-y-4',
    slideUp: isInView 
      ? 'opacity-100 translate-y-0' 
      : 'opacity-0 translate-y-8',
    slideDown: isInView 
      ? 'opacity-100 translate-y-0' 
      : 'opacity-0 -translate-y-8',
    slideLeft: isInView 
      ? 'opacity-100 translate-x-0' 
      : 'opacity-0 translate-x-8',
    slideRight: isInView 
      ? 'opacity-100 translate-x-0' 
      : 'opacity-0 -translate-x-8',
    scaleIn: isInView 
      ? 'opacity-100 scale-100' 
      : 'opacity-0 scale-95',
    rotateIn: isInView 
      ? 'opacity-100 rotate-0' 
      : 'opacity-0 rotate-3'
  };

  return (
    <div
      ref={ref}
      className={`transform transition-all ease-out ${animationClasses[animation]} ${className}`}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`
      }}
    >
      {children}
    </div>
  );
};

// Staggered animation for lists
interface StaggeredListProps {
  children: React.ReactNode[];
  className?: string;
  itemClassName?: string;
  staggerDelay?: number;
  animation?: 'fadeIn' | 'slideUp' | 'slideLeft' | 'slideRight' | 'scaleIn';
}

export const StaggeredList: React.FC<StaggeredListProps> = ({
  children,
  className = '',
  itemClassName = '',
  staggerDelay = 100,
  animation = 'slideUp'
}) => {
  return (
    <div className={className}>
      {children.map((child, index) => (
        <AnimatedSection
          key={index}
          animation={animation}
          delay={index * staggerDelay}
          className={itemClassName}
        >
          {child}
        </AnimatedSection>
      ))}
    </div>
  );
};

// Floating animation component
interface FloatingElementProps {
  children: React.ReactNode;
  className?: string;
  amplitude?: number;
  speed?: number;
}

export const FloatingElement: React.FC<FloatingElementProps> = ({
  children,
  className = '',
  amplitude = 10,
  speed = 3
}) => {
  return (
    <div className={`animate-float ${className}`}>
      {children}
    </div>
  );
};

// Gradient text animation
interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
}

export const GradientText: React.FC<GradientTextProps> = ({
  children,
  className = '',
  colors = ['from-primary-600', 'via-teal-600', 'to-cyan-600']
}) => {
  return (
    <span className={`bg-gradient-to-r ${colors.join(' ')} bg-clip-text text-transparent animate-gradient ${className}`}>
      {children}
    </span>
  );
};

// Typewriter effect component
interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  cursor?: boolean;
}

export const Typewriter: React.FC<TypewriterProps> = ({
  text,
  speed = 50,
  className = '',
  cursor = true
}) => {
  const [displayText, setDisplayText] = React.useState('');
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [showCursor, setShowCursor] = React.useState(true);

  React.useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(currentIndex + 1);
      }, speed);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, text, speed]);

  React.useEffect(() => {
    if (cursor) {
      const cursorTimer = setInterval(() => {
        setShowCursor(prev => !prev);
      }, 500);

      return () => clearInterval(cursorTimer);
    }
  }, [cursor]);

  return (
    <span className={className}>
      {displayText}
      {cursor && (
        <span className={`${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
          |
        </span>
      )}
    </span>
  );
};

export default AnimatedSection;

