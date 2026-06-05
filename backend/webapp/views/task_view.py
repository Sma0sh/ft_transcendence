from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member, Task_Comments, TaskFile
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerializer, LoginResponseSerializer, Task_CommentsSerializer, TaskFileSerializer, TaskCreateRequestSerializer, TaskCreateResponseSerializer, TaskEditRequestSerializer, TaskEditResponseSerializer, UserManageRequestSerializer, UserManageResponseSerializer, NewCommentRequestSerializer, NewCommentResponseSerializer, ErrorResponseSerializer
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
from rest_framework.permissions import BasePermission, IsAuthenticated, SAFE_METHODS
from webapp.utils.auth import get_app_user
from webapp.utils.validators import validate_due_date
from webapp.limits import TASK_NAME_MAX, TASK_COMMENT_MAX
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework_api_key.permissions import HasAPIKey
from rest_framework.exceptions import ValidationError

def task_has_assignee(task, app_user):
    rel = getattr(task, "assigned_to", None)
    if rel is None:
        return False
    if hasattr(rel, "filter"):
        return rel.filter(id=app_user.id).exists()
    return getattr(task, "assigned_to_id", None) == app_user.id

def set_task_assignee(task, app_user_or_none):
    rel = getattr(task, "assigned_to", None)
    if rel is None:
        return
    if hasattr(rel, "set"):
        if app_user_or_none:
            rel.set([app_user_or_none])
        else:
            rel.clear()
        return
    task.assigned_to = app_user_or_none
    task.save(update_fields=["assigned_to"])

class CanManageTasks(BasePermission):
	def has_object_permission(self, request, view, obj):
		if request.method in SAFE_METHODS:
			return True
		task_obj = obj if isinstance(obj, Task) else None
		if task_obj is None:
			return False
		try:
			app_user = get_app_user(request)
		except Users.DoesNotExist:
			return False
		if app_user.is_super or task_obj.assigned_to.filter(id=app_user.id).exists() or task_obj.created_by == app_user:
			return True
		enterprise_admin = Enterprise_member.objects.filter(
			user=app_user,
			role="admin",
			enterprise__enterprise_workspaces__workspace_projects__tasks=task_obj
		).exists()
		workspace_admin = Workspace_member.objects.filter(
			user=app_user,
			role="admin",
			workspace__workspace_projects__tasks=task_obj
		).exists()
		project_admin = Project_member.objects.filter(
			user=app_user,
			role='admin',
			project=task_obj.project,
		).exists()
		return enterprise_admin or workspace_admin or project_admin

class CanManageTaskComments(BasePermission):
	def has_permission(self, request, view):
		if HasAPIKey().has_permission(request, view):
			return True
		return bool(request.user and request.user.is_authenticated)

	def has_object_permission(self, request, view, obj):
		if request.method in SAFE_METHODS:
			return True

		if HasAPIKey().has_permission(request, view):
			return True

		try:
			app_user = get_app_user(request)
		except Users.DoesNotExist:
			return False

		if app_user is None:
			return False

		task_obj = obj.task

		if app_user.is_super or \
		task_obj.assigned_to.filter(id=app_user.id).exists() or \
		task_obj.created_by == app_user:
			return True

		return (
			Enterprise_member.objects.filter(
				user=app_user, role="admin",
				enterprise__enterprise_workspaces__workspace_projects__tasks=task_obj
			).exists()
			or Workspace_member.objects.filter(
				user=app_user, role="admin",
				workspace__workspace_projects__tasks=task_obj
			).exists()
			or Project_member.objects.filter(
				user=app_user, role="admin",
				project=task_obj.project
			).exists()
		)

