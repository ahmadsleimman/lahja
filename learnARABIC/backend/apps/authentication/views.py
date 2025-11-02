from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from apps.users.models import User as CustomUser
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'first_name', 'last_name', 'password', 'date_joined')
        extra_kwargs = {'password': {'write_only': True}}
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = CustomUser.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    is_student = serializers.ReadOnlyField()
    is_tutor = serializers.ReadOnlyField()
    is_admin_user = serializers.ReadOnlyField()
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'avatar', 'role', 'arabic_level', 'native_language',
            'learning_goals', 'timezone', 'language_preference',
            'notifications_enabled', 'total_xp', 'current_streak',
            'longest_streak', 'lessons_completed', 'is_verified',
            'is_active', 'date_joined', 'last_activity',
            'is_student', 'is_tutor', 'is_admin_user'
        ]
        read_only_fields = [
            'id', 'date_joined', 'last_activity', 'total_xp',
            'current_streak', 'longest_streak', 'lessons_completed',
            'is_verified', 'full_name', 'is_student', 'is_tutor', 'is_admin_user'
        ]


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ('email', 'first_name', 'last_name', 'password', 'password_confirm')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = CustomUser.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginView(TokenObtainPairView):
    permission_classes = (AllowAny,)
    serializer_class = LoginSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        
        try:
            user = CustomUser.objects.get(email=email)
            if user.check_password(password):
                refresh = RefreshToken.for_user(user)
                return Response({
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                    'user': UserSerializer(user).data
                })
            else:
                return Response(
                    {'error': 'Invalid credentials'}, 
                    status=status.HTTP_401_UNAUTHORIZED
                )
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'Invalid credentials'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )


class RegisterView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate tokens for the new user
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data,
            'message': 'User registered successfully'
        }, status=status.HTTP_201_CREATED)


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)
    
    def post(self, request):
        try:
            refresh_token = request.data["refresh_token"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Successfully logged out'}, status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveUpdateAPIView):
    queryset = CustomUser.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        
        if not user.check_password(old_password):
            return Response({'error': 'Invalid old password'}, status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(new_password)
        user.save()
        
        return Response({'message': 'Password changed successfully'}, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Implement password reset logic here
        # This is a placeholder implementation
        return Response({'message': 'Password reset functionality to be implemented'}, status=status.HTTP_200_OK)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Implement email verification logic here
        # This is a placeholder implementation
        return Response({'message': 'Email verification functionality to be implemented'}, status=status.HTTP_200_OK)


class ResendVerificationView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Implement resend verification logic here
        # This is a placeholder implementation
        return Response({'message': 'Resend verification functionality to be implemented'}, status=status.HTTP_200_OK)


class GoogleOAuth2LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Implement Google OAuth2 login logic here
        # This is a placeholder implementation
        return Response({'message': 'Google OAuth2 login functionality to be implemented'}, status=status.HTTP_200_OK)


class FacebookOAuth2LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        # Implement Facebook OAuth2 login logic here
        # This is a placeholder implementation
        return Response({'message': 'Facebook OAuth2 login functionality to be implemented'}, status=status.HTTP_200_OK)


class TutorsListView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        from apps.users.models import TutorProfile
        
        tutors = CustomUser.objects.filter(
            role='tutor', 
            is_active=True,
            tutor_profile__status='approved'
        ).select_related('tutor_profile')
        
        tutors_data = []
        for tutor in tutors:
            tutor_data = {
                'id': str(tutor.id),
                'first_name': tutor.first_name,
                'last_name': tutor.last_name,
                'email': tutor.email,
                'avatar': tutor.avatar.url if tutor.avatar else None,
                'tutor_profile': {
                    'bio': tutor.tutor_profile.bio,
                    'hourly_rate': float(tutor.tutor_profile.hourly_rate),
                    'rating': float(tutor.tutor_profile.rating),
                    'total_reviews': tutor.tutor_profile.total_reviews,
                    'specializations': tutor.tutor_profile.specializations,
                    'experience_years': tutor.tutor_profile.experience_years
                } if hasattr(tutor, 'tutor_profile') else None
            }
            tutors_data.append(tutor_data)
        
        return Response({
            'results': tutors_data,
            'count': len(tutors_data)
        }, status=status.HTTP_200_OK)


class PlacementTestView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Implement placement test logic here
        # This is a placeholder implementation
        return Response({'message': 'Placement test functionality to be implemented'}, status=status.HTTP_200_OK)
    
    def post(self, request):
        # Implement placement test submission logic here
        # This is a placeholder implementation
        return Response({'message': 'Placement test submission functionality to be implemented'}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)
    
    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)