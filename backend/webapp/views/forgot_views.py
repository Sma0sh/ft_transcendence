from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import CheckEmailRequestSerializer, CheckEmailResponseSerializer, ResetPasswordRequestSerializer, ResetPasswordResponseSerializer, VerifyCodeRequestSerializer, VerifyCodeResponseSerializer, ResendCodeRequestSerializer, ResendCodeResponseSerializer, ErrorResponseSerializer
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
from webapp.utils.validators import validate_password_complexity
from django.core.mail import send_mail
from django.core.cache import cache
import random

#1.Verify for email in database
@extend_schema(
	summary="Request a password reset",
	description="Checks the database for the given email and sends a 6-digit reset code if found.",
	request=CheckEmailRequestSerializer,
	responses={
	 	201: CheckEmailResponseSerializer,
	 	400: ErrorResponseSerializer,
	 	404: ErrorResponseSerializer,
	}
)
@api_view(["POST"])
def request(request):
	email = request.data.get('email')

	errors = {}

	if not Users.objects.filter(email=email).exists():
		errors["email"] = ["User not found\n"]

	app_user = Users.objects.get(email=email)

	if app_user.is_google_user:
		errors["email"] = ["Can't reset password of Google User\n"]

	if errors:
		return Response(errors, status=400)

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
	summary="Verify password reset code",
	description="Validates the 6-digit code sent to the user's email during password reset.",
	request=VerifyCodeRequestSerializer,
	responses={
	 	201: VerifyCodeResponseSerializer,
	 	400: ErrorResponseSerializer,
	 	404: ErrorResponseSerializer,
	}
)
@api_view(["POST"])
def verify(request):
	email = request.data.get('email')
	code = request.data.get('code')

	if not email or not code:
		return Response({"detail": "Email and code are required"}, status=400)

	try:
		code_int = int(code)
	except (ValueError, TypeError):
		return Response({"code": ["Invalid code format"]}, status=400)

	try:
		app_user = Users.objects.get(email=email)
	except Users.DoesNotExist:
		return Response({"detail": "User not found"}, status=404)

	saved_code = cache.get(app_user.email)

	if saved_code is None:
		return Response({"code": ["Code expired. Please request a new one."]}, status=400)

	if code_int != saved_code:
		return Response({"code": ["Code is not correct"]}, status=400)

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
	summary="Resend password reset code",
	description="Sends a new reset code to the user's email. Only allowed after the previous code has expired.",
	request=ResendCodeRequestSerializer,
	responses={
	 	201: ResendCodeResponseSerializer,
	 	400: ErrorResponseSerializer,
	 	404: ErrorResponseSerializer,
	}
)
@api_view(["POST"])
def resend(request):
	email = request.data.get('email')

	if not email:
		return Response({"detail": "Email is required"}, status=400)

	try:
		app_user = Users.objects.get(email=email)
	except Users.DoesNotExist:
		return Response({"email": ["User not found"]}, status=404)

	if cache.get(app_user.email) is not None:
		return Response({"code": ["Please wait the designated 15 mins before asking for a new code"]}, status=400)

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
	summary="Reset password",
	description="Sets a new password for the user after successful code verification. Validates complexity and prevents reuse.",
	request=ResetPasswordRequestSerializer,
	responses={
	 	201: ResetPasswordResponseSerializer,
	 	400: ErrorResponseSerializer,
	 	404: ErrorResponseSerializer,
	}
)
@api_view(["POST"])
def reset(request):
	email = request.data.get('email')
	password = request.data.get('password')
	password_confirm = request.data.get('password_confirm')

	if not email or not password or not password_confirm:
		return Response({"detail": "All fields are required"}, status=400)

	try:
		app_user = Users.objects.get(email=email)
	except Users.DoesNotExist:
		return Response({"detail": "User not found"}, status=404)

	errors = {}
	errors_pass = validate_password_complexity(password)

	if password != password_confirm:
		errors_pass.append("Passwords do not match")

	if app_user.last_password is not None:
		if check_password(password, app_user.last_password):
			errors_pass.append("Password is the same as last password")
	
	if check_password(password, app_user.password):
		errors_pass.append("That's your current password!")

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