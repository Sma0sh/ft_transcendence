from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerializer, LoginResponseSerializer, ProjectCreateRequestSerializer, ProjectCreateResponseSerializer, ErrorResponseSerializer
from webapp.limits import PROJECT_NAME_MAX
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from webapp.utils.auth import get_app_user
from webapp.utils.validators import validate_due_date
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated

# GET /api/projects/?workspace={workspace_id} → list by workspace
# POST /api/projects/ → create project
# GET /api/projects/{id}/
# PUT /api/projects/{id}/
# DELETE /api/projects/{id}/
# GET /api/projects/{id}/members/
# POST /api/projects/{id}/members/
# DELETE /api/projects/{id}/members/{user_id}/

class CanManageProjects(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True

        project_obj = obj if isinstance(obj, Project) else getattr(obj, 'project', None)

        if project_obj is None:
            return False

        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False
        if app_user.is_super or project_obj.owner == app_user:
            return True
        workspace_owner = Workspace.objects.filter(
            id=project_obj.workspace_id,
            owner=app_user,
        ).exists()
        if workspace_owner:
            return True
        enterprise_admin = Enterprise_member.objects.filter(
            user=app_user,
            role="admin",
            enterprise__enterprise_workspaces__workspace_projects=project_obj
        ).exists()
        workspace_admin = Workspace_member.objects.filter(
            user=app_user,
            role="admin",
            workspace__workspace_projects=project_obj
        ).exists()
        project_admin = Project_member.objects.filter(
            user=app_user,
            role='admin',
            project=project_obj,
        ).exists()
        return enterprise_admin or workspace_admin or project_admin


@schema_temp_querys("Project")
class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all().order_by("id")
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageProjects]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['id', 'name', 'workspace', 'project_members','description', 'created_at', 'owner', 'due_date', 'tasks']

    def perform_create(self, serializer):
        app_user = Users.objects.filter(auth_user=self.request.user).first()
        serializer.save(owner=app_user)

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Project.objects.none()

        app_user = get_app_user(self.request)

        if not app_user:
            return Project.objects.none()

        if app_user.is_super:
            return Project.objects.all()

        is_enterprise_admin = Enterprise_member.objects.filter(
            user=app_user, role='admin'
        ).exists()

        if is_enterprise_admin:
            enterprises = Enterprise_member.objects.filter(
                user=app_user
            ).values_list('enterprise', flat=True)

            workspaces = Workspace.objects.filter(
                enterprise__in=enterprises
            ).distinct()

            return Project.objects.filter(
                workspace__in=workspaces
            ).distinct()

        return Project.objects.filter(
            Q(owner=app_user)
            | Q(project_members__user=app_user)
            | Q(workspace__workspace_members__user=app_user)
            | Q(workspace__owner=app_user)
        ).distinct()
        
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action

        if not self.request.user or not self.request.user.is_authenticated:
            return context

        app_user = get_app_user(self.request)

        if not app_user:
            return context

        context['requester_user_id'] = app_user.id

        if self.action == "list":
            if app_user.is_super or Enterprise_member.objects.filter(
                user=app_user, role='admin'
            ).exists():
                context['show_all'] = True
            else:
                context['project_member'] = True

        if self.action == "retrieve":
            requested_prj_id = self.kwargs.get('pk')

            if not requested_prj_id:
                return context

            try:
                requested_prj = Project.objects.get(id=requested_prj_id)
            except Project.DoesNotExist:
                return context

            workspace_owner_admin = Workspace.objects.filter(
                owner=app_user,
                workspace_projects=requested_prj,
            ).exists()

            if (
                app_user.is_super
                or workspace_owner_admin
                or Project_member.objects.filter(
                    user=app_user, role='admin', project=requested_prj
                ).exists()
            ):
                context['show_all'] = True
            else:
                if Project_member.objects.filter(
                    user=app_user,
                    project=requested_prj
                ).exists():
                    context['project_member'] = True

                elif Workspace_member.objects.filter(
                    user=app_user,
                    workspace__workspace_projects=requested_prj
                ).exists():
                    context['workspace_member'] = True

                elif Workspace.objects.filter(
                    owner=app_user,
                    workspace_projects=requested_prj
                ).exists():
                    context['workspace_member'] = True

                elif Enterprise_member.objects.filter(
                    user=app_user,
                    enterprise__enterprise_workspaces__workspace_projects=requested_prj
                ).exists():
                    context['enterprise_member'] = True

        return context

