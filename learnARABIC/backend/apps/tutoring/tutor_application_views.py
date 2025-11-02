from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from django.core.files.storage import default_storage
from django.conf import settings
from django.utils import timezone
from django.template.loader import render_to_string
from django.core.mail import EmailMultiAlternatives
from django.core.paginator import Paginator
from datetime import datetime
import json
import os

from .models import TutorApplication, TutorApplicationDocument
from .tutor_serializers import TutorApplicationSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_tutor_application(request):
    """
    Handle tutor application submission with file uploads
    """
    try:
        # Extract form data
        data = request.data.copy()
        
        # Parse JSON fields
        if 'teachingLanguages' in data:
            data['teachingLanguages'] = json.loads(data['teachingLanguages'])
        if 'specialties' in data:
            data['specialties'] = json.loads(data['specialties'])
        if 'certifications' in data:
            data['certifications'] = json.loads(data['certifications'])
            
        # Create the application
        application_data = {
            'user': request.user,
            'first_name': data.get('firstName'),
            'last_name': data.get('lastName'),
            'email': data.get('email'),
            'phone': data.get('phone'),
            'country': data.get('country'),
            'city': data.get('city'),
            'date_of_birth': data.get('dateOfBirth') if data.get('dateOfBirth') else None,
            'native_language': data.get('nativeLanguage'),
            'teaching_languages': data.get('teachingLanguages', []),
            'education_level': data.get('educationLevel'),
            'teaching_experience': data.get('teachingExperience'),
            'certifications': data.get('certifications', []),
            'specialties': data.get('specialties', []),
            'available_hours': data.get('availableHours'),
            'hourly_rate': data.get('hourlyRate'),
            'preferred_interview_time': data.get('preferredInterviewTime') if data.get('preferredInterviewTime') else None,
            'interview_notes': data.get('interviewNotes', ''),
            'status': 'pending',
            'submitted_at': timezone.now()
        }
        
        application = TutorApplication.objects.create(**application_data)
        
        # Handle file uploads
        uploaded_files = []
        
        # Resume (required)
        if 'resume' in request.FILES:
            resume_file = request.FILES['resume']
            file_path = f'tutor_applications/{application.id}/resume_{resume_file.name}'
            saved_path = default_storage.save(file_path, resume_file)
            
            TutorApplicationDocument.objects.create(
                application=application,
                document_type='resume',
                file_path=saved_path,
                original_filename=resume_file.name
            )
            uploaded_files.append(f'Resume: {resume_file.name}')
        
        # Certificates (optional, multiple)
        certificate_files = []
        for key in request.FILES:
            if key.startswith('certificates['):
                certificate_files.append(request.FILES[key])
                
        for i, cert_file in enumerate(certificate_files):
            file_path = f'tutor_applications/{application.id}/certificate_{i}_{cert_file.name}'
            saved_path = default_storage.save(file_path, cert_file)
            
            TutorApplicationDocument.objects.create(
                application=application,
                document_type='certificate',
                file_path=saved_path,
                original_filename=cert_file.name
            )
            uploaded_files.append(f'Certificate: {cert_file.name}')
        
        # Video introduction (optional)
        if 'videoIntroduction' in request.FILES:
            video_file = request.FILES['videoIntroduction']
            file_path = f'tutor_applications/{application.id}/video_{video_file.name}'
            saved_path = default_storage.save(file_path, video_file)
            
            TutorApplicationDocument.objects.create(
                application=application,
                document_type='video',
                file_path=saved_path,
                original_filename=video_file.name
            )
            uploaded_files.append(f'Video: {video_file.name}')
        
        # Send confirmation email to applicant
        send_application_confirmation_email(application)
        
        # Send notification email to admin
        send_admin_notification_email(application)
        
        # Return success response
        serializer = TutorApplicationSerializer(application)
        return Response({
            'success': True,
            'application': serializer.data,
            'message': 'Application submitted successfully! We will contact you within 24 hours.',
            'uploaded_files': uploaded_files
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e),
            'message': 'Failed to submit application. Please try again.'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_application_status(request):
    """
    Get the current user's tutor application status
    """
    try:
        application = TutorApplication.objects.get(user=request.user)
        serializer = TutorApplicationSerializer(application)
        return Response({
            'has_application': True,
            'application': serializer.data
        })
    except TutorApplication.DoesNotExist:
        return Response({
            'has_application': False,
            'message': 'No application found'
        })


def send_application_confirmation_email(application):
    """
    Send confirmation email to the tutor applicant
    """
    try:
        subject = 'Tutor Application Received - LearnArabic.AI'
        
        # Create email content
        context = {
            'applicant_name': f"{application.first_name} {application.last_name}",
            'application_id': application.id,
            'submitted_at': application.submitted_at,
            'interview_time': application.preferred_interview_time,
            'specialties': ', '.join(application.specialties),
            'teaching_languages': ', '.join(application.teaching_languages)
        }
        
        # HTML email template
        html_content = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #059669, #d97706); padding: 20px; text-align: center;">
                <h1 style="color: white; margin: 0;">LearnArabic.AI</h1>
                <p style="color: white; margin: 5px 0;">Tutor Application Received</p>
            </div>
            
            <div style="padding: 20px; background: #f9f9f9;">
                <h2 style="color: #374151;">Dear {context['applicant_name']},</h2>
                
                <p>Thank you for your interest in becoming an Arabic tutor with LearnArabic.AI!</p>
                
                <p>We have successfully received your application (ID: #{context['application_id']}) submitted on {context['submitted_at'].strftime('%B %d, %Y at %I:%M %p')}.</p>
                
                <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="color: #059669; margin-top: 0;">Application Summary:</h3>
                    <ul style="line-height: 1.6;">
                        <li><strong>Teaching Languages:</strong> {context['teaching_languages']}</li>
                        <li><strong>Specialties:</strong> {context['specialties']}</li>
                        <li><strong>Preferred Interview Time:</strong> {context['interview_time'].strftime('%B %d, %Y at %I:%M %p') if context['interview_time'] else 'To be scheduled'}</li>
                    </ul>
                </div>
                
                <h3 style="color: #374151;">What's Next?</h3>
                <ol style="line-height: 1.8;">
                    <li><strong>Review Process:</strong> Our team will review your application within 24 hours</li>
                    <li><strong>Interview Scheduling:</strong> If selected, we'll contact you to confirm your interview time</li>
                    <li><strong>Technical Setup:</strong> We'll help you get familiar with our teaching platform</li>
                    <li><strong>Welcome & Training:</strong> Complete orientation to start teaching</li>
                </ol>
                
                <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0;">
                    <p style="margin: 0; color: #065f46;">
                        <strong>💡 Tip:</strong> Check your email regularly for updates, and feel free to reach out if you have any questions at tutors@learnarabic.ai
                    </p>
                </div>
                
                <p>We're excited about the possibility of having you join our team of expert Arabic educators!</p>
                
                <p>Best regards,<br>
                The LearnArabic.AI Team</p>
            </div>
            
            <div style="background: #374151; padding: 15px; text-align: center; color: white; font-size: 12px;">
                <p>© 2024 LearnArabic.AI. All rights reserved.</p>
                <p>If you have questions, contact us at tutors@learnarabic.ai</p>
            </div>
        </div>
        """
        
        # Plain text version
        text_content = f"""
        Dear {context['applicant_name']},

        Thank you for your interest in becoming an Arabic tutor with LearnArabic.AI!

        We have successfully received your application (ID: #{context['application_id']}) 
        submitted on {context['submitted_at'].strftime('%B %d, %Y at %I:%M %p')}.

        Application Summary:
        - Teaching Languages: {context['teaching_languages']}
        - Specialties: {context['specialties']}
        - Preferred Interview Time: {context['interview_time'].strftime('%B %d, %Y at %I:%M %p') if context['interview_time'] else 'To be scheduled'}

        What's Next?
        1. Review Process: Our team will review your application within 24 hours
        2. Interview Scheduling: If selected, we'll contact you to confirm your interview time
        3. Technical Setup: We'll help you get familiar with our teaching platform
        4. Welcome & Training: Complete orientation to start teaching

        We're excited about the possibility of having you join our team!

        Best regards,
        The LearnArabic.AI Team

        Questions? Contact us at tutors@learnarabic.ai
        """
        
        # Send email
        email = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[application.email]
        )
        email.attach_alternative(html_content, "text/html")
        email.send()
        
    except Exception as e:
        print(f"Failed to send confirmation email: {str(e)}")


def send_admin_notification_email(application):
    """
    Send notification to admin about new tutor application
    """
    try:
        subject = f'New Tutor Application - {application.first_name} {application.last_name}'
        
        admin_emails = getattr(settings, 'ADMIN_EMAILS', ['admin@learnarabic.ai'])
        
        content = f"""
        New tutor application received:
        
        Applicant: {application.first_name} {application.last_name}
        Email: {application.email}
        Country: {application.country}
        Native Language: {application.native_language}
        Teaching Languages: {', '.join(application.teaching_languages)}
        Experience: {application.teaching_experience}
        Specialties: {', '.join(application.specialties)}
        Preferred Interview: {application.preferred_interview_time}
        
        Application ID: {application.id}
        Submitted: {application.submitted_at}
        
        Review the application in the admin panel.
        """
        
        email = EmailMultiAlternatives(
            subject=subject,
            body=content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=admin_emails
        )
        email.send()
        
    except Exception as e:
        print(f"Failed to send admin notification: {str(e)}")


@api_view(['GET'])
@permission_classes([IsAdminUser])
def list_applications(request):
    """List all tutor applications (admin only)"""
    applications = TutorApplication.objects.all().order_by('-created_at')
    
    # Apply filters
    status_filter = request.GET.get('status')
    if status_filter:
        applications = applications.filter(status=status_filter)
    
    language_filter = request.GET.get('language')
    if language_filter:
        applications = applications.filter(languages__contains=[language_filter])
    
    # Pagination
    paginator = Paginator(applications, 20)  # 20 applications per page
    page = request.GET.get('page', 1)
    
    try:
        applications_page = paginator.page(page)
    except:
        applications_page = paginator.page(1)
    
    from .tutor_serializers import TutorApplicationListSerializer
    serializer = TutorApplicationListSerializer(applications_page.object_list, many=True)
    
    return Response({
        'results': serializer.data,
        'total_pages': paginator.num_pages,
        'current_page': applications_page.number,
        'total_count': paginator.count,
        'has_next': applications_page.has_next(),
        'has_previous': applications_page.has_previous(),
    })