from rest_framework import serializers
from webapp.models import Workspace, Users, Project, Project_member, Task, Workspace_member, Enterprise, Enterprise_member, Task_Comments, WorkspaceFile, TaskFile, Chat, Message
from webapp.limits import PROFILE_PICTURE_MAX_MB, FILE_MAX_MB
from django.contrib.auth import get_user_model

class UsersSerializer(serializers.HyperlinkedModelSerializer):
	profile_picture = serializers.SerializerMethodField()
	class Meta:
		model = Users
		# NOTE: password, last_password, and login_attempts intentionally excluded
		# to prevent leaking sensitive data in API responses.
		fields = ["id", "enterprise", "is_super", 
				"first_name", "last_name", "email", 
				"workspace_owner", "workspaces", 'projects', 
				"projects_owned", "tasks", "created_tasks", "profile_picture", "friends"]

	def validate(self, attrs):
		request = self.context.get("request")

		if request and request.FILES.get("profile_picture"):
			file = request.FILES["profile_picture"]

			allowed_types = ["image/jpeg", "image/png"]

			if file.content_type not in allowed_types:
				raise serializers.ValidationError({
					"profile_picture": "Only PNG and JPEG images are allowed."
				})

			if file.size > PROFILE_PICTURE_MAX_MB * 1024 * 1024:
				raise serializers.ValidationError({
					"profile_picture": f"Image size must be under {PROFILE_PICTURE_MAX_MB}MB."
			})
		return attrs

	def get_profile_picture(self, obj):
		request = self.context.get("request")

		if obj.profile_picture_file:
			url = obj.profile_picture_file.url
			return request.build_absolute_uri(url) if request else url

		if obj.profile_picture:
			return obj.profile_picture

		return None

	def update(self, instance, validated_data):
		request = self.context.get("request")

		remove_picture = request.data.get("remove_profile_picture") == "true"
		file = request.FILES.get("profile_picture") if request else None

		if remove_picture:
			instance.profile_picture_file = None
			instance.profile_picture = None

		elif file:
			instance.profile_picture_file = file
			instance.profile_picture = None

		validated_data.pop("profile_picture", None)

		for attr, value in validated_data.items():
			setattr(instance, attr, value)

		instance.save()
		return instance

	def to_representation(self, instance):
		data = super().to_representation(instance)
		request = self.context.get('request')
		if instance.profile_picture_file:
			url = instance.profile_picture_file.url
			data['profile_picture'] = request.build_absolute_uri(url) if request else url
		elif instance.profile_picture:
			data['profile_picture'] = instance.profile_picture
		else:
			data['profile_picture'] = None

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
			'profile_picture': data.get('profile_picture'),
		}
		if context.get('workspace_member') or context.get('project_member'):
			requester_id = context.get('requester_user_id')
			if requester_id:
				result['projects'] = data.get('projects')
			return result
		if context.get('enterprise_member'):
			return result
		requester_id = context.get('requester_user_id')
		return {
			'id': data.get('id'),
			'profile_picture': data.get('profile_picture'),
		} ## if necessary change to return id and email

class FileUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = Users
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'profile_picture',
        ]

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
	owner_id = serializers.PrimaryKeyRelatedField(
		queryset=Users.objects.all(),
		source='owner',
		write_only=True,
		required=False,
	)
	class Meta:
		model = Workspace
		fields = ["id", "enterprise", "name", "owner", "owner_id", "workspace_members", "workspace_projects"]
	def to_representation(self, instance):
		data = super().to_representation(instance)
		context = self.context or {}
		action = context.get('action')
		if action in ('create', 'update', 'partial_update'):
			return data
		if context.get('show_all') or context.get('workspace_member'):
			return data
		if context.get('workspace_member'):
			requester_id = context.get('requester_user_id')
			if requester_id:
				return data
		if context.get('enterprise_member'):
			return {
			'id': data.get('id'),
			'name': data.get('name'),
			'owner': data.get('owner'),
			'workspace_members': data.get('workspace_members'),
			'enterprise': data.get('enterprise'),
		}
		return {'id': data.get('id'),}

class Workspace_memberSerializer(serializers.HyperlinkedModelSerializer): #to remember this is the relationship of a user in a workspace
	user = UsersSerializer(many=False, read_only=True)
	workspace = WorkspaceSerializer(many=False, read_only=True)
	workspace_id = serializers.PrimaryKeyRelatedField(
		queryset=Workspace.objects.all(),
		source='workspace',
		write_only=True,
		required=True,
	)
	user_id = serializers.PrimaryKeyRelatedField(
		queryset=Users.objects.all(),
		source='user',
		write_only=True,
		required=True,
	)

	class Meta:
		model = Workspace_member
		fields = ["id", "workspace", "workspace_id", "user", "user_id", "role", "joined_at"]

