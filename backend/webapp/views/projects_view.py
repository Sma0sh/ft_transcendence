from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_membership, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_membershipSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_membershipSerializer, LoginRequestSerealizer, LoginResponseSerealizer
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

# GET /api/projects/?workspace={workspace_id} → list by workspace
# POST /api/projects/ → create project
# GET /api/projects/{id}/
# PUT /api/projects/{id}/
# DELETE /api/projects/{id}/
# GET /api/projects/{id}/members/
# POST /api/projects/{id}/members/
# DELETE /api/projects/{id}/members/{user_id}/


@schema_temp_querys("Project")
class ProjectViewSet(viewsets.ModelViewSet):
	queryset = Project.objects.all().order_by("id")
	serializer_class = ProjectSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'workspace', 'description', 'created_at', 'owner', 'due_date', 'tasks'] 

@schema_temp_querys("Project Membership")
class Project_membershipViewSet(viewsets.ModelViewSet):
	queryset = Project_membership.objects.all().order_by("id")
	serializer_class = Project_membershipSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'user', 'project', 'role'] 