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


@schema_temp_querys("Users")
class UsersViewSet(viewsets.ModelViewSet):
	queryset = Users.objects.all().order_by("id")
	serializer_class = UsersSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', "is_super", 'first_name', 'last_name', 'email', 'password', 'workspaces', 'projects', 'projects_owned', 'tasks', 'created_tasks']
	def get_queryset(self, request, pk=None):
		"""
		Filter Users to only show:
		1. If admin show everything
		2. If user show all users in that enterprise
		3. else not authorized
		"""
		if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
			return Users.objects.none()
		try:
			app_user = Users.objects.get(auth_user=self.request.user)
		except Users.DoesNotExist:
			return Users.objects.none()
		is_college = Enterprise_member.objects.filter(user=app_user,).exists()
		if app_user.is_super | is_college:
			return Users.objects.all()
		return Users.objects.none()

@api_view(["GET"])
def get_user(self, request, pk=None):
	if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
		return Response({"error": "Not authorized"}, status=403)
	try:
		app_user = Users.objects.get(auth_user=self.request.user)
	except Users.DoesNotExist:
		return Response({"error": "User not found"}, status=404)
	ent = Enterprise_member.objects.filter(user=app_user).select_related('enterprise')
	# Get all workspaces in those enterprises
	all_workspaces = Workspace.objects.filter(enterprise__in=ent).select_related('owner')
	# Return limited data (name + owner)
	workspace_list = []
	for ws in all_workspaces:
		owner_name = f"{ws.owner.first_name} {ws.owner.last_name}" if ws.owner else None
		workspace_list.append({
			"id": ws.id,
			"name": ws.name,
			"owner": owner_name
		})
	return Response({"workspaces": workspace_list}, status=200)



		# elif is_enterprise_admin:
		# 	# Enterprise admins and super_user see all workspaces in their enterprises
		# 	enterprises = Enterprise_member.objects.filter(user=app_user).values_list('enterprise', flat=True)
		# 	return Workspace.objects.filter(enterprise__in=enterprises).distinct()
		# # Regular users see only their own workspaces
		# return Workspace.objects.filter(Q(owner=app_user) | Q(members__user=app_user)).distinct() # we dont need duplicates for workspace admins
