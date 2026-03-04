from rest_framework import serializers
from webapp.models import Workspace, Users, Project, Project_membership, Task, Workspace_member

class UsersSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Users
        fields = ["id", "first_name", "last_name", "email", "password", "login_attempts", "workspaces", 'projects', "projects_owned", "tasks", "created_tasks"]

class WorkspaceSerializer(serializers.HyperlinkedModelSerializer):
    owner = UsersSerializer(many=False, read_only=True)
    class Meta:
        model = Workspace
        fields = ["id", "name", "owner"]

class Workspace_memberSerializer(serializers.HyperlinkedModelSerializer): #to remember this is the relationship of a user in a workspace
    user = UsersSerializer(many=False, read_only=True)
    workspace = WorkspaceSerializer(many=False, read_only=True)

    class Meta:
        model = Workspace_member
        fields = ["workspace", "user", "role", "joined_at"]

class ProjectSerializer(serializers.HyperlinkedModelSerializer):
    workspace = WorkspaceSerializer(many=False, read_only=True)
    class Meta:
        model = Project
        fields = ["id", "workspace", "name", "description", "created_at"]

class Project_membershipSerializer(serializers.HyperlinkedModelSerializer):
    user = UsersSerializer(many=False, read_only=True)
    project = ProjectSerializer(many=False, read_only=True)
    class Meta:
        model = Project_membership
        fields = ["id", "user", "project", "role"]

class TaskSerializer(serializers.HyperlinkedModelSerializer):
    project = ProjectSerializer(many=False, read_only=True)
    assigned_to = UsersSerializer(many=True, read_only=True)
    created_by = UsersSerializer(many=False, read_only = True)
    class Meta:
        model = Task
        fields = ["id", "project", "assigned_to", "created_by", "name", "description", "status", "priority", "created_at", "updated_at", "due_date"]

class LoginRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class LoginResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()