class WorkspaceFileSerializer(serializers.ModelSerializer):
    uploaded_by = FileUserSerializer(read_only=True)

    class Meta:
        model = WorkspaceFile
        fields = [
            'id',
            'workspace',
            'uploaded_by',
            'file',
            'original_name',
            'uploaded_at'
        ]

        read_only_fields = [
            'uploaded_by',
            'original_name',
            'uploaded_at'
        ]

    def validate_file(self, value):
        if value.size > FILE_MAX_MB * 1024 * 1024:
            raise serializers.ValidationError(
                f"File size must be under {FILE_MAX_MB}MB."
            )

        allowed_types = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "text/plain",
            "application/zip",
        ]

        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                "Unsupported file type."
            )

        return value

class ProjectSerializer(serializers.HyperlinkedModelSerializer):
	workspace = WorkspaceSerializer(many=False, read_only=True)
	owner = UsersSerializer(many=False, read_only=True)
	# workspace_id = serializers.PrimaryKeyRelatedField(
	# 	queryset=Workspace.objects.all(),
	# 	source='workspace',
	# 	write_only=True,
	# 	required=True,
	# )
	project_members = serializers.PrimaryKeyRelatedField(many=True, read_only=True)
	class Meta:
		model = Project
		fields = ["id", "workspace", "name", "description", "owner", "project_members","created_at", "due_date"]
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
			'owner': data.get('owner'),
			'created_at': data.get('created_at'),
			'due_date': data.get('due_date'),
		}
		if context.get('show_all') or context.get('project_member'):
			return data
		if context.get('workspace_member'):
			requester_id = context.get('requester_user_id')
			if requester_id:
				result['project_members'] = data.get('project_members')
			return result
		if context.get('enterprise_member'):
			return result
		return {'id': data.get('id'),}

class Project_memberSerializer(serializers.HyperlinkedModelSerializer):
	user = UsersSerializer(many=False, read_only=True)
	project = ProjectSerializer(many=False, read_only=True)
	user_id = serializers.PrimaryKeyRelatedField(
		queryset=Users.objects.all(),
		source='user',
		write_only=True,
		required=True,
	)
	project_id = serializers.PrimaryKeyRelatedField(
		queryset=Project.objects.all(),
		source='project',
		write_only=True,
		required=True,
	)
	class Meta:
		model = Project_member
		fields = ["id", "user", "user_id", "project", "project_id", "role"]

class TaskSerializer(serializers.HyperlinkedModelSerializer):
	project = ProjectSerializer(many=False, read_only=True)
	assigned_to = UsersSerializer(many=True, read_only=True)
	created_by = UsersSerializer(many=False, read_only = True)
	project_id = serializers.PrimaryKeyRelatedField(
		queryset=Project.objects.all(),
		source='project',
		write_only=True,
		required=False,
	)
	assigned_to_ids = serializers.PrimaryKeyRelatedField(
		queryset=Users.objects.all(),
		source='assigned_to',
		many=False,
		write_only=True,
		required=False,
	)
	created_by_id = serializers.PrimaryKeyRelatedField(
		queryset=Users.objects.all(),
		source='created_by',
		write_only=True,
		required=False,
	)
	class Meta:
		model = Task
		fields = ["id", "project", "project_id", "assigned_to", "assigned_to_ids", "created_by", "created_by_id", "name", "description", "status", "priority", "created_at", "updated_at", "due_date"]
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
		if context.get('requester_user_id'):
			return result
		return {'id': data.get('id'),}

class TaskFileSerializer(serializers.ModelSerializer):
    uploaded_by = FileUserSerializer(read_only=True)

    class Meta:
        model = TaskFile

        fields = [
            'id',
            'task',
            'uploaded_by',
            'file',
            'original_name',
            'uploaded_at'
        ]

        read_only_fields = [
            'uploaded_by',
            'original_name',
            'uploaded_at'
        ]

    def validate_file(self, value):
        if value.size > FILE_MAX_MB * 1024 * 1024:
            raise serializers.ValidationError(
                f"File size must be under {FILE_MAX_MB}MB."
            )

        allowed_types = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "text/plain",
            "application/zip",
        ]

        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                "Unsupported file type."
            )

        return value

class Task_CommentsSerializer(serializers.HyperlinkedModelSerializer):
	user = UsersSerializer(many=False, read_only=True)
	task = TaskSerializer(many=False, read_only=True)
	task_id = serializers.PrimaryKeyRelatedField(  # ← add this
		queryset=Task.objects.all(),
		source='task',
		write_only=True,
		required=True,
	)

	class Meta:
		model = Task_Comments
		fields = ["id", "user", "task", "task_id", "comment"]
		
	def to_representation(self, instance):
		data = super().to_representation(instance)
		context = self.context or {}

		result = {
			"id": data.get("id"),
			"comment": data.get("comment"),
		}

		if context.get('show_all'):
			return data

		if context.get('project_member') or context.get('workspace_member'):
			result["user"] = data.get("user")

		if context.get('show_all'):
			result["task"] = data.get("task")

		return result

class MessageSerializer(serializers.ModelSerializer):
    sender = FileUserSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'chat', 'sender', 'content', 'sent_at']
        read_only_fields = ['id', 'sender', 'sent_at']

