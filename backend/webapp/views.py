from django.shortcuts import render
from django.http import HttpResponse
from webapp.models import Workspace, Workspace_member, Users, Project, Project_membership, Task
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_membershipSerializer, TaskSerializer
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response


# Create your views here.
def all_user(request):
	every_user = ""
	for item in Users.objects.all():
		every_user += item.name + ", " + item.email + "<br>"
		
	return HttpResponse(every_user)

class UsersViewSet(viewsets.ModelViewSet):
	queryset = Users.objects.all().order_by("id")
	serializer_class = UsersSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'first_name', 'last_name', 'email', 'password', 'workspaces', 'projects', 'projects_owned', 'tasks', 'created_tasks']

class WorkspaceViewSet(viewsets.ModelViewSet):
	queryset = Workspace.objects.all().order_by("id")
	serializer_class = WorkspaceSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'owner', 'projects']

class Workspace_membershipViewSet(viewsets.ModelViewSet):
	queryset = Workspace_member.objects.all().order_by("id")
	serializer_class = Workspace_memberSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'workspace', 'user', 'role', 'joined_at']

class ProjectViewSet(viewsets.ModelViewSet):
	queryset = Project.objects.all().order_by("id")
	serializer_class = ProjectSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'workspace', 'description', 'created_at', 'owner', 'due_date', 'tasks'] 

class Project_membershipViewSet(viewsets.ModelViewSet):
	queryset = Project_membership.objects.all().order_by("id")
	serializer_class = Project_membershipSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'user', 'project', 'role'] 

class TaskViewSet(viewsets.ModelViewSet):
	queryset = Task.objects.all().order_by("id")
	serializer_class = TaskSerializer
	permission_classes = [permissions.IsAuthenticated]
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['id', 'name', 'project', 'assigned_to', 'created_by', 'status', 'description', 'priority', 'due_date', 'updated_at'] 

@api_view(["POST"]) #get creates a url with the password so password visible in browser history. post puts data in request body (hidden)
def login(request):
	email = request.data.get('email')
	password = request.data.get('password')
	try:
		user = Users.objects.get(email=email)
		if check_password(password, user.password):
			user.login_attempts = 0;
			user.save()
			return Response({"success": True, "user": user.email})
		else:
			user.login_attempts += 1
			user.save()
			return Response({"error": user.login_attempts}, status=401)
	except Users.DoesNotExist:
		return Response({"error": "User not found"}, status=404)