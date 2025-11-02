import { useState, useEffect, useCallback, useRef } from 'react';
import { useNotification } from '../components/ui/NotificationProvider';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  lastFetch: Date | null;
}

interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  cacheDuration?: number; // in milliseconds
  retryAttempts?: number;
  retryDelay?: number;
  showNotifications?: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error?: {
    type: string;
    message: string;
    details: any;
  };
}

const cache = new Map<string, { data: any; timestamp: number; expiresAt: number }>();

export const useApi = <T = any>(
  apiFunction: (...args: any[]) => Promise<ApiResponse<T>>,
  options: UseApiOptions = {}
) => {
  const {
    immediate = false,
    onSuccess,
    onError,
    cacheDuration = 5 * 60 * 1000, // 5 minutes default
    retryAttempts = 3,
    retryDelay = 1000,
    showNotifications = true
  } = options;

  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
    lastFetch: null
  });

  const { addNotification } = useNotification();
  const abortControllerRef = useRef<AbortController | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const generateCacheKey = useCallback((args: any[]) => {
    return `api_${apiFunction.name}_${JSON.stringify(args)}`;
  }, [apiFunction]);

  const getFromCache = useCallback((cacheKey: string) => {
    const cached = cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    if (cached) {
      cache.delete(cacheKey);
    }
    return null;
  }, []);

  const setToCache = useCallback((cacheKey: string, data: any) => {
    cache.set(cacheKey, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + cacheDuration
    });
  }, [cacheDuration]);

  const execute = useCallback(async (...args: any[]) => {
    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Check cache first
    const cacheKey = generateCacheKey(args);
    const cachedData = getFromCache(cacheKey);
    
    if (cachedData) {
      setState(prev => ({
        ...prev,
        data: cachedData,
        loading: false,
        error: null,
        lastFetch: new Date()
      }));
      onSuccess?.(cachedData);
      return cachedData;
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();
    
    setState(prev => ({ ...prev, loading: true, error: null }));

    let attempt = 0;
    const makeRequest = async (): Promise<T> => {
      try {
        const response = await apiFunction(...args);
        
        if (response.success) {
          const data = response.data;
          
          // Cache the successful response
          setToCache(cacheKey, data);
          
          setState(prev => ({
            ...prev,
            data,
            loading: false,
            error: null,
            lastFetch: new Date()
          }));
          
          onSuccess?.(data);
          
          if (showNotifications && response.message) {
            addNotification({
              type: 'success',
              title: response.message,
              duration: 3000
            });
          }
          
          return data;
        } else {
          throw new Error(response.error?.message || 'Request failed');
        }
      } catch (error: any) {
        attempt++;
        
        if (error.name === 'AbortError') {
          throw error;
        }
        
        if (attempt < retryAttempts) {
          await new Promise(resolve => {
            retryTimeoutRef.current = setTimeout(resolve, retryDelay * attempt);
          });
          return makeRequest();
        }
        
        const errorMessage = error.response?.data?.error?.message || error.message || 'An error occurred';
        
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
        
        onError?.(errorMessage);
        
        if (showNotifications) {
          addNotification({
            type: 'error',
            title: 'Request Failed',
            message: errorMessage,
            duration: 5000
          });
        }
        
        throw error;
      }
    };

    try {
      return await makeRequest();
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        throw error;
      }
    }
  }, [
    apiFunction,
    generateCacheKey,
    getFromCache,
    setToCache,
    retryAttempts,
    retryDelay,
    onSuccess,
    onError,
    showNotifications,
    addNotification
  ]);

  const refresh = useCallback(() => {
    const cacheKey = generateCacheKey([]);
    cache.delete(cacheKey);
    return execute();
  }, [execute, generateCacheKey]);

  const clearCache = useCallback(() => {
    cache.clear();
  }, []);

  // Execute immediately if requested
  useEffect(() => {
    if (immediate) {
      execute();
    }

    // Cleanup function
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    refresh,
    clearCache,
    isStale: state.lastFetch ? Date.now() - state.lastFetch.getTime() > cacheDuration : false
  };
};

// Hook for paginated API calls
export const usePaginatedApi = <T = any>(
  apiFunction: (page: number, ...args: any[]) => Promise<ApiResponse<{ results: T[]; count: number; next: string | null; previous: string | null }>>,
  options: UseApiOptions & { pageSize?: number } = {}
) => {
  const { pageSize = 20, ...apiOptions } = options;
  const [currentPage, setCurrentPage] = useState(1);
  const [allData, setAllData] = useState<T[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const {
    data,
    loading,
    error,
    execute: baseExecute
  } = useApi(apiFunction, {
    ...apiOptions,
    onSuccess: (data) => {
      if (currentPage === 1) {
        setAllData(data.results);
      } else {
        setAllData(prev => [...prev, ...data.results]);
      }
      setTotalCount(data.count);
      setHasNext(!!data.next);
      setHasPrevious(!!data.previous);
      apiOptions.onSuccess?.(data);
    }
  });

  const loadPage = useCallback((page: number) => {
    setCurrentPage(page);
    return baseExecute(page);
  }, [baseExecute]);

  const loadMore = useCallback(() => {
    if (hasNext && !loading) {
      return loadPage(currentPage + 1);
    }
  }, [hasNext, loading, currentPage, loadPage]);

  const reset = useCallback(() => {
    setCurrentPage(1);
    setAllData([]);
    setTotalCount(0);
    setHasNext(false);
    setHasPrevious(false);
  }, []);

  return {
    data: allData,
    currentPage,
    totalCount,
    hasNext,
    hasPrevious,
    loading,
    error,
    loadPage,
    loadMore,
    reset,
    totalPages: Math.ceil(totalCount / pageSize)
  };
};