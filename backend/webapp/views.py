from django.shortcuts import render
from django.http import HttpResponse
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task
from webapp.serializers import WorkspaceSerializer, RoleSerializer, UsersSerializer, ProjectSerializer, Project_membershipSerializer, TaskSerializer, LoginRequestSerealizer, LoginResponseSerealizer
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

# Create your views here.
def all_user(request):
	every_user = ""
	for item in Users.objects.all():
		every_user += item.name + ", " + item.email + "<br>"
		
	return HttpResponse(every_user)

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class WorkspaceViewSet(viewsets.ModelViewSet):
	queryset = Workspace.objects.all().order_by("id")
	serializer_class = WorkspaceSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'users__id'] 

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class RoleViewSet(viewsets.ModelViewSet):
	queryset = Role.objects.all().order_by("id")
	serializer_class = RoleSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name']

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class UsersViewSet(viewsets.ModelViewSet):
	queryset = Users.objects.all().order_by("id")
	serializer_class = UsersSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'workspace', 'email', 'role'] 

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class ProjectViewSet(viewsets.ModelViewSet):
	queryset = Project.objects.all().order_by("id")
	serializer_class = ProjectSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'workspace', 'description', 'created_at'] 

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class Project_membershipViewSet(viewsets.ModelViewSet):
	queryset = Project_membership.objects.all().order_by("id")
	serializer_class = Project_membershipSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'user', 'project', 'project_role'] 

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class TaskViewSet(viewsets.ModelViewSet):
	queryset = Task.objects.all().order_by("id")
	serializer_class = TaskSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'project', 'assignee', 'reporter', 'title', 'description', 'start_date', 'deadline', 'status', 'created_at', 'updated_at'] 

#  Major: A public API to interact with the database with a secured API key, rate
# limiting, documentation, and at least 5 endpoints:
# ◦ GET /api/{something}
# ◦ POST /api/{something}
# ◦ PUT /api/{something}
# ◦ DELETE /api/{something}
#
#[X]Public API
#[X]API KEY
##[+-]Secured API key
#-https://www.django-rest-framework.org/api-guide/permissions/#django-rest-framework-api-key
#
#[X]Rate limiting
#-https://www.django-rest-framework.org/api-guide/throttling/#userratethrottle
#
#[X]Documentation
#-https://www.django-rest-framework.org/topics/documenting-your-api/ aka swagger
#
#[X]endpoints alredy know how to do it
#
#--end--

@extend_schema(
	summary="Get a single role by ID",
    description="Requires a valid API key in the header",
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
        user = Users.objects.get(email=email)
        if check_password(password, user.password):
            # Success - return token or user data
            return Response({"success": True, "user": user.email})
        else:
            return Response({"error": "Wrong password"}, status=401)
    except Users.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

@extend_schema(
    summary="Get a single role by ID",
    description="Requires a valid API key in the header"
)
class RoleApiView(APIView):
    permission_classes = [HasAPIKey]

    def get(self, request, pk, format=None):
        try:
            role = Role.objects.get(pk=pk)
        except Role.DoesNotExist:
            return Response({"Role": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = RoleSerializer(role)
        return Response(serializer.data, status=status.HTTP_200_OK)