class IsTaskMember(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method == "POST":
            task_id = request.data.get("task")
            if not task_id:
                return False
            try:
                app_user = get_app_user(request)
            except Users.DoesNotExist:
                return False
            return (
                Task.objects.filter(
                    id=task_id,
                ).filter(
                    Q(created_by=app_user)
                    | Q(assigned_to=app_user)
                    | Q(project__project_members__user=app_user)
                ).exists()
            )
        return True

    def has_object_permission(self, request, view, obj):
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False
        return (
            obj.task.created_by == app_user
            or task_has_assignee(obj.task, app_user)
            or Project_member.objects.filter(
                user=app_user,
                project=obj.task.project
            ).exists()
            # or Workspace_member.objects.filter(
            #     user=app_user,
            #     workspace=obj.task.project.workspace
            # ).exists()
        )

class TaskFileViewSet(viewsets.ModelViewSet):
    queryset = TaskFile.objects.all().order_by('-uploaded_at')
    serializer_class = TaskFileSerializer
    permission_classes = [
        permissions.IsAuthenticated,
        IsTaskMember
    ]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        app_user = get_app_user(self.request)
        task_id = self.request.query_params.get('task')
        allowed_tasks = Task.objects.filter(
            Q(created_by=app_user)
            | Q(assigned_to=app_user)
            | Q(project__project_members__user=app_user)
            # | Q(project__workspace__workspace_members__user=app_user)
            # | Q(project__workspace__enterprise__enterprise_members__user=app_user)
        ).distinct().values_list('id', flat=True)
        qs = TaskFile.objects.filter(
            task_id__in=allowed_tasks
        )
        if task_id:
            qs = qs.filter(task_id=task_id)
        return qs

    def perform_create(self, serializer):
        app_user = get_app_user(self.request)
        task_id = self.request.data.get('task')
        task = Task.objects.get(id=task_id)
        uploaded_file = self.request.FILES.get('file')
        serializer.save(
            task=task,
            uploaded_by=app_user,
            original_name=uploaded_file.name
        )

@schema_temp_querys("Task")
class TaskViewSet(viewsets.ModelViewSet):
	queryset = Task.objects.all().order_by("id")
	serializer_class = TaskSerializer
	permission_classes = [CanManageTasks]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'project', 'assigned_to', 'created_by', 'status', 'description', 'priority', 'due_date', 'updated_at'] 
	def get_queryset(self):
		if not self.request.user or not self.request.user.is_authenticated:
			return Task.objects.none()

		app_user = Users.objects.filter(auth_user=self.request.user).first()

		if not app_user:
			return Task.objects.none()

		if app_user.is_super:
			return Task.objects.all()

		return Task.objects.filter(
			Q(created_by=app_user)
			| Q(assigned_to=app_user)
			| Q(project__project_members__user=app_user)
			# | Q(project__workspace__workspace_members__user=app_user)
			# | Q(project__workspace__enterprise__enterprise_members__user=app_user)
		).distinct()
			
	def get_serializer_context(self):
		context = super().get_serializer_context()
		context['action'] = self.action
		if not self.request.user or not self.request.user.is_authenticated:
			return context
		try:
			app_user = Users.objects.filter(auth_user=self.request.user).first()
		except Users.DoesNotExist:
			return context
		if self.action == "list":
			if app_user.is_super or Enterprise_member.objects.filter(user=app_user, role='admin').exists():
				context['show_all'] = True
			else:
				context['project_member'] = True
		context['requester_user_id'] = app_user.id
		if self.action == 'retrieve':
			requested_task_id = self.kwargs.get('pk')
			if requested_task_id:
				try:
					requested_task = Task.objects.get(id=requested_task_id)
				except Task.DoesNotExist:
					return context
				if app_user.is_super or Project_member.objects.filter(user=app_user, role='admin', project=requested_task.project).exists():
					context['show_all'] = True
				else:
					same_prj = Project_member.objects.filter(
						user=app_user,
						project=requested_task.project
					).exists()
					same_wsp = Workspace_member.objects.filter(
						user=app_user,
						workspace__workspace_projects__tasks=requested_task
					).exists()
					same_ent = Enterprise_member.objects.filter(
						user=app_user,
						enterprise__enterprise_workspaces__workspace_projects__tasks=requested_task
					).exists()
					if same_prj:
						context['project_member'] = True
					elif same_wsp:
						context['workspace_member'] = True
					elif same_ent:
						context['enterprise_member'] = True
				context['requester_user_id'] = app_user.id
		return context

