from rest_framework import serializers
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task

class UsersSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Users
        fields = ["id", "workspace", "name", "email", "password", "role"]

class WorkspaceSerializer(serializers.HyperlinkedModelSerializer):
    users = UsersSerializer(many=True, read_only=True)
    
    class Meta:
        model = Workspace
        fields = ["id", "name", "users"]

class RoleSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Role
        fields = ["id", "name"]

class ProjectSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "workspace", "name", "description", "created_at"]

class Project_membershipSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Project_membership
        fields = ["id", "user", "project", "project_role"]

class TaskSerializer(serializers.HyperlinkedModelSerializer): 
    class Meta:
        model = Task
        fields = ["id", "project", "assignee", "reporter", "title", "description", "start_date", "deadline", "status", "created_at", "updated_at"]

class LoginRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class LoginResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()