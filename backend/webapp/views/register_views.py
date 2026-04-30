from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Users, Project, Project_member, Task, Workspace_member, Enterprise, Enterprise_member, Task_Comments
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
from django.core.cache import cache
import secrets
import string

ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

def generate_code(length=8):
	return ''.join(secrets.choice(ALPHABET) for _ in range(length))

def create_unique_code():
	while True:
		code = generate_code(8)
		if not cache.get(f"invite:{code}"):
			return code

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
	password_confirm = request.data.get("password_confirm")
	first_name = request.data.get('first_name')
	last_name = request.data.get('last_name')

	errors = {}
	errors_pass = []

	#validations
	if Users.objects.filter(email=email).exists():
		errors["email"] = ["User with that email already registered\n"]
	
	if len(password) < 8:
		errors_pass.append("Password must be at least 8 characters\n")

	special_chars = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~"

	if not any(c.isupper() for c in password):
		errors_pass.append("Password must include at least 1 uppercase letter\n")

	if not any(c.islower() for c in password):
		errors_pass.append("Password must include at least 1 lowercase letter\n")

	if not any(c.isdigit() for c in password):
		errors_pass.append("Password must include at least 1 number\n")

	if not any(c in special_chars for c in password):
		errors_pass.append("Password must include at least 1 special character\n")

	if password != password_confirm:
		errors_pass.append("Passwords do not match\n")

	if errors_pass:
		errors["password"] = errors_pass

	if errors:
		return Response(errors, status=400)
	#endofvalidations

	Users.objects.create(
		first_name=first_name, 
		last_name=last_name, 
		email=email, 
		password=make_password(password)
	)
	app_user = Users.objects.get(email=email)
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

@api_view(["POST"])
def setupEnterprise(request):
	email = request.data.get('email')
	enterprise_name = request.data.get('name')

	if not email or not enterprise_name:
		return Response({"error": "Invalid Fields."}, status=401)

	app_user = Users.objects.get(email=email)
	app_user.is_super = True
	app_user.save()

	if Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Enterprise alredy exists."}, status=401)

	enterprise = Enterprise.objects.create(name=enterprise_name)
	Enterprise_member.objects.create(enterprise=enterprise, user=app_user, role='admin')

	return Response(
		{
			"success": True,
			"user": {
				"email": app_user.email,
				"enterprise": enterprise.name
			}
		},
		status=201
	)

@api_view(["POST"])
def invCodeCreate(request):
	enterprise_name = request.data.get('name')

	if not enterprise_name:
		return Response({"error": "Invalid Fields."}, status=401)
	
	if not Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Enterprise dosen't exist."}, status=401)

	code = create_unique_code()
	cache.set(code, enterprise_name, timeout=21600) # 6 hours

	return Response(
		{
			"success": True,
			"inv_code": code,
			"enterprise": enterprise_name,
		},
		status=201
	)
	
@api_view(["POST"])
def invCodeVerify(request):
	email = request.data.get('email')
	code = request.data.get('code')

	if not email or not code:
		return Response({"error": "Invalid Fields."}, status=401)
	
	enterprise_name = cache.get(code)

	if not enterprise_name:
		return Response({"error": "Invalid Code."}, status=401)

	app_user = Users.objects.get(email=email)

	if not Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Somehow Enterprise dosen't exist."}, status=401)

	enterprise = Enterprise.objects.get(name=enterprise_name)
	Enterprise_member.objects.create(enterprise=enterprise, user=app_user, role='member')

	return Response(
		{
			"success": True,
			"email": app_user.email,
			"code": code,
			"enterprise": enterprise.name
		},
		status=201
	)
	