#1 a way to add taks and vizualize
@schema_temp_querys("Task Comments")
class Task_CommentsViewSet(viewsets.ModelViewSet):
	queryset = Task_Comments.objects.all().order_by("id")
	serializer_class = Task_CommentsSerializer
	permission_classes = [CanManageTaskComments | HasAPIKey]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'user', 'task', 'comment']

	def get_queryset(self):
		if not self.request.user or not self.request.user.is_authenticated:
			if HasAPIKey().has_permission(self.request, self):
				return Task_Comments.objects.all()
			return Task_Comments.objects.none()

		app_user = Users.objects.filter(auth_user=self.request.user).first()
		if not app_user:
			return Task_Comments.objects.none()

		if app_user.is_super:
			return Task_Comments.objects.all()

		return Task_Comments.objects.filter(
			Q(task__created_by=app_user)
			| Q(task__assigned_to=app_user)
			| Q(task__project__project_members__user=app_user)
			| Q(task__project__workspace__workspace_members__user=app_user)
			| Q(task__project__workspace__enterprise__enterprise_members__user=app_user)
		).distinct()

	def get_serializer_context(self):
		context = super().get_serializer_context()

		# API key requests get full read context
		if not self.request.user or not self.request.user.is_authenticated:
			context['show_all'] = True  # or whatever level of detail is appropriate
			return context

		app_user = Users.objects.filter(auth_user=self.request.user).first()
		if not app_user:
			return context

		context['requester_user_id'] = app_user.id

		if self.action == "list":
			if app_user.is_super or Enterprise_member.objects.filter(user=app_user, role='admin').exists():
				context['show_all'] = True
			else:
				context['project_member'] = True

		return context
	
	def perform_create(self, serializer):
		if HasAPIKey().has_permission(self.request, self):
			try:
				api_user = Users.objects.get(email='ApiTroll')
			except Users.DoesNotExist:
				raise ValidationError("API bot user not configured. Contact the system administrator.")
			serializer.save(user=api_user)
		else:
			app_user = Users.objects.filter(auth_user=self.request.user).first()
			serializer.save(user=app_user)

