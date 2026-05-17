from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerealizer, LoginResponseSerealizer
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view, action, permission_classes
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from webapp.utils.auth import get_app_user
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated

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

class CanManageWorkspace(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        workspace_obj = obj if isinstance(obj, Workspace) else getattr(obj, 'workspace', None)
        if workspace_obj is None:
            return False
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False
        if app_user.is_super:
            return True
        return Enterprise_member.objects.filter(
            user=app_user,
            role="admin",
            enterprise__enterprise_workspaces=workspace_obj
        ).exists() or Workspace_member.objects.filter(
            user=app_user,
            role="admin",
            workspace=workspace_obj
        ).exists()

@schema_temp_querys("Workspace")
class WorkspaceViewSet(viewsets.ModelViewSet):
    queryset = Workspace.objects.all().order_by("id")
    serializer_class = WorkspaceSerializer
    permission_classes = [CanManageWorkspace]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = [
        'id', 'name', 'owner',
        'workspace_projects', 'workspace_members',
        'enterprise'
    ]
    def perform_create(self, serializer):
        app_user = Users.objects.filter(auth_user=self.request.user).first()
        serializer.save(owner=app_user)

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Workspace.objects.none()

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return Workspace.objects.none()

        if app_user.is_super:
            return Workspace.objects.all()

        is_enterprise_admin = Enterprise_member.objects.filter(
            user=app_user,
            role='admin'
        ).exists()

        if is_enterprise_admin:
            enterprises = Enterprise_member.objects.filter(
                user=app_user
            ).values_list('enterprise_id', flat=True)

            return Workspace.objects.filter(
                enterprise_id__in=enterprises
            ).distinct()

        elif is_enterprise_admin:
            enterprises = Enterprise_member.objects.filter(user=app_user).values_list('enterprise', flat=True)
            return Workspace.objects.filter(enterprise__in=enterprises).distinct()
        user_enterprises = Enterprise_member.objects.filter(
            user=app_user
        ).values_list('enterprise', flat=True)

        return Workspace.objects.filter(
            Q(enterprise__in=user_enterprises) |
            Q(owner=app_user) | 
            Q(workspace_members__user=app_user)
        ).distinct()
            
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action

        if not self.request.user or not self.request.user.is_authenticated:
            return context

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return context

        context['requester_user_id'] = app_user.id

        if self.action == "list":
            context['show_all'] = app_user.is_super or Enterprise_member.objects.filter(
                user=app_user,
                role='admin'
            ).exists()

            context['workspace_member'] = not app_user.is_super
            return context

        if self.action == "retrieve":
            requested_wsp_id = self.kwargs.get('pk')

            if requested_wsp_id:
                try:
                    requested_wsp = Workspace.objects.get(id=requested_wsp_id)

                    if app_user.is_super:
                        context['show_all'] = True

                    elif Workspace_member.objects.filter(
                        user=app_user,
                        role='admin',
                        workspace=requested_wsp
                    ).exists():
                        context['show_all'] = True

                    else:
                        same_workspace = Workspace_member.objects.filter(
                            user=app_user,
                            workspace=requested_wsp
                        ).exists()

                        same_owner = requested_wsp.owner_id == app_user.id

                        if same_workspace or same_owner:
                            context['workspace_member'] = True
                        else:
                            context['enterprise_member'] = True

                except Workspace.DoesNotExist:
                    pass

        return context

@schema_temp_querys("Workspace Member")
class Workspace_memberViewSet(viewsets.ModelViewSet):
    queryset = Workspace_member.objects.all().order_by("id")
    serializer_class = Workspace_memberSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageWorkspace]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['id', 'workspace', 'user', 'role', 'joined_at']

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Workspace_member.objects.none()

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return Workspace_member.objects.none()

        if app_user.is_super:
            return Workspace_member.objects.all().order_by("id")

        user_workspaces = Workspace_member.objects.filter(
            user=app_user
        ).values_list('workspace_id', flat=True)

        owner_workspaces = Workspace.objects.filter(
            owner=app_user
        ).values_list('id', flat=True)

        return Workspace_member.objects.filter(
            Q(workspace_id__in=user_workspaces) |
            Q(workspace_id__in=owner_workspaces)
        ).distinct().order_by("id")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action

        if not self.request.user or not self.request.user.is_authenticated:
            return context

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return context

        context['requester_user_id'] = app_user.id
        context['workspace_member'] = True

        return context

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def workspaceCreate(request):
    name = request.data.get('name')
    enterprise_id = request.data.get('enterprise_id')

    if not name or not enterprise_id:
        return Response({"error": "Invalid Fields."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        owner = Users.objects.get(auth_user=request.user)
    except Users.DoesNotExist:
        owner = Users.objects.filter(email=request.user.email).first()
        if owner and owner.auth_user_id is None:
            owner.auth_user = request.user
            owner.save(update_fields=["auth_user"])

    if not owner:
        return Response({"error": "Authenticated user profile not found."}, status=status.HTTP_403_FORBIDDEN)

    enterprise = Enterprise.objects.filter(id=enterprise_id).first()
    if not enterprise:
        return Response({"error": "Enterprise not found."}, status=status.HTTP_404_NOT_FOUND)

    can_manage_enterprise = (
        owner.is_super 
        or Enterprise_member.objects.filter(enterprise=enterprise, user=owner, role='admin').exists()
        or Enterprise_member.objects.filter(enterprise=enterprise, user=owner, role='editor').exists()
    )
    if not can_manage_enterprise:
        return Response({"error": "You do not have permission to create workspaces in this workspace."}, status=status.HTTP_403_FORBIDDEN)

    workspace = Workspace.objects.create(
        name=name,
        enterprise=enterprise,
        owner=owner,
    )
    Workspace_member.objects.create(user=owner, workspace=workspace, role='admin')
    return Response(
        {
            "success": True,
            "workspace": {
                "id": workspace.id,
                "name": workspace.name,
            },
        },
        status=201,
    )