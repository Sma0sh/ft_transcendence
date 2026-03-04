from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from webapp.models import Workspace, Users, Project, Project_membership, Task, Workspace_member

company_name = 42

def user_create(user_firstname, user_lastname, user_password):
    email=f'{user_firstname}.{user_lastname}@{company_name}.com'
    try:
        return Users.objects.get(first_name=user_firstname, last_name=user_lastname)
    except Users.DoesNotExist:
        user, created = Users.objects.get_or_create(first_name=user_firstname, last_name=user_lastname, email=email, password=make_password(user_password))
        return user


class Command(BaseCommand):
    def handle(self, *args, **options):
        if not User.objects.filter(is_superuser=True).exists():
            User.objects.create_superuser(username='admin', email='admin@admin.42.com', password='1234')

############# just some info to work with
        user_1 = user_create('user','1', '1234')
        user_2 = user_create('user','2', '1234')
        user_3 = user_create('user','3', '1234')
        user_4 = user_create('user','4', '1234')
        user_5 = user_create('user','5', '1234')
        workspace1, _ = Workspace.objects.get_or_create(name='team1', owner=user_1)
        workspace2, _ = Workspace.objects.get_or_create(name='team2', owner=user_4)
        Workspace_member.objects.get_or_create(workspace=workspace1, user=user_1, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=user_2, role='member')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=user_3, role='member')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=user_4, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=user_5, role='member')
        project1, _ = Project.objects.get_or_create(name='project1', workspace=workspace1, owner=user_1)
        project2, _ = Project.objects.get_or_create(name='project2', workspace=workspace1, owner=user_3)
        project3, _ = Project.objects.get_or_create(name='project3', workspace=workspace2, owner=user_4)
        Project_membership.objects.get_or_create(user=user_1, project=project1, role='owner')
        Project_membership.objects.get_or_create(user=user_2, project=project1, role='member')
        Project_membership.objects.get_or_create(user=user_2, project=project2, role='member')
        Project_membership.objects.get_or_create(user=user_3, project=project2, role='owner')
        Project_membership.objects.get_or_create(user=user_4, project=project3, role='owner')
        Project_membership.objects.get_or_create(user=user_5, project=project3, role='member')
        task, _ = Task.objects.get_or_create(name='important_task', project=project3, created_by=user_4, status='todo')
        task.assigned_to.add(user_4, user_5)