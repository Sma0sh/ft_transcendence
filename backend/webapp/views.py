from django.shortcuts import render
from django.http import HttpResponse
from rest_framework import permissions, viewsets
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task
from webapp.serializers import WorkspaceSerializer, RoleSerializer, UsersSerializer, ProjectSerializer, Project_membershipSerializer, TaskSerializer

# Create your views here.
def all_user(request):
	every_user = ""
	for item in Users.objects.all():
		every_user += item.name + ", " + item.email + "<br>"
		
	return HttpResponse(every_user)

class WorkspaceViewSet(viewsets.ModelViewSet):
	queryset = Workspace.objects.all().order_by("id")
	serializer_class = WorkspaceSerializer
	permission_classes = [permissions.IsAuthenticated]

class RoleViewSet(viewsets.ModelViewSet):
	queryset = Role.objects.all().order_by("id")
	serializer_class = RoleSerializer
	permission_classes = [permissions.IsAuthenticated]

class UsersViewSet(viewsets.ModelViewSet):
	queryset = Users.objects.all().order_by("id")
	serializer_class = UsersSerializer
	permission_classes = [permissions.IsAuthenticated]

class ProjectViewSet(viewsets.ModelViewSet):
	queryset = Project.objects.all().order_by("id")
	serializer_class = ProjectSerializer
	permission_classes = [permissions.IsAuthenticated]

class Project_membershipViewSet(viewsets.ModelViewSet):
	queryset = Project_membership.objects.all().order_by("id")
	serializer_class = Project_membershipSerializer
	permission_classes = [permissions.IsAuthenticated]

class TaskViewSet(viewsets.ModelViewSet):
	queryset = Task.objects.all().order_by("id")
	serializer_class = TaskSerializer
	permission_classes = [permissions.IsAuthenticated]
	