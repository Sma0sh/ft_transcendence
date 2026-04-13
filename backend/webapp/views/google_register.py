from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model

from google.oauth2 import id_token
from google.auth.transport import requests

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import GoogleUserSerializer

User = get_user_model()

class GoogleLoginView(APIView):
    def post(self, request):
        token = request.data.get("token")

        if not token:
            return Response(
                {"error": "No token provided"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # 🔐 Verify Google token
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                "946874993488-osueo2g9cnsndc8go16kui27ejbj25vg.apps.googleusercontent.com" 
            )

            email = idinfo.get("email")
            first_name = idinfo.get("given_name", "")
            last_name = idinfo.get("family_name", "")

            if not email:
                return Response(
                    {"error": "Email not available"},
                    status=status.HTTP_400_BAD_REQUEST
                )

        except ValueError:
            return Response(
                {"error": "Invalid Google token"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 👤 Create or get user
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email,
                "first_name": first_name,
                "last_name": last_name,
                "is_google_user": True,
            }
        )

        # 🔑 Generate JWT
        refresh = RefreshToken.for_user(user)

        serializer = GoogleUserSerializer(user)

        return Response({
            "user": serializer.data,
            "token": str(refresh.access_token),
        }, status=status.HTTP_200_OK)