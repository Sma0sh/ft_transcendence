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

# ✅ list() - can only see allowed workspaces

# ✅ retrieve() - can only get allowed workspaces

# ✅ update() - can only modify allowed workspaces

# ✅ destroy() - can only delete allowed workspaces

# ✅ create() - (different, uses serializer validation)


@schema_temp_querys("Workspace")
class WorkspaceViewSet(viewsets.ModelViewSet):
	queryset = Workspace.objects.all().order_by("id")
	serializer_class = WorkspaceSerializer
	permission_classes = [permissions.IsAuthenticated | HasAPIKey]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'owner', 'projects', 'members']

	def get_queryset(self):
		"""
		Filter workspaces to only show:
		1. Workspaces the current user owns
		2. Workspaces the current user is a member of
		3. All workspaces in the enterprise if user is enterprise admin
		"""
		if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
			return Workspace.objects.none()
		try:
			app_user = Users.objects.get(auth_user=self.request.user)
		except Users.DoesNotExist:
			return Workspace.objects.none()
		is_enterprise_admin = Enterprise_member.objects.filter(user=app_user, role='admin').exists()
		if app_user.is_super:
			return Workspace.objects.all()
		elif is_enterprise_admin:
			# Enterprise admins and super_user see all workspaces in their enterprises
			enterprises = Enterprise_member.objects.filter(user=app_user).values_list('enterprise', flat=True)
			return Workspace.objects.filter(enterprise__in=enterprises).distinct()
		# Regular users see only their own workspaces
		return Workspace.objects.filter(Q(owner=app_user) | Q(members__user=app_user)).distinct() # we dont need duplicates for workspace admins
	
	def update(self, request, pk=None):
		if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
			return Response({"error": "Not authorized"}, status=403)
		try:
			app_user = Users.objects.get(auth_user=self.request.user)
		except Users.DoesNotExist:
			return Response({"error": "User not found"}, status=404)
		is_admin = (app_user.is_super or
			Enterprise_member.objects.filter(user=app_user, role='admin').exists() or
			Workspace_member.objects.filter(user=app_user, role='admin', workspace_id=pk).exists())
		if is_admin:
			workspace = self.get_object()  # Get the workspace, pk automatically used
			serializer = self.get_serializer(workspace, data=request.data) # Update
			if serializer.is_valid():
				serializer.save()
				return Response(serializer.data)
			return Response(serializer.errors, status=400)
		return Response({"error": "Not authorized"}, status=403)
	
	def destroy(self, request, pk=None):
		if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
			return Response({"error": "Not authorized"}, status=403)
		try:
			app_user = Users.objects.get(auth_user=self.request.user)
		except Users.DoesNotExist:
			return Response({"error": "User not found"}, status=404)
		is_admin = (app_user.is_super or
			Enterprise_member.objects.filter(user=app_user, role='admin').exists() or
			Workspace_member.objects.filter(user=app_user, role='admin', workspace_id=pk).exists())
		if not is_admin:
			return Response({"error": "Not authorized"}, status=403)
		obj = self.get_object()
		if isinstance(obj, Workspace):
			obj.delete()
			return Response(status=204)  # No content
		elif isinstance(obj, Users):
			# Removing user from workspace (membership)
			Workspace_member.objects.filter(workspace_id=pk, user=obj).delete()
			return Response({"message": "User removed from workspace"}, status=200)
		return Response({"error": "Invalid object"}, status=400)
	
@api_view(["GET"])
def get_allwspaces(self, request, pk=None):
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



@schema_temp_querys("Workspace Membership")
class Workspace_membershipViewSet(viewsets.ModelViewSet):
	queryset = Workspace_member.objects.all().order_by("id")
	serializer_class = Workspace_memberSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'workspace', 'user', 'role', 'joined_at']