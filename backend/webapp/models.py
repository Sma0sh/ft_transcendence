from django.db import models

# Create your models here.
class Workspace(models.Model):
    name = models.CharField(max_length=255, null=False)

class Role(models.Model):
    name = models.CharField(max_length=20)

class Users(models.Model):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE, related_name='users')
    name = models.CharField(max_length=255, null=False)
    email = models.CharField(max_length=255,unique=True, null=False)
    password = models.CharField(max_length=100, null=False)
    # last_password = models.CharField(max_length=100, null=False)
    role = models.ForeignKey(Role ,on_delete=models.CASCADE)

class Project(models.Model):
    workspace = models.ForeignKey(Workspace, on_delete=models.CASCADE)
    name = models.CharField(max_length=255, null=False)
    description = models.TextField()
    created_at = models.DateTimeField(null=False)

class Project_membership(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE)
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    project_role = models.CharField(max_length=11)


class Task(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    assignee = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='assignee_user')
    reporter = models.ForeignKey(Users, on_delete=models.CASCADE, related_name='reported_user')
    title = models.CharField(max_length=255, null=False)
    description = models.TextField(null=False)
    start_date = models.DateTimeField(null=False)
    deadline = models.DateTimeField(null=False)
    status = models.CharField(max_length=5)
    created_at = models.DateTimeField(null=False)
    updated_at = models.DateTimeField()

