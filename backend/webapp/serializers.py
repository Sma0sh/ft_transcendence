from rest_framework import serializers
from webapp.models import Workspace, Users, Project, Project_membership, Task, Workspace_member, Enterprise, Enterprise_member

class UsersSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Users
        fields = ["id", "enterprise", "is_super", "first_name", "last_name", "email", "password", "login_attempts", "workspace_owner", "workspaces", 'projects', "projects_owned", "tasks", "created_tasks"]


class EnterpriseSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Enterprise
        fields = ["id", "name", "enterprise_members", "enterprise_workspaces"]

class Enterprise_membershipSerializer(serializers.HyperlinkedModelSerializer):
    user = UsersSerializer(many=False, read_only=True)
    enterprise = EnterpriseSerializer(many=False, read_only=True)
    class Meta:
        model = Enterprise_member
        fields = ["id", "user", "enterprise", "role"]

class WorkspaceSerializer(serializers.HyperlinkedModelSerializer):
    owner = UsersSerializer(many=False, read_only=True)
    class Meta:
        model = Workspace
        fields = ["id", "enterprise", "name", "owner", "members", "projects"]

class Workspace_memberSerializer(serializers.HyperlinkedModelSerializer): #to remember this is the relationship of a user in a workspace
    user = UsersSerializer(many=False, read_only=True)
    workspace = WorkspaceSerializer(many=False, read_only=True)

    class Meta:
        model = Workspace_member
        fields = ["id", "workspace", "user", "role", "joined_at"]

class ProjectSerializer(serializers.HyperlinkedModelSerializer):
    workspace = WorkspaceSerializer(many=False, read_only=True)
    class Meta:
        model = Project
        fields = ["id", "workspace", "name", "description", "created_at", "due_date"]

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

class RegisterRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField()
    last_name = serializers.CharField()

class RegisterResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()