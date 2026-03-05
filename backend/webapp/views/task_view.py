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

# GET /api/tasks/?project={project_id} → list by project
# POST /api/tasks/
# GET /api/tasks/{id}/
# PUT /api/tasks/{id}/ (status, assignees, etc.)
# DELETE /api/tasks/{id}/

@schema_temp_querys("Task")
class TaskViewSet(viewsets.ModelViewSet):
	queryset = Task.objects.all().order_by("id")
	serializer_class = TaskSerializer
	permission_classes = [permissions.IsAuthenticated | HasAPIKey]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'project', 'assigned_to', 'created_by', 'status', 'description', 'priority', 'due_date', 'updated_at'] 