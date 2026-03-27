from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerealizer, LoginResponseSerealizer, RegisterRequestSerealizer, RegisterResponseSerealizer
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

@extend_schema(
	summary="User creation trough register Page",
    description="Creates a new User if email isn't already used.",
	request=RegisterRequestSerealizer,
	responses={
		201: RegisterResponseSerealizer,
		401: None,
		404: None,
	}
)
@api_view(["POST"])
def register(request):
	email = request.data.get('email')
	password = request.data.get('password')
	first_name = request.data.get('first_name')
	last_name = request.data.get('last_name')

	if Users.objects.filter(email=email).exists():
		return Response({"error": "User with that email already registered"}, status=400)
	
	Users.objects.create(
		first_name=first_name, 
        last_name=last_name, 
        email=email, 
        password=make_password(password)
	)

	app_user = Users.objects.get(email=email)

	# Create/link Django auth user and token so register immediately authenticates this user.
	django_user, _ = User.objects.get_or_create(
		username=email,
		defaults={'email': email}
	)
	if app_user.auth_user_id is None:
		app_user.auth_user = django_user
		app_user.save(update_fields=['auth_user'])
	token, _ = Token.objects.get_or_create(user=django_user)

	return Response(
		{
			"success": True,
			"token": token.key,
			"user":
			{
				"id": app_user.id,
				"email": app_user.email,
				"first_name": app_user.first_name,
				"last_name": app_user.last_name
			}
		}, status=201
	)