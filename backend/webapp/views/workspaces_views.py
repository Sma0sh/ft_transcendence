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

# GET /api/workspaces/ → list workspaces for current user
# POST /api/workspaces/ → create workspace
# GET /api/workspaces/{id}/ → workspace detail
# PUT /api/workspaces/{id}/ → rename/update
# DELETE /api/workspaces/{id}/
# GET /api/workspaces/{id}/members/ → members list
# POST /api/workspaces/{id}/members/ → add member
# DELETE /api/workspaces/{id}/members/{user_id}/ → remove member

@schema_temp_querys("Workspace")
class WorkspaceViewSet(viewsets.ModelViewSet):
	queryset = Workspace.objects.all().order_by("id")
	serializer_class = WorkspaceSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'owner', 'projects', 'members']

	def get_queryset(self):
		"""
		Filter workspaces to only show:
		1. Workspaces the current user owns
		2. Workspaces the current user is a member of
		3. All workspaces in the enterprise if user is enterprise admin
		"""
		try:
			app_user = Users.objects.get(auth_user=self.request.user)
		except Users.DoesNotExist:
			return Workspace.objects.all() #TODO change to none
		
		# Check if user is enterprise admin
		is_enterprise_admin = Enterprise_member.objects.filter(
			user=app_user, role='admin'
		).exists()
		
		if is_enterprise_admin:
			# Enterprise admins see all workspaces in their enterprises
			enterprises = Enterprise_member.objects.filter(
				user=app_user
			).values_list('enterprise', flat=True)
			return Workspace.objects.filter(
				enterprise__in=enterprises
			).distinct()
		
		# Regular users see only their own workspaces
		return Workspace.objects.filter(
			Q(owner=app_user) | Q(members__user=app_user)
		).distinct()

@schema_temp_querys("Workspace Membership")
class Workspace_membershipViewSet(viewsets.ModelViewSet):
	queryset = Workspace_member.objects.all().order_by("id")
	serializer_class = Workspace_memberSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'workspace', 'user', 'role', 'joined_at']