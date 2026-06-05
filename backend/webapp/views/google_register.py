from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from django.contrib.auth.models import User

import os
import requests as http_requests
from django.core.files.base import ContentFile

from rest_framework_simplejwt.tokens import RefreshToken
from drf_spectacular.utils import extend_schema

from webapp.models import Users
from webapp.serializers import GoogleUserSerializer, GoogleLoginRequestSerializer, GoogleLoginResponseSerializer, ErrorResponseSerializer
from webapp.utils.auth import generate_tokens_for_user
from webapp.serializers import UsersSerializer

class GoogleLoginView(APIView):
    @extend_schema(
        summary="Google OAuth login",
        description="Authenticates or registers a user via Google OAuth. Returns JWT tokens and user info.",
        request=GoogleLoginRequestSerializer,
        responses={
            200: GoogleLoginResponseSerializer,
            400: ErrorResponseSerializer,
        },
    )
    def post(self, request):
        token = request.data.get("token")
        is_seted = True

        if not token:
            return Response({"error": "No token provided"}, status=400)

        try:
            userinfo_response = http_requests.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {token}"},
                timeout=5
            )
            if userinfo_response.status_code != 200:
                return Response({"error": "Invalid Google token"}, status=status.HTTP_400_BAD_REQUEST)

            idinfo = userinfo_response.json()
            email = idinfo.get("email")
            first_name = idinfo.get("given_name", "")
            last_name = idinfo.get("family_name", "")
            picture_url = idinfo.get("picture")

            if not email:
                return Response({"error": "Email not available"}, status=400)

        except Exception as e:
            print("Google verification error:", str(e))
            return Response(
                {"error": "Invalid Google token"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not Users.objects.filter(email=email).exists():
            is_seted = False

        django_user, _ = User.objects.get_or_create(
            username=email,
            defaults={"email": email}
        )

        user, created = Users.objects.get_or_create(
            email=email,
            defaults={
                "first_name": first_name,
                "last_name": last_name,
                "is_google_user": True,
                "auth_user": django_user,
                "profile_picture": picture_url,
            }
        )

        if picture_url and not user.profile_picture_file:
            try:
                img_response = http_requests.get(picture_url, timeout=5)
                if img_response.status_code == 200:
                    user.profile_picture_file.save(
                        f"{user.id}_google.jpg",
                        ContentFile(img_response.content),
                        save=False
                    )
                    user.save()
            except Exception as e:
                if not user.profile_picture:
                    user.profile_picture = picture_url
                    user.save()

        if not user.auth_user:
            user.auth_user = django_user
            
        user.save()

        tokens = generate_tokens_for_user(user)

        serializer = UsersSerializer(
            user,
            context={
                'request': request,
                'show_all': True
            }
        )

        return Response({
            "is_seted": is_seted,
            "user": serializer.data,
            "token": tokens["access"],
            "refresh": tokens["refresh"],
        })