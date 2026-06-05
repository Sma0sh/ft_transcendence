from django.contrib.auth.models import User
from webapp.models import Users, Enterprise, Enterprise_member
from webapp.serializers import RegisterRequestSerializer, RegisterResponseSerializer, SetupEnterpriseRequestSerializer, SetupEnterpriseResponseSerializer, InvCodeCreateRequestSerializer, InvCodeCreateResponseSerializer, InvCodeVerifyRequestSerializer, InvCodeVerifyResponseSerializer, ErrorResponseSerializer
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from django.contrib.auth.hashers import make_password
from webapp.utils.auth import generate_tokens_for_user, get_app_user
from webapp.utils.validators import validate_password_complexity
from webapp.limits import FIRST_NAME_MAX, LAST_NAME_MAX, ENTERPRISE_NAME_MAX
from django.core.cache import cache
import secrets

ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

def generate_code(length=8):
	return ''.join(secrets.choice(ALPHABET) for _ in range(length))

def create_unique_code():
	while True:
		code = generate_code(8)
		if not cache.get(f"invite:{code}"):
			return code

@extend_schema(
    summary="User creation through register page",
    description="Creates a new user if email isn't already used.",
    request=RegisterRequestSerializer,
    responses={
        201: RegisterResponseSerializer,
        400: ErrorResponseSerializer,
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

    if not first_name or not first_name.strip():
        errors["first_name"] = ["First name is required"]
    elif len(first_name) > FIRST_NAME_MAX:
        errors["first_name"] = [f"First name must be {FIRST_NAME_MAX} characters or less"]

    if not last_name or not last_name.strip():
        errors["last_name"] = ["Last name is required"]
    elif len(last_name) > LAST_NAME_MAX:
        errors["last_name"] = [f"Last name must be {LAST_NAME_MAX} characters or less"]

    if password != password_confirm:
        errors["password"] = ["Passwords do not match"]

    if Users.objects.filter(email=email).exists():
        errors["email"] = ["User with that email already exists"]

    pw_errors = validate_password_complexity(password)
    if pw_errors:
        errors.setdefault("password", []).extend(pw_errors)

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

@extend_schema(
    summary="Set up an enterprise",
    description="Creates a new enterprise and assigns the given user as admin.",
    request=SetupEnterpriseRequestSerializer,
    responses={
        201: SetupEnterpriseResponseSerializer,
        400: ErrorResponseSerializer,
        409: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
def setupEnterprise(request):
	email = request.data.get('email')
	enterprise_name = request.data.get('name')

	if not email or not enterprise_name:
		return Response({"error": "Invalid Fields."}, status=400)

	if len(enterprise_name.strip()) > ENTERPRISE_NAME_MAX:
		return Response({"error": f"Enterprise name must be {ENTERPRISE_NAME_MAX} characters or less."}, status=400)

	app_user = Users.objects.get(email=email)

	if Enterprise_member.objects.filter(user=app_user).exists():
		return Response({"error": "User is already part of an enterprise."}, status=400)

	if Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Enterprise already exists."}, status=409)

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

@extend_schema(
    summary="Create an invite code",
    description="Generates a 6-hour invite code for joining an enterprise. Requires admin role.",
    request=InvCodeCreateRequestSerializer,
    responses={
        201: InvCodeCreateResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
def invCodeCreate(request):
	enterprise_name = request.data.get('name')
	email = request.data.get('email')

	if not enterprise_name or not email:
		return Response({"error": "Invalid Fields."}, status=400)
	
	if not Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Enterprise doesn't exist."}, status=404)

	enterprise = Enterprise.objects.get(name=enterprise_name)
	app_user = Users.objects.get(email=email)
	user_info = Enterprise_member.objects.get(enterprise=enterprise, user=app_user)

	if user_info.role != "admin":
		return Response({"error": "You don't have permission to invite."}, status=403)

	code = create_unique_code()
	cache.set(code, enterprise_name, timeout=21600) # 6 hours

	return Response(
		{
			"success": True,
			"inv_code": code,
			"enterprise": enterprise_name,
            "user_info": user_info.role,
		},
		status=201
	)
	
@extend_schema(
    summary="Verify an invite code",
    description="Validates an invite code and adds the authenticated user to the enterprise.",
    request=InvCodeVerifyRequestSerializer,
    responses={
        201: InvCodeVerifyResponseSerializer,
        400: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def invCodeVerify(request):
	code = request.data.get('code')

	if not code:
		return Response({"error": "Invalid Fields."}, status=400)

	enterprise_name = cache.get(code)

	if not enterprise_name:
		return Response({"error": "Invalid Code."}, status=400)

	app_user = get_app_user(request)
	if not app_user:
		return Response({"error": "User not found."}, status=404)

	if not Enterprise.objects.filter(name=enterprise_name).exists():
		return Response({"error": "Enterprise doesn't exist."}, status=404)

	enterprise = Enterprise.objects.get(name=enterprise_name)

	if Enterprise_member.objects.filter(user=app_user).exists():
		return Response({"error": "User is already part of an enterprise."}, status=400)

	Enterprise_member.objects.create(enterprise=enterprise, user=app_user, role='member')
	cache.delete(code)

	return Response(
		{
			"success": True,
			"email": app_user.email,
			"code": code,
			"enterprise": enterprise.name
		},
		status=201
	)
	
