from rest_framework import serializers
from webapp.models import Workspace, Users, Project, Project_member, Task, Workspace_member, Enterprise, Enterprise_member, Task_Comments

class UsersSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Users
        fields = ["id", "enterprise", "is_super", "first_name", "last_name", "email", "password", "last_password", "login_attempts", "workspace_owner", "workspaces", 'projects', "projects_owned", "tasks", "created_tasks"]
    
    def to_representation(self, instance):
        data = super().to_representation(instance)
        context = self.context or {}
        action = context.get('action')
        if action in ('create', 'update', 'partial_update'):
            return data
        if context.get('show_all'):
            return data
        result = {
            'id': data.get('id'),
            'first_name': data.get('first_name'),
            'last_name': data.get('last_name'),
            'email': data.get('email'),
            'workspaces': data.get('workspaces'),
        }
        if context.get('workspace_colleague') or context.get('project_colleague'):
            requester_id = context.get('requester_user_id')
            if requester_id:
                result['projects'] = data.get('projects')
            return result
        if context.get('enterprise_colleague'):
            return result
        requester_id = context.get('requester_user_id')
        return {'id': data.get('id'),} ## if necessary change to return id and email

class EnterpriseSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Enterprise
        fields = ["id", "name", "enterprise_members", "enterprise_workspaces"]

class Enterprise_memberSerializer(serializers.HyperlinkedModelSerializer):
    user = UsersSerializer(many=False, read_only=True)
    enterprise = EnterpriseSerializer(many=False, read_only=True)
    class Meta:
        model = Enterprise_member
        fields = ["id", "user", "enterprise", "role"]

class WorkspaceSerializer(serializers.HyperlinkedModelSerializer):
    owner = UsersSerializer(many=False, read_only=True)
    class Meta:
        model = Workspace
        fields = ["id", "enterprise", "name", "owner", "workspace_members", "workspace_projects"]
    def to_representation(self, instance):
        data = super().to_representation(instance)
        context = self.context or {}
        action = context.get('action')
        if action in ('create', 'update', 'partial_update'):
            return data
        if context.get('show_all'):
            return data
        if context.get('workspace_colleague'):
            requester_id = context.get('requester_user_id')
            if requester_id:
                return data
        if context.get('enterprise_colleague'):
            return {
            'id': data.get('id'),
            'name': data.get('name'),
            'owner': data.get('owner'),
            'workspace_members': data.get('workspace_members'),
            'enterprise': data.get('enteprise'),
        }
        return {'id': data.get('id'),}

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
        fields = ["id", "workspace", "name", "description", "project_members","created_at", "due_date"]
    def to_representation(self, instance):
        data = super().to_representation(instance)
        context = self.context or {}
        action = context.get('action')
        if action in ('create', 'update', 'partial_update'):
            return data
        result = {
            'id': data.get('id'),
            'workspace': data.get('workspace'),
            'name': data.get('name'),
            'description': data.get('description'),
        }
        if context.get('show_all') or context.get('project_member'):
            return data
        if context.get('workspace_colleague'):
            requester_id = context.get('requester_user_id')
            if requester_id:
                result['project_members'] = data.get('project_members')
        if context.get('enterprise_colleague'):
            return result
        return {'id': data.get('id'),}

class Project_memberSerializer(serializers.HyperlinkedModelSerializer):
    user = UsersSerializer(many=False, read_only=True)
    project = ProjectSerializer(many=False, read_only=True)
    class Meta:
        model = Project_member
        fields = ["id", "user", "project", "role"]

class TaskSerializer(serializers.HyperlinkedModelSerializer):
    project = ProjectSerializer(many=False, read_only=True)
    assigned_to = UsersSerializer(many=True, read_only=True)
    created_by = UsersSerializer(many=False, read_only = True)
    class Meta:
        model = Task
        fields = ["id", "project", "assigned_to", "created_by", "name", "description", "status", "priority", "created_at", "updated_at", "due_date"]
    def to_representation(self, instance):
        data = super().to_representation(instance)
        context = self.context or {}
        action = context.get('action')
        if action in ('create', 'update', 'partial_update'):
            return data
        result = {
            'id': data.get('id'),
            'project': data.get('project'),
            'name': data.get('name'),
            'description': data.get('description'),
        }
        if context.get('show_all') or context.get('project_member'):
            return data
        if context.get('workspace_member') or context.get('project_member'):
            requester_id = context.get('requester_user_id')
            if requester_id:
                result['created_by'] = data.get('created_by')
                result['assigned_to'] = data.get('assigned_to')
            if context.get('project_member'):
                result['status'] = data.get('status')
                result['priority'] = data.get('priority')
        if context.get('enterprise_member'):
            return result
        return {'id': data.get('id'),}

class Task_CommentsSerializer(serializers.HyperlinkedModelSerializer):
    user = UsersSerializer(many=False, read_only=True)
    task = TaskSerializer(many=False, read_only=True)
    class Meta:
        model = Task_Comments
        fields = ["id", "user", "task", "comment"]
    def to_representation(self, instance):
        data = super().to_representation(instance)
        context = self.context or {}
        action = context.get('action')
        if action in ('create', 'update', 'partial_update'):
            return data
        result = {
            'id': data.get('id'),
            'user': data.get('user'),
            'task': data.get('task'),
            'comment': data.get('comment'),
        }
        if context.get('comments'):
            return result
        return {'id': data.get('id')}

class LoginRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

class LoginResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()

class RegisterRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    first_name = serializers.CharField()
    last_name = serializers.CharField()

class RegisterResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()

class CheckEmailRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()

class CheckEmailResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()

class ResetPasswordRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)

class ResetPasswordResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()

class VerifyCodeRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField()

class VerifyCodeResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()

class ResendCodeRequestSerealizer(serializers.Serializer):
    email = serializers.EmailField()

class ResendCodeResponseSerealizer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.EmailField()