#criaçao of task
@extend_schema(
    summary="Create a task",
    description="Creates a new task in the specified project and assigns it to the creator.",
    request=TaskCreateRequestSerializer,
    responses={
        201: TaskCreateResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def taskCreate(request):
	task_name =  request.data.get('name')
	description =  request.data.get('description')
	priority =  request.data.get('priority')
	due_date = request.data.get('dueDate')
	project_id = request.data.get('project_id')

	if not task_name or not description or not priority or not due_date or not project_id:
		return Response({"error": "Invalid Fields."}, status=400)

	if len(task_name.strip()) > TASK_NAME_MAX:
		return Response({"error": f"Task name must be {TASK_NAME_MAX} characters or less."}, status=400)

	due_err = validate_due_date(due_date)
	if due_err:
		return Response({"error": due_err}, status=400)

	app_user = get_app_user(request)
	if not app_user:
		return Response({"error": "User not found."}, status=404)

	try:
		project = Project.objects.get(id=project_id)
	except Project.DoesNotExist:
		return Response({"error": "Project not found."}, status=404)

	has_access = (
		app_user.is_super
		or Project_member.objects.filter(user=app_user, project=project).exists()
		or Workspace_member.objects.filter(user=app_user, workspace=project.workspace).exists()
		# or Enterprise_member.objects.filter(user=app_user, enterprise__enterprise_workspaces=project.workspace).exists()
	)
	if not has_access:
		return Response({"error": "Permission denied."}, status=403)

	task = Task.objects.create(name=task_name, description=description, priority=priority, project=project, created_by=app_user, status='todo', due_date=due_date)
	set_task_assignee(task, app_user)

	return Response(
		{
			"success": True,
			"user":
			{
				"email": app_user.email
			},
			"task":
			{
				"name": task.name,
			}
		}, status=201
	)

#edit of task
@extend_schema(
    summary="Edit a task",
    description="Updates an existing task's fields. Requires task creator, assignee, or admin role.",
    request=TaskEditRequestSerializer,
    responses={
        201: TaskEditResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def taskEdit(request):
	task_id = request.data.get('id')
	task_name =  request.data.get('name')
	description =  request.data.get('description')
	priority =  request.data.get('priority')
	due_date = request.data.get('dueDate')
	status = request.data.get('status')

	if not task_id or not task_name or not description or not priority or not due_date or not status:
		return Response({"error": "Invalid Fields."}, status=400)

	if len(task_name.strip()) > TASK_NAME_MAX:
		return Response({"error": f"Task name must be {TASK_NAME_MAX} characters or less."}, status=400)

	app_user = get_app_user(request)
	if not app_user:
		return Response({"error": "User not found."}, status=404)

	try:
		task = Task.objects.get(id=task_id)
	except Task.DoesNotExist:
		return Response({"error": "Task not found."}, status=404)

	can_edit = (
		app_user.is_super
		or task.created_by == app_user
		or task_has_assignee(task, app_user)
		or Enterprise_member.objects.filter(user=app_user, role="admin", enterprise__enterprise_workspaces__workspace_projects__tasks=task).exists()
		or Workspace_member.objects.filter(user=app_user, role="admin", workspace__workspace_projects__tasks=task).exists()
		or Project_member.objects.filter(user=app_user, role='admin', project=task.project).exists()
	)
	if not can_edit:
		return Response({"error": "Permission denied."}, status=403)

	due_err = validate_due_date(due_date, current=task.due_date)
	if due_err:
		return Response({"error": due_err}, status=400)

	task.name = task_name
	task.description = description
	task.priority = priority
	task.due_date = due_date
	task.status = status
	task.save()

	return Response(
		{
			"success": True,
			"task":
			{
				"name": task.name,
			}
		}, status=201
	)

#user manegment
@extend_schema(
    summary="Assign or unassign a task",
    description="Assigns a project member to a task, or clears the assignee if no user ID is provided.",
    request=UserManageRequestSerializer,
    responses={
        201: UserManageResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def userManage(request):
	task_id = request.data.get('id')
	new_taskMemberId = request.data.get('taskMemberId')

	if not task_id:
		return Response({"error": "Invalid Fields."}, status=400)

	app_user = get_app_user(request)
	if not app_user:
		return Response({"error": "User not found."}, status=404)

	try:
		task = Task.objects.get(id=task_id)
	except Task.DoesNotExist:
		return Response({"error": "Task not found."}, status=404)

	can_manage = (
		app_user.is_super
		or task.created_by == app_user
		or Enterprise_member.objects.filter(user=app_user, role="admin", enterprise__enterprise_workspaces__workspace_projects__tasks=task).exists()
		or Workspace_member.objects.filter(user=app_user, role="admin", workspace__workspace_projects__tasks=task).exists()
		or Project_member.objects.filter(user=app_user, role='admin', project=task.project).exists()
	)
	if not can_manage:
		return Response({"error": "Permission denied."}, status=403)

	if new_taskMemberId:
	    try:
	        new_user = Users.objects.get(id=new_taskMemberId)
	    except Users.DoesNotExist:
	        return Response({"error": "User not found."}, status=404)

	    is_project_member = Project_member.objects.filter(user=new_user, project=task.project).exists()
	    if not (new_user.is_super or is_project_member or task.created_by == new_user):
	        return Response({"error": "User is not part of the project."}, status=400)

	    set_task_assignee(task, new_user)
	else:
	    set_task_assignee(task, None)

	return Response(
		{
			"success": True,
			"task":
			{
				"name": task.name,
			}
		}, status=201
	)

#new comment
@extend_schema(
    summary="Add a comment to a task",
    description="Creates a new comment on a task. User must be the creator, assignee, or a project member.",
    request=NewCommentRequestSerializer,
    responses={
        201: NewCommentResponseSerializer,
        400: ErrorResponseSerializer,
        403: ErrorResponseSerializer,
        404: ErrorResponseSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def newComment(request):
	task_id = request.data.get('taskId')
	comment = request.data.get('comment')

	if not task_id or not comment:
		return Response({"error": "Invalid Fields."}, status=400)

	if len(comment.strip()) > TASK_COMMENT_MAX:
		return Response({"error": f"Comment must be {TASK_COMMENT_MAX} characters or less."}, status=400)

	app_user = get_app_user(request)
	if not app_user:
		return Response({"error": "User not found."}, status=404)

	try:
		task = Task.objects.get(id=task_id)
	except Task.DoesNotExist:
		return Response({"error": "Task not found."}, status=404)

	has_access = (
		app_user.is_super
		or task.created_by == app_user
		or task_has_assignee(task, app_user)
		or Project_member.objects.filter(user=app_user, project=task.project).exists()
	)
	if not has_access:
		return Response({"error": "Permission denied."}, status=403)

	new_comment_obj = Task_Comments.objects.create(user=app_user, task=task, comment=comment)

	return Response(
		{
			"success": True,
			"task_comment":
			{
				"user": app_user.email,
				"coment": new_comment_obj.comment
			}
		}, status=201
	)