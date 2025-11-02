import { useEffect, useState, useRef, useCallback } from 'react';

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  networkRequests: number;
  errorCount: number;
  lastRender: Date;
}

interface UsePerformanceOptions {
  trackMemory?: boolean;
  trackNetwork?: boolean;
  trackErrors?: boolean;
  reportInterval?: number;
}

export const usePerformance = (componentName: string, options: UsePerformanceOptions = {}) => {
  const {
    trackMemory = true,
    trackNetwork = true,
    trackErrors = true,
    reportInterval = 30000 // 30 seconds
  } = options;

  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    memoryUsage: 0,
    networkRequests: 0,
    errorCount: 0,
    lastRender: new Date()
  });

  const renderStartTime = useRef<number>(0);
  const networkRequestCount = useRef<number>(0);
  const errorCountRef = useRef<number>(0);
  const reportTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track render performance
  useEffect(() => {
    renderStartTime.current = performance.now();
  });

  useEffect(() => {
    const renderTime = performance.now() - renderStartTime.current;
    
    setMetrics(prev => ({
      ...prev,
      renderTime,
      lastRender: new Date()
    }));

    // Log slow renders
    if (renderTime > 16) { // 60fps threshold
      console.warn(`Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
    }
  });

  // Track memory usage
  const updateMemoryUsage = useCallback(() => {
    if (trackMemory && 'memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsage = memory.usedJSHeapSize / (1024 * 1024); // MB
      
      setMetrics(prev => ({
        ...prev,
        memoryUsage
      }));
    }
  }, [trackMemory]);

  // Track network requests
  useEffect(() => {
    if (!trackNetwork) return;

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      networkRequestCount.current++;
      setMetrics(prev => ({
        ...prev,
        networkRequests: networkRequestCount.current
      }));
      return originalFetch(...args);
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [trackNetwork]);

  // Track errors
  useEffect(() => {
    if (!trackErrors) return;

    const handleError = () => {
      errorCountRef.current++;
      setMetrics(prev => ({
        ...prev,
        errorCount: errorCountRef.current
      }));
    };

    const handleUnhandledRejection = () => {
      errorCountRef.current++;
      setMetrics(prev => ({
        ...prev,
        errorCount: errorCountRef.current
      }));
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [trackErrors]);

  // Regular reporting
  useEffect(() => {
    const report = () => {
      updateMemoryUsage();
      
      // Report to analytics service (example)
      if (process.env.NODE_ENV === 'production') {
        // analytics.track('component_performance', {
        //   component: componentName,
        //   metrics: metrics
        // });
      }
      
      reportTimeoutRef.current = setTimeout(report, reportInterval);
    };

    reportTimeoutRef.current = setTimeout(report, reportInterval);

    return () => {
      if (reportTimeoutRef.current) {
        clearTimeout(reportTimeoutRef.current);
      }
    };
  }, [componentName, metrics, reportInterval, updateMemoryUsage]);

  return metrics;
};

// Hook for monitoring Core Web Vitals
export const useWebVitals = () => {
  const [vitals, setVitals] = useState({
    FCP: 0, // First Contentful Paint
    LCP: 0, // Largest Contentful Paint
    FID: 0, // First Input Delay
    CLS: 0  // Cumulative Layout Shift
  });

  useEffect(() => {
    // Use web-vitals library if available
    if (typeof window !== 'undefined') {
      import('web-vitals').then(({ getFCP, getLCP, getFID, getCLS }) => {
        getFCP((metric) => setVitals(prev => ({ ...prev, FCP: metric.value })));
        getLCP((metric) => setVitals(prev => ({ ...prev, LCP: metric.value })));
        getFID((metric) => setVitals(prev => ({ ...prev, FID: metric.value })));
        getCLS((metric) => setVitals(prev => ({ ...prev, CLS: metric.value })));
      }).catch(() => {
        // web-vitals not available, use performance API fallbacks
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (entry.entryType === 'paint' && entry.name === 'first-contentful-paint') {
              setVitals(prev => ({ ...prev, FCP: entry.startTime }));
            }
            if (entry.entryType === 'largest-contentful-paint') {
              setVitals(prev => ({ ...prev, LCP: entry.startTime }));
            }
          });
        });
        
        observer.observe({ entryTypes: ['paint', 'largest-contentful-paint'] });
      });
    }
  }, []);

  return vitals;
};

// Hook for lazy loading components
export const useLazyLoad = (threshold = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const [wasVisible, setWasVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          setWasVisible(true);
        } else {
          setIsVisible(false);
        }
      },
      { threshold }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [threshold]);

  return { ref, isVisible, wasVisible };
};

// Hook for debouncing values (performance optimization)
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook for throttling function calls
export const useThrottle = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T => {
  const lastRan = useRef<number>(Date.now());

  return useCallback(
    ((...args: any[]) => {
      if (Date.now() - lastRan.current >= delay) {
        func(...args);
        lastRan.current = Date.now();
      }
    }) as T,
    [func, delay]
  );
};