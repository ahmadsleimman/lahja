/**
 * Enhanced Performance Dashboard Component
 * Demonstrates comprehensive use of our design system and performance monitoring
 */

import React, { useState, useEffect } from 'react';
import { Card, Button, Loading, useNotification } from '../components/ui';
import { usePerformance, useWebVitals, useLazyLoad } from '../hooks/usePerformance';
import { useApi } from '../hooks/useApi';

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  networkRequests: number;
  errorCount: number;
  webVitals: {
    fcp: number;
    lcp: number;
    fid: number;
    cls: number;
  };
}

interface SystemStats {
  activeUsers: number;
  systemLoad: number;
  responseTime: number;
  uptime: number;
  status: 'healthy' | 'warning' | 'critical';
}

const PerformanceDashboard: React.FC = () => {
  const { addNotification } = useNotification();
  const [isVisible, setIsVisible] = useState(false);
  
  // Performance monitoring
  const performanceMetrics = usePerformance('PerformanceDashboard');
  const webVitals = useWebVitals();
  
  // Lazy loading for performance
  const { ref, isVisible } = useLazyLoad();
  
  // Mock API data for demonstration
  const [systemStats] = useState<SystemStats>({
    activeUsers: 1247,
    systemLoad: 68,
    responseTime: 45,
    uptime: 720, // 30 days in hours
    status: 'healthy'
  });
  const isLoading = false;
  const error = null;

  useEffect(() => {
    setIsVisible(true);
    
    // Performance notification
    if (performanceMetrics.renderTime > 100) {
      addNotification({
        type: 'warning',
        title: 'Performance Alert',
        message: `Slow render detected: ${performanceMetrics.renderTime.toFixed(2)}ms`
      });
    }
  }, [performanceMetrics.renderTime, addNotification]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (error) {
    return (
      <Card variant="elevated" padding="lg" className="text-center">
        <div className="text-red-600 mb-4">
          <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h3 className="text-lg font-semibold">System Error</h3>
        </div>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()} variant="primary" size="sm">
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <div 
      ref={ref} 
      className={`space-y-6 transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {/* System Overview */}
      <Card variant="elevated" padding="lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">System Performance</h2>
          {systemStats && (
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(systemStats.status)}`}>
              {systemStats.status.toUpperCase()}
            </div>
          )}
        </div>

        {isLoading ? (
          <Loading.Skeleton className="h-32" />
        ) : isVisible && systemStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{systemStats.activeUsers}</div>
              <div className="text-sm text-blue-800">Active Users</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{systemStats.responseTime}ms</div>
              <div className="text-sm text-green-800">Response Time</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{systemStats.systemLoad}%</div>
              <div className="text-sm text-purple-800">System Load</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{Math.floor(systemStats.uptime / 24)}d</div>
              <div className="text-sm text-orange-800">Uptime</div>
            </div>
          </div>
        )}
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="gradient" padding="lg">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Render Performance</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Render Time</span>
              <span className="font-mono text-lg">{performanceMetrics.renderTime.toFixed(2)}ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Memory Usage</span>
              <span className="font-mono text-lg">{(performanceMetrics.memoryUsage / 1024 / 1024).toFixed(1)}MB</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Network Requests</span>
              <span className="font-mono text-lg">{performanceMetrics.networkRequests}</span>
            </div>
          </div>
        </Card>

        <Card variant="gradient" padding="lg">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Core Web Vitals</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">First Contentful Paint</span>
              <span className="font-mono text-lg">{webVitals.FCP?.toFixed(0)}ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Largest Contentful Paint</span>
              <span className="font-mono text-lg">{webVitals.LCP?.toFixed(0)}ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">First Input Delay</span>
              <span className="font-mono text-lg">{webVitals.FID?.toFixed(0)}ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Cumulative Layout Shift</span>
              <span className="font-mono text-lg">{webVitals.CLS?.toFixed(3)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Panel */}
      <Card variant="elevated" padding="lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Performance Actions</h3>
            <p className="text-gray-600">Monitor and optimize application performance</p>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => {
                addNotification({
                  type: 'info',
                  title: 'Performance Report',
                  message: 'Generating detailed performance analysis...'
                });
              }}
            >
              Generate Report
            </Button>
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => {
                addNotification({
                  type: 'success',
                  title: 'Data Refreshed',
                  message: 'Performance metrics updated successfully'
                });
              }}
            >
              Refresh Data
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PerformanceDashboard;