@schema_temp_querys("Project Member")
class Project_memberViewSet(viewsets.ModelViewSet):
    queryset = Project_member.objects.all().order_by("id")
    serializer_class = Project_memberSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageProjects]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['id', 'user', 'project', 'role'] 

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Project_member.objects.none()

        app_user = get_app_user(self.request)

        if not app_user:
            return Project_member.objects.none()

        if app_user.is_super:
            return Project_member.objects.all().order_by("id")

        user_projects = Project_member.objects.filter(
            user=app_user
        ).values_list('project_id', flat=True)

        workspace_projects = Project.objects.filter(
            Q(workspace__workspace_members__user=app_user)
            | Q(workspace__owner=app_user)
        ).values_list('id', flat=True)

        return Project_member.objects.filter(
            Q(project_id__in=user_projects)
            | Q(project_id__in=workspace_projects)
        ).order_by("id")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action
        context['project_member'] = True

        if self.request.user and self.request.user.is_authenticated:
            try:
                app_user = get_app_user(self.request)
                if app_user:
                    context['requester_user_id'] = app_user.id
            except Users.DoesNotExist:
                pass
        return context

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        app_user = instance.user
        project = instance.project

        for task in project.tasks.filter(assigned_to=app_user):
            task.assigned_to.remove(app_user)

        if project.owner_id == app_user.id:
            new_owner = project.workspace.owner
            if project.workspace and project.workspace.enterprise:
                admin_member = project.workspace.enterprise.enterprise_members.filter(role="admin").first()
                new_owner = admin_member.user if admin_member else None

            project.owner = new_owner
            project.save(update_fields=["owner"])

            if new_owner:
                Project_member.objects.update_or_create(
                    user=new_owner,
                    project=project,
                    defaults={"role": "admin"},
                )
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@extend_schema(
    summary="Create a project",
    description="Creates a new project in the specified workspace. Requires owner or admin role in the workspace.",
    request=ProjectCreateRequestSerializer,
    responses={
        201: ProjectCreateResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def projectCreate(request):
    name = request.data.get('name')
    description = request.data.get('description')
    due_date = request.data.get('dueDate') or request.data.get('due_date')
    workspace_id = request.data.get('workspace_id')

    if not name or not description or not due_date or not workspace_id:
        return Response({"error": "Invalid Fields."}, status=status.HTTP_400_BAD_REQUEST)

    if len(name.strip()) > PROJECT_NAME_MAX:
        return Response({"error": f"Project name must be {PROJECT_NAME_MAX} characters or less."}, status=status.HTTP_400_BAD_REQUEST)

    due_err = validate_due_date(due_date)
    if due_err:
        return Response({"error": due_err}, status=status.HTTP_400_BAD_REQUEST)

    try:
        owner = Users.objects.get(auth_user=request.user)
    except Users.DoesNotExist:
        owner = Users.objects.filter(email=request.user.email).first()
        if owner and owner.auth_user_id is None:
            owner.auth_user = request.user
            owner.save(update_fields=["auth_user"])

    if not owner:
        return Response({"error": "Authenticated user profile not found."}, status=status.HTTP_403_FORBIDDEN)

    workspace = Workspace.objects.filter(id=workspace_id).first()
    if not workspace:
        return Response({"error": "Workspace not found."}, status=status.HTTP_404_NOT_FOUND)

    can_manage_workspace = (
        workspace.owner_id == owner.id
        or owner.is_super 
        or Workspace_member.objects.filter(workspace=workspace, user=owner, role='admin').exists()
        or Enterprise_member.objects.filter(
            user=owner,
            role='admin',
            enterprise=workspace.enterprise,
        ).exists()
    )
    if not can_manage_workspace:
        return Response({"error": "You do not have permission to create projects in this workspace."}, status=status.HTTP_403_FORBIDDEN)

    project = Project.objects.create(
        name=name,
        description=description,
        workspace=workspace,
        owner=owner,
        due_date=due_date,
    )
    Project_member.objects.create(user=owner, project=project, role='admin')
    return Response(
        {
            "success": True,
            "project": {
                "id": project.id,
                "name": project.name,
            },
        },
        status=201,
    )
