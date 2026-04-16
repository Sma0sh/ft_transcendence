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
@api_view(["POST"]) #get creates a url with the password so password visible in browser history. post puts data in request body (hidden)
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
            
            # Get or create a Django User to link for authentication
            django_user, created = User.objects.get_or_create(
                username=email,
                defaults={'email': email}
            )
            
            # Link app_user to django_user if not already linked
            if not hasattr(app_user, 'auth_user') or app_user.auth_user is None:
                app_user.auth_user = django_user
                app_user.save()
            
            # Get or create token for this Django user
            token, created = Token.objects.get_or_create(user=django_user)
            
            return Response({
                "success": True,
                "token": token.key,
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
            return Response({"error": f"Invalid password. Attempts: {app_user.login_attempts}"}, status=401)
    except Users.DoesNotExist:
        return Response({"error": "User not found"}, status=404)