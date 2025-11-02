"""
Enhanced Database Optimization Utilities
Advanced database performance monitoring and optimization tools
"""

from django.db import models, connection
from django.core.cache import cache
from django.conf import settings
import time
import logging
from typing import Dict, List, Any, Optional
from django.db.models import QuerySet
from contextlib import contextmanager

logger = logging.getLogger('performance')

class QueryOptimizer:
    """
    Advanced query optimization utilities
    """
    
    @staticmethod
    def optimize_queryset(queryset: QuerySet, select_related: List[str] = None, 
                         prefetch_related: List[str] = None) -> QuerySet:
        """
        Optimize queryset with select_related and prefetch_related
        """
        if select_related:
            queryset = queryset.select_related(*select_related)
        
        if prefetch_related:
            queryset = queryset.prefetch_related(*prefetch_related)
        
        return queryset
    
    @staticmethod
    def get_query_analysis() -> Dict[str, Any]:
        """
        Analyze recent queries for optimization opportunities
        """
        if not settings.DEBUG:
            return {"message": "Query analysis only available in DEBUG mode"}
        
        queries = connection.queries
        if not queries:
            return {"message": "No queries to analyze"}
        
        analysis = {
            'total_queries': len(queries),
            'total_time': sum(float(q['time']) for q in queries),
            'slow_queries': [],
            'duplicate_queries': {},
            'n_plus_one_detection': [],
        }
        
        # Find slow queries (>100ms)
        for query in queries:
            if float(query['time']) > 0.1:
                analysis['slow_queries'].append({
                    'sql': query['sql'][:200] + '...' if len(query['sql']) > 200 else query['sql'],
                    'time': float(query['time'])
                })
        
        # Find duplicate queries
        sql_counts = {}
        for query in queries:
            sql = query['sql'].strip()
            sql_counts[sql] = sql_counts.get(sql, 0) + 1
        
        analysis['duplicate_queries'] = {
            sql[:100] + '...' if len(sql) > 100 else sql: count 
            for sql, count in sql_counts.items() if count > 1
        }
        
        return analysis

class CacheManager:
    """
    Enhanced caching utilities with TTL management
    """
    
    DEFAULT_TIMEOUT = 300  # 5 minutes
    CACHE_KEYS = {
        'user_profile': 'user_profile:{user_id}',
        'course_list': 'courses:list:{filters_hash}',
        'tutor_availability': 'tutor_availability:{tutor_id}:{date}',
        'system_stats': 'system:stats',
        'user_progress': 'progress:{user_id}:{course_id}',
    }
    
    @classmethod
    def get_or_set(cls, key: str, callable_func, timeout: int = None) -> Any:
        """
        Get from cache or set using callable function
        """
        value = cache.get(key)
        if value is None:
            value = callable_func()
            cache.set(key, value, timeout or cls.DEFAULT_TIMEOUT)
        return value
    
    @classmethod
    def invalidate_pattern(cls, pattern: str):
        """
        Invalidate cache keys matching pattern
        """
        # This is a simplified implementation
        # In production, use Redis with SCAN or similar
        if hasattr(cache, 'delete_pattern'):
            cache.delete_pattern(pattern)
        else:
            logger.warning(f"Cache pattern deletion not supported for pattern: {pattern}")
    
    @classmethod
    def get_cache_stats(cls) -> Dict[str, Any]:
        """
        Get cache performance statistics
        """
        # This would need Redis or Memcached specific implementation
        return {
            'cache_backend': cache.__class__.__name__,
            'supported_operations': ['get', 'set', 'delete'],
            'note': 'Detailed stats require Redis/Memcached backend'
        }

class DatabaseConnectionManager:
    """
    Database connection pool management and monitoring
    """
    
    @staticmethod
    def get_connection_info() -> Dict[str, Any]:
        """
        Get database connection information
        """
        db_info = {}
        
        for db_name in settings.DATABASES:
            db_config = settings.DATABASES[db_name]
            db_info[db_name] = {
                'engine': db_config.get('ENGINE', '').split('.')[-1],
                'name': db_config.get('NAME', ''),
                'host': db_config.get('HOST', 'localhost'),
                'port': db_config.get('PORT', ''),
                'options': db_config.get('OPTIONS', {}),
            }
        
        return db_info
    
    @staticmethod
    @contextmanager
    def connection_timer():
        """
        Context manager to time database operations
        """
        start_time = time.time()
        try:
            yield
        finally:
            end_time = time.time()
            duration = (end_time - start_time) * 1000  # Convert to milliseconds
            logger.info(f"Database operation completed in {duration:.2f}ms")

