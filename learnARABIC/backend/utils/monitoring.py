"""
Enhanced API Monitoring and Analytics System
Real-time monitoring, performance tracking, and analytics for API endpoints
"""

import time
import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from django.core.cache import cache
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from utils.api_responses import APIResponse
from utils.database_optimization import cache_result

logger = logging.getLogger('api_monitoring')

class APIMetricsCollector:
    """
    Collect and analyze API metrics
    """
    
    CACHE_PREFIX = 'api_metrics'
    METRICS_RETENTION = 86400  # 24 hours
    
    @classmethod
    def record_request(cls, endpoint: str, method: str, status_code: int, 
                      response_time_ms: float, user_id: Optional[int] = None):
        """
        Record API request metrics
        """
        timestamp = int(time.time())
        hour_bucket = timestamp // 3600  # Group by hour
        
        metrics = {
            'endpoint': endpoint,
            'method': method,
            'status_code': status_code,
            'response_time_ms': response_time_ms,
            'user_id': user_id,
            'timestamp': timestamp
        }
        
        # Store in different cache buckets for different aggregation levels
        cls._store_hourly_metrics(hour_bucket, endpoint, metrics)
        cls._store_endpoint_metrics(endpoint, metrics)
        cls._store_user_metrics(user_id, metrics) if user_id else None
        
        # Update real-time counters
        cls._update_realtime_counters(endpoint, method, status_code)
    
    @classmethod
    def _store_hourly_metrics(cls, hour_bucket: int, endpoint: str, metrics: Dict):
        """Store metrics aggregated by hour"""
        cache_key = f"{cls.CACHE_PREFIX}:hourly:{hour_bucket}:{endpoint}"
        hourly_data = cache.get(cache_key, {
            'total_requests': 0,
            'total_response_time': 0,
            'status_codes': {},
            'avg_response_time': 0
        })
        
        hourly_data['total_requests'] += 1
        hourly_data['total_response_time'] += metrics['response_time_ms']
        hourly_data['avg_response_time'] = hourly_data['total_response_time'] / hourly_data['total_requests']
        
        status_code = str(metrics['status_code'])
        hourly_data['status_codes'][status_code] = hourly_data['status_codes'].get(status_code, 0) + 1
        
        cache.set(cache_key, hourly_data, cls.METRICS_RETENTION)
    
    @classmethod
    def _store_endpoint_metrics(cls, endpoint: str, metrics: Dict):
        """Store metrics for specific endpoint"""
        cache_key = f"{cls.CACHE_PREFIX}:endpoint:{endpoint}"
        endpoint_data = cache.get(cache_key, {
            'requests_24h': 0,
            'avg_response_time': 0,
            'error_rate': 0,
            'last_request': None,
            'response_times': []
        })
        
        endpoint_data['requests_24h'] += 1
        endpoint_data['last_request'] = metrics['timestamp']
        
        # Keep rolling average of response times (last 100 requests)
        endpoint_data['response_times'].append(metrics['response_time_ms'])
        if len(endpoint_data['response_times']) > 100:
            endpoint_data['response_times'].pop(0)
        
        endpoint_data['avg_response_time'] = sum(endpoint_data['response_times']) / len(endpoint_data['response_times'])
        
        cache.set(cache_key, endpoint_data, cls.METRICS_RETENTION)
    
    @classmethod
    def _store_user_metrics(cls, user_id: int, metrics: Dict):
        """Store metrics for specific user"""
        cache_key = f"{cls.CACHE_PREFIX}:user:{user_id}"
        user_data = cache.get(cache_key, {
            'requests_today': 0,
            'endpoints_used': set(),
            'last_activity': None
        })
        
        user_data['requests_today'] += 1
        user_data['endpoints_used'].add(metrics['endpoint'])
        user_data['last_activity'] = metrics['timestamp']
        
        cache.set(cache_key, user_data, cls.METRICS_RETENTION)
    
    @classmethod
    def _update_realtime_counters(cls, endpoint: str, method: str, status_code: int):
        """Update real-time counters for dashboard"""
        # Global counters
        global_key = f"{cls.CACHE_PREFIX}:realtime:global"
        global_data = cache.get(global_key, {
            'total_requests': 0,
            'requests_per_minute': 0,
            'active_endpoints': set(),
            'last_update': time.time()
        })
        
        global_data['total_requests'] += 1
        global_data['active_endpoints'].add(endpoint)
        global_data['last_update'] = time.time()
        
        cache.set(global_key, global_data, 300)  # 5 minute TTL
        
        # Error tracking
        if status_code >= 400:
            error_key = f"{cls.CACHE_PREFIX}:errors:recent"
            errors = cache.get(error_key, [])
            errors.append({
                'endpoint': endpoint,
                'method': method,
                'status_code': status_code,
                'timestamp': time.time()
            })
            # Keep only last 50 errors
            if len(errors) > 50:
                errors = errors[-50:]
            cache.set(error_key, errors, 3600)  # 1 hour TTL
    
    @classmethod
    def get_dashboard_data(cls) -> Dict[str, Any]:
        """Get real-time dashboard data"""
        global_data = cache.get(f"{cls.CACHE_PREFIX}:realtime:global", {})
        recent_errors = cache.get(f"{cls.CACHE_PREFIX}:errors:recent", [])
        
        # Calculate requests per minute
        minute_key = f"{cls.CACHE_PREFIX}:minute:{int(time.time() // 60)}"
        current_minute_requests = cache.get(minute_key, 0)
        
        return {
            'total_requests': global_data.get('total_requests', 0),
            'requests_per_minute': current_minute_requests,
            'active_endpoints': len(global_data.get('active_endpoints', [])),
            'recent_errors_count': len([e for e in recent_errors if time.time() - e['timestamp'] < 300]),
            'system_health': cls._calculate_system_health(),
            'last_update': global_data.get('last_update', 0)
        }
    
    @classmethod
    def _calculate_system_health(cls) -> str:
        """Calculate overall system health score"""
        recent_errors = cache.get(f"{cls.CACHE_PREFIX}:errors:recent", [])
        recent_error_count = len([e for e in recent_errors if time.time() - e['timestamp'] < 300])
        
        if recent_error_count == 0:
            return 'healthy'
        elif recent_error_count < 5:
            return 'warning'
        else:
            return 'critical'
    
    @classmethod
    def get_endpoint_analytics(cls, endpoint: str, hours: int = 24) -> Dict[str, Any]:
        """Get detailed analytics for specific endpoint"""
        current_hour = int(time.time() // 3600)
        analytics = {
            'endpoint': endpoint,
            'timeframe_hours': hours,
            'hourly_data': [],
            'total_requests': 0,
            'avg_response_time': 0,
            'error_rate': 0,
            'status_distribution': {}
        }
        
        for i in range(hours):
            hour_bucket = current_hour - i
            cache_key = f"{cls.CACHE_PREFIX}:hourly:{hour_bucket}:{endpoint}"
            hourly_data = cache.get(cache_key, {})
            
            if hourly_data:
                analytics['hourly_data'].append({
                    'hour': hour_bucket,
                    'requests': hourly_data.get('total_requests', 0),
                    'avg_response_time': hourly_data.get('avg_response_time', 0),
                    'status_codes': hourly_data.get('status_codes', {})
                })
                analytics['total_requests'] += hourly_data.get('total_requests', 0)
        
        # Calculate aggregated metrics
        if analytics['hourly_data']:
            total_response_time = sum(h['avg_response_time'] * h['requests'] for h in analytics['hourly_data'])
            analytics['avg_response_time'] = total_response_time / analytics['total_requests'] if analytics['total_requests'] > 0 else 0
            
            # Calculate error rate
            total_errors = sum(
                sum(int(code) for code in h['status_codes'].keys() if int(code) >= 400) 
                for h in analytics['hourly_data']
            )
            analytics['error_rate'] = (total_errors / analytics['total_requests']) * 100 if analytics['total_requests'] > 0 else 0
        
        return analytics

class PerformanceMonitor:
    """
    Monitor API performance and detect anomalies
    """
    
    @classmethod
    def check_performance_thresholds(cls, endpoint: str, response_time_ms: float) -> Dict[str, Any]:
        """Check if performance thresholds are exceeded"""
        thresholds = cls._get_performance_thresholds(endpoint)
        
        alerts = []
        if response_time_ms > thresholds['critical_response_time']:
            alerts.append({
                'level': 'critical',
                'message': f'Critical response time: {response_time_ms:.2f}ms (threshold: {thresholds["critical_response_time"]}ms)',
                'metric': 'response_time',
                'value': response_time_ms,
                'threshold': thresholds['critical_response_time']
            })
        elif response_time_ms > thresholds['warning_response_time']:
            alerts.append({
                'level': 'warning',
                'message': f'Slow response time: {response_time_ms:.2f}ms (threshold: {thresholds["warning_response_time"]}ms)',
                'metric': 'response_time',
                'value': response_time_ms,
                'threshold': thresholds['warning_response_time']
            })
        
        return {
            'alerts': alerts,
            'thresholds_exceeded': len(alerts) > 0
        }
    
    @classmethod
    def _get_performance_thresholds(cls, endpoint: str) -> Dict[str, float]:
        """Get performance thresholds for endpoint"""
        # Default thresholds - could be configured per endpoint
        default_thresholds = {
            'warning_response_time': 500.0,  # 500ms
            'critical_response_time': 2000.0,  # 2 seconds
        }
        
        # Endpoint-specific thresholds
        endpoint_thresholds = {
            '/api/chat/': {'warning_response_time': 1000.0, 'critical_response_time': 3000.0},
            '/api/auth/login/': {'warning_response_time': 200.0, 'critical_response_time': 1000.0},
        }
        
        return endpoint_thresholds.get(endpoint, default_thresholds)

# API Views for monitoring dashboard

@method_decorator(csrf_exempt, name='dispatch')
class APIMonitoringDashboard(View):
    """
    API endpoint for monitoring dashboard data
    """
    
    def get(self, request):
        """Get real-time monitoring data"""
        dashboard_data = APIMetricsCollector.get_dashboard_data()
        return APIResponse.success(data=dashboard_data)

@method_decorator(csrf_exempt, name='dispatch')
class EndpointAnalytics(View):
    """
    API endpoint for detailed endpoint analytics
    """
    
    def get(self, request, endpoint_name):
        """Get analytics for specific endpoint"""
        hours = int(request.GET.get('hours', 24))
        endpoint = f"/api/{endpoint_name}/"
        
        analytics = APIMetricsCollector.get_endpoint_analytics(endpoint, hours)
        return APIResponse.success(data=analytics)

@require_http_methods(["GET"])
def system_health(request):
    """
    System health check endpoint
    """
    from utils.database_optimization import DatabaseHealthChecker
    
    health_data = {
        'api_health': APIMetricsCollector._calculate_system_health(),
        'database_health': DatabaseHealthChecker.check_database_health(),
        'timestamp': time.time(),
        'status': 'healthy'
    }
    
    # Determine overall status
    if (health_data['api_health'] == 'critical' or 
        health_data['database_health']['status'] == 'unhealthy'):
        health_data['status'] = 'unhealthy'
    elif (health_data['api_health'] == 'warning' or 
          health_data['database_health']['status'] == 'warning'):
        health_data['status'] = 'warning'
    
    return JsonResponse(health_data)

@cache_result(timeout=300, key_prefix='performance_report')
def generate_performance_report() -> Dict[str, Any]:
    """
    Generate comprehensive performance report
    """
    from utils.database_optimization import DatabaseHealthChecker, QueryOptimizer
    
    report = {
        'generated_at': datetime.now().isoformat(),
        'api_metrics': APIMetricsCollector.get_dashboard_data(),
        'database_health': DatabaseHealthChecker.check_database_health(),
        'database_metrics': DatabaseHealthChecker.get_database_metrics(),
        'query_analysis': QueryOptimizer.get_query_analysis(),
        'recommendations': []
    }
    
    # Generate recommendations based on metrics
    recommendations = []
    
    # API recommendations
    if report['api_metrics']['requests_per_minute'] > 100:
        recommendations.append({
            'type': 'api',
            'priority': 'high',
            'message': 'High API traffic detected. Consider implementing caching or rate limiting.',
            'metric': 'requests_per_minute',
            'value': report['api_metrics']['requests_per_minute']
        })
    
    # Database recommendations
    db_analysis = report['query_analysis']
    if len(db_analysis.get('slow_queries', [])) > 0:
        recommendations.append({
            'type': 'database',
            'priority': 'high',
            'message': f'Found {len(db_analysis["slow_queries"])} slow queries. Review query optimization.',
            'details': db_analysis['slow_queries'][:3]  # Top 3 slow queries
        })
    
    if len(db_analysis.get('duplicate_queries', {})) > 0:
        recommendations.append({
            'type': 'database',
            'priority': 'medium',
            'message': f'Found {len(db_analysis["duplicate_queries"])} duplicate queries. Consider caching.',
            'details': list(db_analysis['duplicate_queries'].keys())[:3]
        })
    
    report['recommendations'] = recommendations
    return report