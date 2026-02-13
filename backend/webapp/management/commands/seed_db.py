from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task

company_name = 42

def user_create(user_name, user_password, user_role, user_workspace):
    return Users.objects.create(
        workspace=user_workspace,
        name=user_name,
        email=f'{user_name}@{user_workspace.name}.{company_name}.com',
        password=make_password(user_password),
        role=user_role
    )

class Command(BaseCommand):
    def handle(self, *args, **options):
        if not User.objects.filter(is_superuser=True).exists():
            User.objects.create_superuser(username='admin', email='admin@admin.42.com', password='1234')

############# just some info to work with
        workspace_team1 = Workspace.objects.create(name='team1')
        workspace_team2 = Workspace.objects.create(name='team2')
        role_dev = Role.objects.create(name='Developer')
        role_pm = Role.objects.create(name='Project Manager')
        user_1 = user_create('user1', '1234', role_pm, workspace_team1)
        user_2 = user_create('user2', '1234', role_dev, workspace_team1)
        user_3 = user_create('user3', '1234', role_pm, workspace_team2)
        user_4 = user_create('user4', '1234', role_pm, workspace_team2)
		