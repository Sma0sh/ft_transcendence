from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerializer, LoginResponseSerializer, WorkspaceCreateRequestSerializer, WorkspaceCreateResponseSerializer, ErrorResponseSerializer
from webapp.limits import WORKSPACE_NAME_MAX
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
from rest_framework.exceptions import PermissionDenied
from webapp.utils.schema_temp import schema_temp_querys
from webapp.utils.auth import get_app_user
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated
from webapp.models import WorkspaceFile
from webapp.serializers import WorkspaceFileSerializer
from rest_framework.parsers import MultiPartParser, FormParser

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

class IsWorkspaceMember(BasePermission):
    def has_permission(self, request, view):
            if not request.user or not request.user.is_authenticated:
                return False

            if request.method == "POST":
                workspace_id = request.data.get("workspace")

                if not workspace_id:
                    return False

                try:
                    app_user = get_app_user(request)
                except Users.DoesNotExist:
                    return False

                return Workspace_member.objects.filter(
                    workspace_id=workspace_id,
                    user=app_user
                ).exists()

            return True

    def has_object_permission(self, request, view, obj):
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False

        return Workspace_member.objects.filter(
            workspace=obj.workspace,
            user=app_user
        ).exists()

class WorkspaceFileViewSet(viewsets.ModelViewSet):
    queryset = WorkspaceFile.objects.all().order_by('-uploaded_at')
    serializer_class = WorkspaceFileSerializer
    permission_classes = [permissions.IsAuthenticated, IsWorkspaceMember]
    parser_classes = [MultiPartParser, FormParser]
    
    def get_queryset(self):
        app_user = get_app_user(self.request)

        workspace_id = self.request.query_params.get('workspace')

        allowed_workspaces = Workspace_member.objects.filter(
            user=app_user
        ).values_list('workspace_id', flat=True)

        qs = WorkspaceFile.objects.filter(
            workspace_id__in=allowed_workspaces
        )

        if workspace_id:
            qs = qs.filter(workspace_id=workspace_id)

        return qs

    def perform_create(self, serializer):
        app_user = get_app_user(self.request)

        workspace_id = self.request.data.get('workspace')
        workspace = Workspace.objects.filter(
            id=workspace_id,
            workspace_members__user=app_user
        ).first()

        if not workspace:
            raise PermissionDenied("You do not have access to this workspace.")

        uploaded_file = self.request.FILES.get('file')

        serializer.save(
            workspace=workspace,
            uploaded_by=app_user,
            original_name=uploaded_file.name
        )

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

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        app_user = instance.user
        workspace = instance.workspace

        for task in Task.objects.filter(project__workspace=workspace, assigned_to=app_user):
            task.assigned_to.remove(app_user)
        Project_member.objects.filter(
            user=app_user,
            project__workspace=workspace
        ).delete()
        if workspace.owner.id == app_user.id:
            admin_member = workspace.enterprise.enterprise_members.filter(role='admin').first()
            workspace.owner = admin_member.user if admin_member else None
            workspace.save(update_fields=["owner"])

        return super().destroy(request, *args, **kwargs)

@extend_schema(
    summary="Create a workspace",
    description="Creates a new workspace within an enterprise. Requires admin or editor role in the enterprise.",
    request=WorkspaceCreateRequestSerializer,
    responses={
        201: WorkspaceCreateResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def workspaceCreate(request):
    name = request.data.get('name')
    enterprise_id = request.data.get('enterprise_id')

    if not name or not enterprise_id:
        return Response({"error": "Invalid Fields."}, status=status.HTTP_400_BAD_REQUEST)

    if len(name.strip()) > WORKSPACE_NAME_MAX:
        return Response({"error": f"Workspace name must be {WORKSPACE_NAME_MAX} characters or less."}, status=status.HTTP_400_BAD_REQUEST)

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