from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import CheckEmailRequestSerealizer, CheckEmailResponseSerealizer, ResetPasswordRequestSerealizer, ResetPasswordResponseSerealizer, VerifyCodeRequestSerealizer, VerifyCodeResponseSerealizer, ResendCodeRequestSerealizer, ResendCodeResponseSerealizer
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
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.core.cache import cache
import random

#1.Verify for email in database
@extend_schema(
	summary="Check if the user exists",
	description="Search the database for the provided email address",
	request=CheckEmailRequestSerealizer,
	responses={
	 	201: CheckEmailResponseSerealizer,
	 	401: None,
	 	404: None,
	}
)
@api_view(["POST"])
def request(request):
	email = request.data.get('email')

	errors = {}

	if not Users.objects.filter(email=email).exists():
		errors["email"] = ["User not found\n"]

	if errors:
		return Response(errors, status=400)
		
	app_user = Users.objects.get(email=email)

	code = random.randint(100000, 999999)
	cache.set(app_user.email, code, timeout=900) #900 = 15 mins
	send_mail(
		"New Password",
		f"To continue please use this code {code} for verification.",
		None,
		[app_user.email],
		fail_silently=False,
	)

	return Response(
	{
		"success": True,
		"user":
		{
			"email": app_user.email,
		}
	}, status=201 )

#2. Verify code that was sent to email

@extend_schema(
	summary="Check if the user exists",
	description="Search the database for the provided email address",
	request=VerifyCodeRequestSerealizer,
	responses={
	 	201: VerifyCodeResponseSerealizer,
	 	401: None,
	 	404: None,
	}
)
@api_view(["POST"])
def verify(request):
	email = request.data.get('email')
	code = request.data.get('code')

	app_user = Users.objects.get(email=email)
	saved_code = cache.get(app_user.email)

	errors = {}

	if int(code) != saved_code:
		errors["code"] = ["Code is not correct\n"]

	if errors:
		return Response(errors, status=400)

	return Response(
	{
		"success": True,
		"user":
		{
			"email": app_user.email,
		}
	}, status=201 )

#2.1. Resend code method

@extend_schema(
	summary="Check if the user exists",
	description="Search the database for the provided email address",
	request=ResendCodeRequestSerealizer,
	responses={
	 	201: ResendCodeResponseSerealizer,
	 	401: None,
	 	404: None,
	}
)
@api_view(["POST"])
def resend(request):
	email = request.data.get('email')

	app_user = Users.objects.get(email=email)

	if cache.get(app_user.email) is not None:
		errors["code"] = ["Please wait the designated 15 mins before asking for a new code\n"]

	if errors:
		return Response(errors, status=400)

	code = random.randint(100000, 999999)
	cache.set(app_user.email, code, timeout=900)
	send_mail(
		"New Password",
		f"To continue please use this code {code} for verification.",
		None,
		[app_user.email],
		fail_silently=False,
	)

	return Response(
	{
		"success": True,
		"user":
		{
			"email": app_user.email,
		}
	}, status=201 )

#3.If yes reset password

@extend_schema(
	summary="Check if the user exists",
	description="Search the database for the provided email address",
	request=ResetPasswordRequestSerealizer,
	responses={
	 	201: ResetPasswordResponseSerealizer,
	 	401: None,
	 	404: None,
	}
)
@api_view(["POST"])
def reset(request):
	email = request.data.get('email')
	password = request.data.get('password')
	password_confirm = request.data.get('password_confirm')

	app_user = Users.objects.get(email=email)

	errors = {}
	errors_pass = []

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

	if app_user.last_password is not None:
		if check_password(password, app_user.last_password):
			errors_pass.append("Password is the same as last password\n")
	
	if check_password(password, app_user.password):
		errors_pass.append("Wow you found your current password!\n")

	if errors_pass:
		errors["password"] = errors_pass

	if errors:
		return Response(errors, status=400)
	
	app_user.last_password = app_user.password
	app_user.password = make_password(password)
	app_user.save(update_fields=["last_password", "password"])
	
	return Response(
	{
		"success": True,
		"user":
		{
			"email": app_user.email,
		}
	}, status=201 )