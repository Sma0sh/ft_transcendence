from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model


from google.oauth2 import id_token
from google.auth.transport import requests

from rest_framework_simplejwt.tokens import RefreshToken

from webapp.models import Users
from webapp.serializers import GoogleUserSerializer
from webapp.utils.auth import generate_tokens_for_user
from webapp.serializers import UsersSerializer

class GoogleLoginView(APIView):
    def post(self, request):
        token = request.data.get("token")

        if not token:
            return Response({"error": "No token provided"}, status=400)

        try:
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                "946874993488-osueo2g9cnsndc8go16kui27ejbj25vg.apps.googleusercontent.com"
            )

            email = idinfo.get("email")
            first_name = idinfo.get("given_name", "")
            last_name = idinfo.get("family_name", "")

            if not email:
                return Response({"error": "Email not available"}, status=400)

        except ValueError as e:
            print("Google verification error:", str(e))  # 👈 IMPORTANT
            return Response(
                {"error": "Invalid Google token"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user, created = Users.objects.get_or_create(
            email=email,
            defaults={
                "first_name": first_name,
                "last_name": last_name,
                "is_google_user": True,
            }
        )

        tokens = generate_tokens_for_user(user)

        serializer = UsersSerializer(user, context={'show_all': True})

        return Response({
            "user": serializer.data,
            "token": tokens["access"],
            "refresh": tokens["refresh"],
        })