class ChatSerializer(serializers.ModelSerializer):
    other_user = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Chat
        fields = ['id', 'other_user', 'last_message', 'created_at']

    def get_other_user(self, obj):
        request = self.context.get('request')
        if not request:
            return None
        try:
            me = Users.objects.get(auth_user=request.user)
            other = obj.members.exclude(id=me.id).first()
            if other:
                return {'id': other.id, 'first_name': other.first_name, 'last_name': other.last_name}
        except Users.DoesNotExist:
            pass
        return None

    def get_last_message(self, obj):
        msg = obj.messages.order_by('-sent_at').first()
        if msg:
            return {'content': msg.content, 'sent_at': str(msg.sent_at)}
        return None

class ErrorResponseSerializer(serializers.Serializer):
	error = serializers.CharField()

#login doc
class LoginRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()
	password = serializers.CharField(write_only=True)

class LoginResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	requires_2fa = serializers.BooleanField()
	email = serializers.EmailField()

#2factor doc
class VerifyLoginCodeRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()
	code = serializers.CharField(write_only=True)

class VerifyLoginCodeUserSerializer(serializers.Serializer):
	id = serializers.IntegerField()
	email = serializers.EmailField()
	first_name = serializers.CharField()
	last_name = serializers.CharField()

class VerifyLoginCodeResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	token = serializers.CharField()
	refresh = serializers.CharField()
	is_seted = serializers.BooleanField()
	user = VerifyLoginCodeUserSerializer()

class RegisterRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()
	password = serializers.CharField(write_only=True)
	password_confirm = serializers.CharField(write_only=True)
	first_name = serializers.CharField()
	last_name = serializers.CharField()

class RegisterResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	user = serializers.EmailField()

class CheckEmailRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()

class CheckEmailResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	user = serializers.EmailField()

class ResetPasswordRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()
	password = serializers.CharField(write_only=True)
	password_confirm = serializers.CharField(write_only=True)

class ResetPasswordResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	user = serializers.EmailField()

class VerifyCodeRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()
	code = serializers.CharField()

class VerifyCodeResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	user = serializers.EmailField()

class ResendCodeRequestSerializer(serializers.Serializer):
	email = serializers.EmailField()

class ResendCodeResponseSerializer(serializers.Serializer):
	success = serializers.BooleanField()
	user = serializers.EmailField()

User = get_user_model()

class GoogleUserSerializer(serializers.ModelSerializer):
	class Meta:
		model = User
		fields = ["id", "email", "first_name", "last_name"]

# google login doc
class GoogleLoginRequestSerializer(serializers.Serializer):
    token = serializers.CharField()

class GoogleLoginUserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    email = serializers.EmailField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()

class GoogleLoginResponseSerializer(serializers.Serializer):
    is_seted = serializers.BooleanField()
    user = GoogleLoginUserSerializer()
    token = serializers.CharField()
    refresh = serializers.CharField()

# chat doc
class ChatsPostRequestSerializer(serializers.Serializer):
    other_user_id = serializers.IntegerField()

class SendMessageRequestSerializer(serializers.Serializer):
    chat_id = serializers.IntegerField()
    content = serializers.CharField()

# workspace create doc
class WorkspaceCreateRequestSerializer(serializers.Serializer):
    name = serializers.CharField()
    enterprise_id = serializers.IntegerField()

class WorkspaceCreateResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    workspace = serializers.DictField()

# project create doc
class ProjectCreateRequestSerializer(serializers.Serializer):
    name = serializers.CharField()
    description = serializers.CharField()
    due_date = serializers.DateField()
    workspace_id = serializers.IntegerField()

class ProjectCreateResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    project = serializers.DictField()

# setup enterprise doc
class SetupEnterpriseRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()
    name = serializers.CharField()

class SetupEnterpriseResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.DictField()

# invite code doc
class InvCodeCreateRequestSerializer(serializers.Serializer):
    name = serializers.CharField()
    email = serializers.EmailField()

class InvCodeCreateResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    inv_code = serializers.CharField()
    enterprise = serializers.CharField()
    user_info = serializers.CharField()

class InvCodeVerifyRequestSerializer(serializers.Serializer):
    code = serializers.CharField()

class InvCodeVerifyResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    email = serializers.EmailField()
    code = serializers.CharField()
    enterprise = serializers.CharField()

# task doc
class TaskCreateRequestSerializer(serializers.Serializer):
    name = serializers.CharField()
    description = serializers.CharField()
    priority = serializers.CharField()
    dueDate = serializers.DateField()
    project_id = serializers.IntegerField()

class TaskCreateResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    user = serializers.DictField()
    task = serializers.DictField()

class TaskEditRequestSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    description = serializers.CharField()
    priority = serializers.CharField()
    dueDate = serializers.DateField()
    status = serializers.CharField()

class TaskEditResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    task = serializers.DictField()

class UserManageRequestSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    taskMemberId = serializers.IntegerField(required=False, allow_null=True)

class UserManageResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    task = serializers.DictField()

class NewCommentRequestSerializer(serializers.Serializer):
    taskId = serializers.IntegerField()
    comment = serializers.CharField()

class NewCommentResponseSerializer(serializers.Serializer):
    success = serializers.BooleanField()
    task_comment = serializers.DictField()
