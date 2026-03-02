from django.db import models

# Create your models here.
class Users(models.Model):
    first_name = models.CharField(max_length=50, null=False, default='nonexisting')
    last_name = models.CharField(max_length=50, null=False, default='nonexisting')
    # username = models.CharField(max_length=255, null=False)
    email = models.CharField(max_length=255,unique=True, null=False, default='nonexisting')
    password = models.CharField(max_length=100, null=False, default='nonexisting')
    login_attempts = models.IntegerField(default=0)
    # last_password = models.CharField(max_length=100, null=False)
    
class Workspace(models.Model):
    name = models.CharField(max_length=255, null=False, default='nonexisting')
    owner = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='workspace_owner') #team leader

class Workspace_member(models.Model): #to remember this is the relationship of a user in a workspace
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='workspaces')
    role = models.CharField(max_length=20, choices=[('admin', 'Admin'), ('member', 'Member')], default='member')
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        unique_together = ['workspace', 'user'] #prevent duplicated members

class Project(models.Model):
    name = models.CharField(max_length=100, default='nonexisting')
    description = models.TextField(blank=True)
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='projects')
    owner = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='projects_owned') #TODO get a better name xD
    created_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)

class Project_membership(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='projects')
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=[('owner', 'Owner'), ('member', 'Member')], default='member')
    class Meta:
        unique_together = ['project', 'user']


class Task(models.Model):
    name = models.CharField(max_length=200, default='nonexisting')
    description = models.TextField(blank=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tasks')
    assigned_to = models.ManyToManyField(Users, related_name='tasks', blank=True)
    created_by = models.ForeignKey(Users, on_delete=models.SET_NULL, null=True, related_name='created_tasks')
    status = models.CharField(max_length=20, choices=[
        ('todo', 'To Do'),
        ('in_progress', 'In Progress'),
        ('done', 'Done')
    ], default='todo')
    priority = models.IntegerField(default=0) #TODO define limit of priority
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)

