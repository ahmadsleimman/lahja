"""
URL patterns for AI Analytics API
"""

from django.urls import path
from .analytics_views import AnalyticsDashboardViewSet

app_name = 'analytics'

urlpatterns = [
    # Analytics Dashboard
    path('dashboard-overview/', AnalyticsDashboardViewSet.as_view({'get': 'overview'}), name='dashboard-overview'),
    path('trends/', AnalyticsDashboardViewSet.as_view({'get': 'performance_trends'}), name='trends'),
    path('generate-plan/', AnalyticsDashboardViewSet.as_view({'post': 'generate_learning_plan'}), name='generate-plan'),
    path('personalized-plan/', AnalyticsDashboardViewSet.as_view({'get': 'get_personalized_plan'}), name='personalized-plan'),
    path('daily-word/', AnalyticsDashboardViewSet.as_view({'get': 'get_daily_word'}), name='daily-word'),
    path('daily-word/<str:word_id>/mark-seen/', AnalyticsDashboardViewSet.as_view({'post': 'mark_daily_word_seen'}), name='mark-daily-word-seen'),
]