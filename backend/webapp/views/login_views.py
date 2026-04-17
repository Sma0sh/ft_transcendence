from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerealizer, LoginResponseSerealizer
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

##AUTH TODO sign in

@extend_schema(
    summary="Create Login",
    description="Creates a new Login.",
    request=LoginRequestSerealizer,
    responses={
        200: LoginResponseSerealizer,
        401: None,
        404: None,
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

            tokens = generate_tokens_for_user(app_user)

            return Response({
                "success": True,
                "token": tokens["access"],
                "refresh": tokens["refresh"],
                "user": {
                    "id": app_user.id,
                    "email": app_user.email,
                    "first_name": app_user.first_name,
                    "last_name": app_user.last_name
                }
            })

        else:
            app_user.login_attempts += 1
            app_user.save()
            return Response({"error": "Invalid password"}, status=401)

    except Users.DoesNotExist:
        return Response({"error": "User not found"}, status=404)