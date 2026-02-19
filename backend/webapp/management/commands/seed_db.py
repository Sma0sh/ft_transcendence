from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task

company_name = 42

def user_create(user_name, user_password, user_role, user_workspace):
    email=f'{user_name}@{user_workspace.name}.{company_name}.com'
    try:
        return Users.objects.get(name=user_name)
    except Users.DoesNotExist:
        return Users.objects.get_or_create(name=user_name, workspace=user_workspace, email=email, password=make_password(user_password), role=user_role)


class Command(BaseCommand):
    def handle(self, *args, **options):
        if not User.objects.filter(is_superuser=True).exists():
            User.objects.create_superuser(username='admin', email='admin@admin.42.com', password='1234')

############# just some info to work with
        workspaces_data = ['team1', 'team2', 'team3']
        workspaces = {}
        for name in workspaces_data:
            workspace, _ = Workspace.objects.get_or_create(name=name)
            workspaces[name] = workspace
        roles_data = ['Developer', 'Project Manager', 'QA']
        roles = {}
        for name in roles_data:
            role, _ = Role.objects.get_or_create(name=name)
            roles[name] = role

        user_1 = user_create('user1', '1234', roles['Project Manager'], workspaces['team1'])
        user_2 = user_create('user2', '1234', roles['Developer'], workspaces['team1'])
        user_3 = user_create('user3', '1234', roles['QA'], workspaces['team1'])
        user_4 = user_create('user4', '1234', roles['Project Manager'], workspaces['team3'])