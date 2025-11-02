"""
Enhanced error handling and response formatting for LearnArabic.AI
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.http import Http404
from django.core.exceptions import ValidationError
from django.db import IntegrityError
import logging
import traceback

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler that provides consistent error responses
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)
    
    # Log the error for debugging
    logger.error(f"API Error: {exc}", exc_info=True)
    
    if response is not None:
        # Standard DRF exceptions
        custom_response_data = {
            'success': False,
            'error': {
                'type': exc.__class__.__name__,
                'message': str(exc),
                'details': response.data if isinstance(response.data, dict) else {'detail': response.data}
            },
            'data': None
        }
        response.data = custom_response_data
        return response
    
    # Handle Django exceptions that DRF doesn't catch
    if isinstance(exc, Http404):
        return Response({
            'success': False,
            'error': {
                'type': 'NotFound',
                'message': 'Resource not found',
                'details': {'detail': str(exc)}
            },
            'data': None
        }, status=status.HTTP_404_NOT_FOUND)
    
    if isinstance(exc, ValidationError):
        return Response({
            'success': False,
            'error': {
                'type': 'ValidationError',
                'message': 'Validation failed',
                'details': {'detail': exc.message_dict if hasattr(exc, 'message_dict') else str(exc)}
            },
            'data': None
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if isinstance(exc, IntegrityError):
        return Response({
            'success': False,
            'error': {
                'type': 'IntegrityError',
                'message': 'Database constraint violation',
                'details': {'detail': 'A database constraint was violated. This usually means duplicate data.'}
            },
            'data': None
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Unexpected server errors
    return Response({
        'success': False,
        'error': {
            'type': 'ServerError',
            'message': 'An unexpected error occurred',
            'details': {'detail': 'Internal server error'}
        },
        'data': None
    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class APIResponseMixin:
    """
    Mixin to standardize API responses
    """
    
    def success_response(self, data=None, message='Success', status_code=status.HTTP_200_OK):
        """
        Return a standardized success response
        """
        return Response({
            'success': True,
            'message': message,
            'data': data
        }, status=status_code)
    
    def error_response(self, message='Error', details=None, status_code=status.HTTP_400_BAD_REQUEST):
        """
        Return a standardized error response
        """
        return Response({
            'success': False,
            'error': {
                'type': 'ValidationError',
                'message': message,
                'details': details or {}
            },
            'data': None
        }, status=status_code)


class APIResponse:
    """
    Utility class for creating standardized API responses
    """
    
    @staticmethod
    def success(data=None, message='Success', status_code=status.HTTP_200_OK):
        return Response({
            'success': True,
            'message': message,
            'data': data
        }, status=status_code)
    
    @staticmethod
    def error(message='Error', details=None, status_code=status.HTTP_400_BAD_REQUEST):
        return Response({
            'success': False,
            'error': {
                'type': 'Error',
                'message': message,
                'details': details or {}
            },
            'data': None
        }, status=status_code)
    
    @staticmethod
    def created(data=None, message='Created successfully'):
        return APIResponse.success(data, message, status.HTTP_201_CREATED)
    
    @staticmethod
    def updated(data=None, message='Updated successfully'):
        return APIResponse.success(data, message, status.HTTP_200_OK)
    
    @staticmethod
    def deleted(message='Deleted successfully'):
        return APIResponse.success(None, message, status.HTTP_204_NO_CONTENT)
    
    @staticmethod
    def not_found(message='Resource not found'):
        return APIResponse.error(message, status_code=status.HTTP_404_NOT_FOUND)
    
    @staticmethod
    def forbidden(message='Permission denied'):
        return APIResponse.error(message, status_code=status.HTTP_403_FORBIDDEN)
    
    @staticmethod
    def unauthorized(message='Authentication required'):
        return APIResponse.error(message, status_code=status.HTTP_401_UNAUTHORIZED)
    
    @staticmethod
    def validation_error(errors, message='Validation failed'):
        return APIResponse.error(message, errors, status.HTTP_400_BAD_REQUEST)


def log_api_request(view_func):
    """
    Decorator to log API requests
    """
    def wrapper(request, *args, **kwargs):
        logger.info(f"API Request: {request.method} {request.path} - User: {getattr(request, 'user', 'Anonymous')}")
        try:
            response = view_func(request, *args, **kwargs)
            logger.info(f"API Response: {response.status_code}")
            return response
        except Exception as e:
            logger.error(f"API Error in {view_func.__name__}: {str(e)}")
            raise
    return wrapper