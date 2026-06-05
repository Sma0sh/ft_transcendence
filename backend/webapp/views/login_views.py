from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerializer, LoginResponseSerializer, ErrorResponseSerializer, VerifyLoginCodeRequestSerializer, VerifyLoginCodeResponseSerializer
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from webapp.utils.auth import generate_tokens_for_user
from django.core.cache import cache
from django.core.mail import send_mail
import random

##AUTH TODO sign in

@extend_schema(
    summary="User login",
    description="Validates credentials and sends a 2FA verification code to the user's email. Returns a session token on success.",
    request=LoginRequestSerializer,
    responses={
        200: LoginResponseSerializer,
        401: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    }
)
@api_view(["POST"])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    try:
        app_user = Users.objects.get(email=email)

        if app_user.is_google_user:
            return Response(
                {"error": "Please sign in with Google"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if check_password(password, app_user.password):
            app_user.login_attempts = 0
            app_user.save()

            code = random.randint(100000, 999999)
            cache.set(f"login_2fa_{app_user.email}", code, timeout=600)

            send_mail(
                "Your Login Verification Code",
                f"Your verification code is: {code}",
                None,
                [app_user.email],
                fail_silently=False,
            )

            return Response({
                "success": True,
                "requires_2fa": True,
                "email": app_user.email
            })

        else:
            app_user.login_attempts += 1
            app_user.save()
            return Response({"error": "Invalid password"}, status=401)

    except Users.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

@extend_schema(
    summary="Verify login",
    description="Validates 2FA code and login. Returns a session token on success and respective user information.",
    request=VerifyLoginCodeRequestSerializer,
    responses={
        200: VerifyLoginCodeResponseSerializer,
        400: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    }
)
@api_view(["POST"])
def verify_login_code(request):

    email = request.data.get("email")
    code = request.data.get("code")

    try:
        app_user = Users.objects.get(email=email)

        saved_code = cache.get(f"login_2fa_{email}")

        if saved_code is None:
            return Response(
                {"error": "Code expired"},
                status=400
            )

        if str(saved_code) != str(code):
            return Response(
                {"error": "Invalid code"},
                status=400
            )

        cache.delete(f"login_2fa_{email}")
        tokens = generate_tokens_for_user(app_user)

        is_seted = Enterprise_member.objects.filter(user=app_user).exists()

        return Response({
            "success": True,
            "token": tokens["access"],
            "refresh": tokens["refresh"],
            "is_seted": is_seted,
            "user": {
                "id": app_user.id,
                "email": app_user.email,
                "first_name": app_user.first_name,
                "last_name": app_user.last_name
            }
        })

    except Users.DoesNotExist:
        return Response(
            {"error": "User not found"},
            status=404
        )