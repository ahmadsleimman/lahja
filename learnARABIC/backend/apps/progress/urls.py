"""
URLs for progress tracking features
"""

from django.urls import path
# from . import views  # TODO: Create views.py

urlpatterns = [
    # Learning Path Management
    # path('learning-path/', views.LearningPathView.as_view(), name='learning-path'),
    # path('learning-path/update/', views.UpdateLearningPathView.as_view(), name='update-learning-path'),
    
    # Skill Assessment
    # path('assessments/', views.SkillAssessmentListView.as_view(), name='skill-assessments'),
    # path('assessments/create/', views.CreateSkillAssessmentView.as_view(), name='create-assessment'),
    
    # Study Goals
    # path('goals/', views.StudyGoalsListView.as_view(), name='study-goals'),
    # path('goals/create/', views.CreateStudyGoalView.as_view(), name='create-goal'),
    # path('goals/<uuid:goal_id>/update/', views.UpdateStudyGoalView.as_view(), name='update-goal'),
    
    # Learning Streak
    # path('streak/', views.LearningStreakView.as_view(), name='learning-streak'),
    # path('streak/update/', views.UpdateStreakView.as_view(), name='update-streak'),
    
    # Certificate Progress
    # path('certificates/', views.CertificateProgressListView.as_view(), name='certificates'),
    # path('certificates/<uuid:cert_id>/', views.CertificateProgressDetailView.as_view(), name='certificate-detail'),
    
    # Placeholder endpoint to prevent import errors
    # TODO: Implement actual progress views
]