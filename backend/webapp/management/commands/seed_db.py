from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from webapp.models import Workspace, Users, Project, Project_member, Task, Workspace_member, Enterprise, Enterprise_member, Task_Comments

company_name = 42

# def user_create(user_firstname, user_lastname, user_email, user_password, is_superuser=False):
#     try:
#         return Users.objects.get(first_name=user_firstname, last_name=user_lastname)
#     except Users.DoesNotExist:
#         user, created = Users.objects.get_or_create(
#             first_name=user_firstname, 
#             last_name=user_lastname, 
#             email=user_email, 
#             password=make_password(user_password)
#         )
        
#         # Link to Django User for authentication
#         if is_superuser:
#             django_user, _ = User.objects.get_or_create(
#                 username=user_email,
#                 defaults={'email': user_email, 'is_superuser': True, 'is_staff': True}
#             )
#             django_user.set_password(user_password)
#             django_user.save()
#             user.auth_user = django_user
#             user.is_super = True
#             user.save()
        
#         return user


def user_create(user_firstname, user_lastname, user_email, user_password=None, is_superuser=False, is_oauth=False):
    django_user, created = User.objects.get_or_create(
        username=user_email,
        defaults={
            "email": user_email,
            "is_superuser": is_superuser,
            "is_staff": is_superuser,
        }
    )

    if not is_oauth and user_password:
        django_user.set_password(user_password)
        django_user.save()

    user, created = Users.objects.get_or_create(
        email=user_email,
        defaults={
            "first_name": user_firstname,
            "last_name": user_lastname,
            "password": make_password(user_password) if user_password else None,
            "auth_user": django_user,
            "is_super": is_superuser,
            "is_google_user": is_oauth,
        }
    )

    if not user.auth_user:
        user.auth_user = django_user
        user.save()

    return user

class Command(BaseCommand):
    def handle(self, *args, **options):
############# just some info to work with
        enterprise, _ = Enterprise.objects.get_or_create(name="42")
        enterprise2, _ = Enterprise.objects.get_or_create(name="not 42")
        user_create('admin','admin', 'admin','1234', is_superuser=True)
        users = [
            user_create('user','1', 'user.1@42.com','1234'),
            user_create('user','2', 'user.2@42.com', '1234'),
            user_create('user','3', 'user.3@42.com', '1234'),
            user_create('user','4', 'user.4@42.com', '1234'),
            user_create('user','5', 'user.5@42.com', '1234')
        ]
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[0], role='admin')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[1])
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[2])
        Enterprise_member.objects.get_or_create(enterprise=enterprise2, user=users[3], role='editor')
        Enterprise_member.objects.get_or_create(enterprise=enterprise2, user=users[4])
        workspace1, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='team1', owner=users[0])
        workspace2, _ = Workspace.objects.get_or_create(enterprise=enterprise2, name='team2', owner=users[3])
        workspace3, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='team3', owner=users[0])
        workspace4, _ = Workspace.objects.get_or_create(enterprise=enterprise2, name='team4', owner=users[3])
        workspace5, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='team5', owner=users[0])
        workspace6, _ = Workspace.objects.get_or_create(enterprise=enterprise2, name='team6', owner=users[3])
        Workspace_member.objects.get_or_create(workspace=workspace1, user=workspace1.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=workspace2.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace3, user=workspace3.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace4, user=workspace4.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace5, user=workspace5.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace6, user=workspace6.owner, role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[1], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[2], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[4], role='member')
        project1, _ = Project.objects.get_or_create(name='project1', workspace=workspace1, owner=users[0])
        project2, _ = Project.objects.get_or_create(name='project2', workspace=workspace1, owner=users[2])
        project3, _ = Project.objects.get_or_create(name='project3', workspace=workspace2, owner=users[3])
        project4, _ = Project.objects.get_or_create(name='project4', workspace=workspace1, owner=users[2])
        project5, _ = Project.objects.get_or_create(name='project5', workspace=workspace2, owner=users[3])
        project6, _ = Project.objects.get_or_create(name='project6', workspace=workspace1, owner=users[1])
        project7, _ = Project.objects.get_or_create(name='project7', workspace=workspace2, owner=users[4])
        Project_member.objects.get_or_create(user=project1.owner, project=project1, role='admin')
        Project_member.objects.get_or_create(user=project2.owner, project=project2, role='admin')
        Project_member.objects.get_or_create(user=project3.owner, project=project3, role='admin')
        Project_member.objects.get_or_create(user=project4.owner, project=project4, role='admin')
        Project_member.objects.get_or_create(user=project5.owner, project=project5, role='admin')
        Project_member.objects.get_or_create(user=project6.owner, project=project6, role='admin')
        Project_member.objects.get_or_create(user=project7.owner, project=project7, role='admin')
        Project_member.objects.get_or_create(user=users[1], project=project1, role='member')
        Project_member.objects.get_or_create(user=users[1], project=project2, role='member')
        Project_member.objects.get_or_create(user=users[4], project=project3, role='member')
        task, _ = Task.objects.get_or_create(name='important_task', project=project3, created_by=users[3], status='todo')
        task.assigned_to.add(users[3], users[4])
        comment, _ = Task_Comments.objects.get_or_create(user=users[3], task=task, comment="GANDA COMMENT")
        