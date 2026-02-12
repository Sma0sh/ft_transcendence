from django.db import models

# Create your models here.
class workspace(models.Model):
    name = models.CharField(max_length=255, null=False)


class user(models.Model):
    workspace = models.ForeignKey(workspace ,on_delete=models.CASCADE)
    name = models.CharField(max_length=255, null=False)
    email = models.CharField(max_length=255, null=False)
    password = models.CharField(max_length=10, null=False)
    role = models.CharField(max_length=6)


class project(models.Model):
    workspace = models.ForeignKey(workspace ,on_delete=models.CASCADE)
    name = models.CharField(max_length=255, null=False)
    description = models.TextField()
    created_at = models.DateTimeField(null=False)


class project_membership(models.Model):
    user = models.ForeignKey(user ,on_delete=models.CASCADE)
    project = models.ForeignKey(project ,on_delete=models.CASCADE)
    project_role = models.CharField(max_length=11)

class task(models.Model):
    project = models.ForeignKey(project ,on_delete=models.CASCADE)
    assignee = models.ForeignKey(user ,on_delete=models.CASCADE, related_name='assignee_user')
    reporter = models.ForeignKey(user ,on_delete=models.CASCADE, related_name='reported_user')
    title = models.CharField(max_length=255, null=False)
    description = models.TextField(null=False)
    start_date = models.DateTimeField(null=False)
    deadline = models.DateTimeField(null=False)
    status = models.CharField(max_length=5)
    created_at = models.DateTimeField(null=False)
    updated_at = models.DateTimeField()

