from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import RegisterRequestSerealizer, RegisterResponseSerealizer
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
from django.contrib.auth.hashers import make_password
from webapp.utils.auth import generate_tokens_for_user

@extend_schema(
    summary="User creation through register page",
    description="Creates a new user if email isn't already used.",
    request=RegisterRequestSerealizer,
    responses={
        201: RegisterResponseSerealizer,
        400: None,
    }
)
@api_view(["POST"])
def register(request):
    email = request.data.get("email")
    password = request.data.get("password")
    password_confirm = request.data.get("password_confirm")
    first_name = request.data.get("first_name")
    last_name = request.data.get("last_name")

    errors = {}

    if not email or not password:
        return Response({"detail": "Email and password required"}, status=400)

    if password != password_confirm:
        errors["password"] = ["Passwords do not match"]

    if Users.objects.filter(email=email).exists():
        errors["email"] = ["User with that email already exists"]

    if len(password) < 8:
        errors.setdefault("password", []).append("Password must be at least 8 characters")

    special_chars = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~"

    if not any(c.isupper() for c in password):
        errors.setdefault("password", []).append("Must include uppercase letter")

    if not any(c.islower() for c in password):
        errors.setdefault("password", []).append("Must include lowercase letter")

    if not any(c.isdigit() for c in password):
        errors.setdefault("password", []).append("Must include number")

    if not any(c in special_chars for c in password):
        errors.setdefault("password", []).append("Must include special character")

    if errors:
        return Response(errors, status=400)

    django_user, created = User.objects.get_or_create(
        username=email,
        defaults={"email": email}
    )


    django_user.set_password(password)
    django_user.save()

    app_user, created = Users.objects.get_or_create(
        email=email,
        defaults={
            "first_name": first_name,
            "last_name": last_name,
            "auth_user": django_user,
            "password": make_password(password),
        }
    )

    if not app_user.auth_user:
        app_user.auth_user = django_user
        app_user.save()

    tokens = generate_tokens_for_user(app_user)

    return Response(
        {
            "success": True,
            "token": tokens["access"],
            "refresh": tokens["refresh"],
            "user": {
                "id": app_user.id,
                "email": app_user.email,
                "first_name": app_user.first_name,
                "last_name": app_user.last_name
            }
        },
        status=201
    )