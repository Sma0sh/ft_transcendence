from django.db import models
from django.contrib.auth.models import User
from webapp.limits import FIRST_NAME_MAX, LAST_NAME_MAX, ENTERPRISE_NAME_MAX, WORKSPACE_NAME_MAX, PROJECT_NAME_MAX, TASK_NAME_MAX

# Create your models here.

class Users(models.Model):
    auth_user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='app_profile')
    first_name = models.CharField(max_length=FIRST_NAME_MAX, null=False, default='nonexisting')
    last_name = models.CharField(max_length=LAST_NAME_MAX, null=False, default='nonexisting')
    email = models.CharField(max_length=255,unique=True, null=False, default='nonexisting')
    password = models.CharField(max_length=128, null=True, blank=True)  # null for no password
    last_password = models.CharField(max_length=128, null=True, blank=True)
    is_super = models.BooleanField(null=False, default=False) # super access
    profile_picture = models.URLField(null=True, blank=True) #Google images
    profile_picture_file = models.ImageField(upload_to='profile_pics/', null=True, blank=True)
    # For OAuth users (login with Google, intra42...)
    oauth_provider = models.CharField(max_length=20, null=True, blank=True)
    oauth_id = models.CharField(max_length=100, null=True, blank=True)
    login_attempts = models.IntegerField(default=0)
    is_google_user = models.BooleanField(default=False)
    # role = models.CharField(max_length=20, choices=[('admin', 'Admin'), ('member', 'Member')], default='member')
    friends = models.ManyToManyField(
        "self",
        blank=True,
    )

    def delete(self, *args, **kwargs):

        for task in self.tasks.all():
            task.assigned_to.remove(self)

        for workspace in self.workspace_owner.all():
            admin_member = workspace.enterprise.enterprise_members.filter(role="admin").first()
            workspace.owner = admin_member.user if admin_member else None
            workspace.save(update_fields=["owner"])
            Workspace_member.objects.update_or_create(
                user=workspace.owner,
                workspace=workspace,
                defaults={"role": "admin"},
            )

        for project in self.projects_owned.all():
            new_owner = None
            if project.workspace and project.workspace.owner_id:
                new_owner = project.workspace.owner
            elif project.workspace and project.workspace.enterprise:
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

        return super().delete(*args, **kwargs)

class Enterprise(models.Model): #to discuss
    name = models.CharField(max_length=ENTERPRISE_NAME_MAX, null=False, default='nonexisting')

class Enterprise_member(models.Model):
    enterprise = models.ForeignKey(Enterprise, on_delete=models.CASCADE, null=True, related_name="enterprise_members")
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name="enterprise")
    role = models.CharField(max_length=20, choices=[('admin', 'Admin'), ('editor', 'Editor'), ('member', 'Member')])
    class Meta:
        unique_together = ['enterprise', 'user']
    
class Workspace(models.Model):
    name = models.CharField(max_length=WORKSPACE_NAME_MAX, null=False, default='nonexisting')
    owner = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='workspace_owner') #team leader
    enterprise = models.ForeignKey(Enterprise, on_delete=models.CASCADE, null=True, related_name='enterprise_workspaces')

class Workspace_member(models.Model): #to remember this is the relationship of a user in a workspace
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='workspace_members')
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='workspaces')
    role = models.CharField(max_length=20, choices=[('admin', 'Admin'), ('member', 'Member')], default='member')
    joined_at = models.DateTimeField(auto_now_add=True)

    def delete(self, *args, **kwargs):
        app_user = self.user
        workspace = self.workspace

        for project in workspace.workspace_projects.filter(owner=app_user):
            new_owner = None
            if workspace.owner_id:
                new_owner = workspace.owner
            elif workspace.enterprise:
                admin_member = workspace.enterprise.enterprise_members.filter(role="admin").first()
                new_owner = admin_member.user if admin_member else None

            project.owner = new_owner
            project.save(update_fields=["owner"])

            if new_owner:
                Project_member.objects.update_or_create(
                    user=new_owner,
                    project=project,
                    defaults={"role": "admin"},
                )

        if workspace.owner_id == app_user.id:
            admin_member = workspace.enterprise.enterprise_members.filter(role="admin").first()
            new_owner = admin_member.user if admin_member else None

            workspace.owner = new_owner
            workspace.save(update_fields=["owner"])

            if new_owner:
                Workspace_member.objects.update_or_create(
                    user=new_owner,
                    workspace=workspace,
                    defaults={"role": "admin"},
                )

        return super().delete(*args, **kwargs)

    class Meta:
        unique_together = ['workspace', 'user'] #prevent duplicated members

class WorkspaceFile(models.Model):
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name='files'
        )
    
    uploaded_by = models.ForeignKey(
        Users,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_workspace_files'
    )

    file = models.FileField(upload_to='workspace_files/')
    original_name = models.CharField(max_length=255)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.original_name

class Project(models.Model):
    name = models.CharField(max_length=PROJECT_NAME_MAX, default='nonexisting')
    description = models.TextField(blank=True)
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='workspace_projects')
    owner = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='projects_owned')
    created_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)

class Project_member(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='projects')
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='project_members')
    role = models.CharField(max_length=20, choices=[('admin', 'Admin'), ('member', 'Member')], default='member')

    def delete(self, *args, **kwargs):
        app_user = self.user
        project = self.project

        for task in project.tasks.filter(assigned_to=app_user):
            task.assigned_to.remove(app_user)

        if project.owner_id == app_user.id:
            new_owner = None
            if project.workspace and project.workspace.owner_id:
                new_owner = project.workspace.owner
            elif project.workspace and project.workspace.enterprise:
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

        return super().delete(*args, **kwargs)

    class Meta:
        unique_together = ['project', 'user']

class Task(models.Model):
    name = models.CharField(max_length=TASK_NAME_MAX, default='nonexisting')
    description = models.TextField(blank=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    assigned_to = models.ManyToManyField(Users, related_name='tasks', blank=True)
    created_by = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='created_tasks')
    status = models.CharField(max_length=20, choices=[
        ('todo', 'To Do'),
        ('in_progress', 'In Progress'),
        ('done', 'Done')
    ], default='todo')
    priority = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)  # updates on every .save()
    due_date = models.DateField(null=True, blank=True)

class Task_Comments(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='tasks_comments')
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='tasks_comments')
    comment = models.TextField(blank=True)

class Chat(models.Model):
    members = models.ManyToManyField(Users, related_name='chats')
    created_at = models.DateTimeField(auto_now_add=True)

class Message(models.Model):
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)

class TaskFile(models.Model):
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='files'
    )

    uploaded_by = models.ForeignKey(
        Users,
        on_delete=models.SET_NULL,
        null=True,
        related_name='uploaded_task_files'
    )

    file = models.FileField(upload_to='task_files/')

    original_name = models.CharField(max_length=255)

    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.original_name
