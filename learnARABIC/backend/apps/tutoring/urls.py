from django.urls import path
from .views import (
    DialectListView, BundleListView,
    LPListView, MyLPProfileView,
    MyAvailabilityListCreateView, MyAvailabilityDetailView,
    MyAvailabilityBulkCreateView, LPAvailabilityView,
    StudentBundleListCreateView, StudentBundleDetailView,
    UserDialectListCreateView, UserDialectDetailView, EnrollDialectView,
    MySessionListCreateView, MySessionDetailView,
    LPSessionListView, LPSessionDetailView,
    MyStudentListView,
    MyTransactionListCreateView,
    SessionReviewCreateView, LPReviewListView,
)

urlpatterns = [
    # Public
    path('dialects/', DialectListView.as_view(), name='dialect-list'),
    path('bundles/', BundleListView.as_view(), name='bundle-list'),
    path('lps/', LPListView.as_view(), name='lp-list'),
    path('lps/<int:lp_id>/availability/', LPAvailabilityView.as_view(), name='lp-availability'),
    path('lps/<int:lp_id>/reviews/', LPReviewListView.as_view(), name='lp-reviews'),

    # LP — profile & availability
    path('my-lp-profile/', MyLPProfileView.as_view(), name='my-lp-profile'),
    path('my-availability/', MyAvailabilityListCreateView.as_view(), name='my-availability'),
    path('my-availability/bulk/', MyAvailabilityBulkCreateView.as_view(), name='my-availability-bulk'),
    path('my-availability/<int:pk>/', MyAvailabilityDetailView.as_view(), name='my-availability-detail'),

    # Student — bundles & dialects
    path('my-bundles/', StudentBundleListCreateView.as_view(), name='my-bundles'),
    path('my-bundles/<int:pk>/', StudentBundleDetailView.as_view(), name='my-bundle-detail'),
    path('my-dialects/', UserDialectListCreateView.as_view(), name='my-dialects'),
    path('my-dialects/<int:pk>/', UserDialectDetailView.as_view(), name='my-dialect-detail'),
    path('enroll-dialect/', EnrollDialectView.as_view(), name='enroll-dialect'),

    # Sessions
    path('my-sessions/', MySessionListCreateView.as_view(), name='my-sessions'),
    path('my-sessions/<int:pk>/', MySessionDetailView.as_view(), name='my-session-detail'),
    path('lp-sessions/', LPSessionListView.as_view(), name='lp-sessions'),
    path('lp-sessions/<int:pk>/', LPSessionDetailView.as_view(), name='lp-session-detail'),
    path('my-students/', MyStudentListView.as_view(), name='my-students'),

    # Transactions
    path('my-transactions/', MyTransactionListCreateView.as_view(), name='my-transactions'),

    # Reviews
    path('reviews/', SessionReviewCreateView.as_view(), name='session-review-create'),
]