class ModelOptimizationMixin:
    """
    Mixin for model optimization utilities
    """
    
    @classmethod
    def get_optimized_queryset(cls, **filters):
        """
        Get optimized queryset with common optimizations applied
        """
        queryset = cls.objects.filter(**filters)
        
        # Apply model-specific optimizations
        if hasattr(cls, 'OPTIMIZATION_SELECT_RELATED'):
            queryset = queryset.select_related(*cls.OPTIMIZATION_SELECT_RELATED)
        
        if hasattr(cls, 'OPTIMIZATION_PREFETCH_RELATED'):
            queryset = queryset.prefetch_related(*cls.OPTIMIZATION_PREFETCH_RELATED)
        
        return queryset
    
    def cache_key(self, suffix: str = '') -> str:
        """
        Generate cache key for model instance
        """
        return f"{self._meta.label_lower}:{self.pk}:{suffix}" if suffix else f"{self._meta.label_lower}:{self.pk}"
    
    def invalidate_cache(self):
        """
        Invalidate all cache entries for this model instance
        """
        pattern = f"{self._meta.label_lower}:{self.pk}:*"
        CacheManager.invalidate_pattern(pattern)

class DatabaseHealthChecker:
    """
    Database health monitoring and diagnostics
    """
    
    @staticmethod
    def check_database_health() -> Dict[str, Any]:
        """
        Perform comprehensive database health check
        """
        health_report = {
            'timestamp': time.time(),
            'status': 'healthy',
            'checks': {},
        }
        
        try:
            # Connection check
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                health_report['checks']['connection'] = {
                    'status': 'pass',
                    'message': 'Database connection successful'
                }
        except Exception as e:
            health_report['checks']['connection'] = {
                'status': 'fail',
                'message': f'Database connection failed: {str(e)}'
            }
            health_report['status'] = 'unhealthy'
        
        try:
            # Query performance check
            start_time = time.time()
            with connection.cursor() as cursor:
                cursor.execute("SELECT COUNT(*) FROM django_session")
                result = cursor.fetchone()
            query_time = (time.time() - start_time) * 1000
            
            health_report['checks']['performance'] = {
                'status': 'pass' if query_time < 100 else 'warn',
                'query_time_ms': query_time,
                'message': f'Query executed in {query_time:.2f}ms'
            }
        except Exception as e:
            health_report['checks']['performance'] = {
                'status': 'fail',
                'message': f'Performance check failed: {str(e)}'
            }
            health_report['status'] = 'unhealthy'
        
        # Check connection pool (if using one)
        try:
            from django.db import connections
            for alias, conn in connections.all():
                if hasattr(conn, 'queries_logged'):
                    health_report['checks'][f'pool_{alias}'] = {
                        'status': 'pass',
                        'queries_logged': len(conn.queries_logged) if hasattr(conn, 'queries_logged') else 0
                    }
        except Exception as e:
            logger.warning(f"Could not check connection pool: {e}")
        
        return health_report
    
    @staticmethod
    def get_database_metrics() -> Dict[str, Any]:
        """
        Get database performance metrics
        """
        metrics = {
            'connections': {},
            'query_stats': QueryOptimizer.get_query_analysis(),
            'cache_stats': CacheManager.get_cache_stats(),
        }
        
        # Add connection information
        metrics['connections'] = DatabaseConnectionManager.get_connection_info()
        
        return metrics

# Decorators for database optimization

def cache_result(timeout: int = CacheManager.DEFAULT_TIMEOUT, key_prefix: str = ''):
    """
    Decorator to cache function results
    """
    def decorator(func):
        def wrapper(*args, **kwargs):
            # Generate cache key from function name and arguments
            import hashlib
            key_data = f"{key_prefix}:{func.__name__}:{str(args)}:{str(sorted(kwargs.items()))}"
            cache_key = hashlib.md5(key_data.encode()).hexdigest()
            
            result = cache.get(cache_key)
            if result is None:
                result = func(*args, **kwargs)
                cache.set(cache_key, result, timeout)
            
            return result
        return wrapper
    return decorator

def monitor_query_performance(threshold_ms: float = 100.0):
    """
    Decorator to monitor query performance
    """
    def decorator(func):
        def wrapper(*args, **kwargs):
            if not settings.DEBUG:
                return func(*args, **kwargs)
            
            queries_before = len(connection.queries)
            start_time = time.time()
            
            result = func(*args, **kwargs)
            
            end_time = time.time()
            queries_after = len(connection.queries)
            duration_ms = (end_time - start_time) * 1000
            query_count = queries_after - queries_before
            
            if duration_ms > threshold_ms:
                logger.warning(f"Slow function {func.__name__}: {duration_ms:.2f}ms, {query_count} queries")
            else:
                logger.info(f"Function {func.__name__}: {duration_ms:.2f}ms, {query_count} queries")
            
            return result
        return wrapper
    return decorator