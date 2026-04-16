from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from apps.users.models import User
from apps.users.serializers import RegisterSerializer, UserSerializer


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        password = request.data.get('password', '')

        user = authenticate(request, email=email, password=password)
        if user is None:
            user = authenticate(request, username=email, password=password)

        if user is None and email and password:
            candidate = User.objects.filter(email__iexact=email).first()
            if candidate and candidate.check_password(password):
                user = candidate

        if user and user.is_active:
            refresh = RefreshToken.for_user(user)
            # Fire async cache warm-up for the user's primary dialect (non-blocking)
            try:
                from apps.tutoring.models import UserDialect
                ud = UserDialect.objects.filter(user=user).order_by('-dialect_xp').first()
                if ud and ud.dialect:
                    from apps.ai_features.tasks import ensure_cache_warm
                    ensure_cache_warm.delay(ud.dialect.code, ud.level)
            except Exception:
                pass
            return Response({
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
