from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from webapp.models import Workspace, Users, Project, Project_member, Task, Workspace_member, Enterprise, Enterprise_member, Task_Comments

company_name = 42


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
            "twofa": False,
        }
    )

    if not user.auth_user:
        user.auth_user = django_user
        user.save()

    return user

class Command(BaseCommand):
    def handle(self, *args, **options):
############# just some info to work with
        enterprise, _ = Enterprise.objects.get_or_create(name="Nexloom")
        enterprise2, _ = Enterprise.objects.get_or_create(name="Orbitn")
        user_create('admin','admin', 'admin','1234', is_superuser=True)
        users = [
            user_create('James', 'Carter', 'james.carter@nexloom.com', '1234'),
            user_create('Sofia', 'Mendez', 'sofia.mendez@nexloom.com', '1234'),
            user_create('Liam', 'Fletcher', 'liam.fletcher@nexloom.com', '1234'),
            user_create('Aisha', 'Novak', 'aisha.novak@nexloom.com', '1234'),
            user_create('Marcus', 'Reid', 'marcus.reid@nexloom.com', '1234'),
            user_create('Elena', 'Torres', 'elena.torres@nexloom.com', '1234'),
            user_create('Noah', 'Brennan', 'noah.brennan@nexloom.com', '1234'),
            user_create('Priya', 'Walsh', 'priya.walsh@nexloom.com', '1234'),
            user_create('Owen', 'Hargrove', 'owen.hargrove@nexloom.com', '1234'),
            user_create('Nadia', 'Kimura', 'nadia.kimura@nexloom.com', '1234'),
            user_create('Ethan', 'Voss', 'ethan.voss@orbitn.com', '1234'),
            user_create('Camille', 'Okafor', 'camille.okafor@orbitn.com', '1234'),
            user_create('Ravi', 'Steinberg', 'ravi.steinberg@orbitn.com', '1234'),
        ]
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[0], role='admin')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[1], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[2], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[3], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[4], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[5], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[6], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[7], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[8], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise, user=users[9], role='member')

        Enterprise_member.objects.get_or_create(enterprise=enterprise2, user=users[10], role='admin')
        Enterprise_member.objects.get_or_create(enterprise=enterprise2, user=users[11], role='member')
        Enterprise_member.objects.get_or_create(enterprise=enterprise2, user=users[12], role='member')


        workspace1, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='Engineering & Infrastructure', owner=users[0])
        workspace2, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='Product & Design', owner=users[0])
        workspace3, _ = Workspace.objects.get_or_create(enterprise=enterprise, name='Sales & Revenue', owner=users[0])

        workspace4, _ = Workspace.objects.get_or_create(enterprise=enterprise2, name='Operations & Logistics', owner=users[11])

        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[0], role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[1], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[2], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[4], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace1, user=users[6], role='member')

        # workspace2 — Product & Design (owner: users[3] Aisha Novak)
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[0], role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[3], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[4], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[7], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace2, user=users[8], role='member')

        # workspace3 — Sales & Revenue (owner: users[5] Elena Torres)
        Workspace_member.objects.get_or_create(workspace=workspace3, user=users[0], role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace3, user=users[5], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace3, user=users[6], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace3, user=users[8], role='member')
        Workspace_member.objects.get_or_create(workspace=workspace3, user=users[9], role='member')

        # Orbitn workspaces
        # workspace4 — Operations & Logistics (owner: users[11] Camille Okafor)
        Workspace_member.objects.get_or_create(workspace=workspace4, user=users[11], role='admin')
        Workspace_member.objects.get_or_create(workspace=workspace4, user=users[12], role='member')

    
        # workspace1 — Engineering & Infrastructure (workspace owner: users[1] Sofia Mendez)
        project1, _ = Project.objects.get_or_create(name='Infrastructure Overhaul', workspace=workspace1, owner=users[1])
        project2, _ = Project.objects.get_or_create(name='DevOps Pipeline', workspace=workspace1, owner=users[2])

        # workspace2 — Product & Design (workspace owner: users[3] Aisha Novak)
        project3, _ = Project.objects.get_or_create(name='Product Roadmap Q3', workspace=workspace2, owner=users[3])
        project4, _ = Project.objects.get_or_create(name='UX Redesign', workspace=workspace2, owner=users[4])

        # workspace3 — Sales & Revenue (workspace owner: users[5] Elena Torres)
        project5, _ = Project.objects.get_or_create(name='Enterprise Sales Push', workspace=workspace3, owner=users[5])
        project6, _ = Project.objects.get_or_create(name='Revenue Analytics', workspace=workspace3, owner=users[6])

        # workspace4 — Operations & Logistics (workspace owner: users[11] Camille Okafor)
        project7, _ = Project.objects.get_or_create(name='Supply Chain Optimisation', workspace=workspace4, owner=users[11])
        project8, _ = Project.objects.get_or_create(name='Vendor Onboarding', workspace=workspace4, owner=users[12])

        # project1 — Infrastructure Overhaul (owner: users[1] Sofia Mendez)
        Project_member.objects.get_or_create(user=users[1], project=project1, role='admin')
        Project_member.objects.get_or_create(user=users[0], project=project1, role='member')
        Project_member.objects.get_or_create(user=users[2], project=project1, role='member')
        Project_member.objects.get_or_create(user=users[4], project=project1, role='member')

        # project2 — DevOps Pipeline (owner: users[2] Liam Fletcher)
        Project_member.objects.get_or_create(user=users[2], project=project2, role='admin')
        Project_member.objects.get_or_create(user=users[1], project=project2, role='member')
        Project_member.objects.get_or_create(user=users[6], project=project2, role='member')

        # project3 — Product Roadmap Q3 (owner: users[3] Aisha Novak)
        Project_member.objects.get_or_create(user=users[3], project=project3, role='admin')
        Project_member.objects.get_or_create(user=users[0], project=project3, role='member')
        Project_member.objects.get_or_create(user=users[4], project=project3, role='member')
        Project_member.objects.get_or_create(user=users[7], project=project3, role='member')

        # project4 — UX Redesign (owner: users[4] Marcus Reid)
        Project_member.objects.get_or_create(user=users[4], project=project4, role='admin')
        Project_member.objects.get_or_create(user=users[3], project=project4, role='member')
        Project_member.objects.get_or_create(user=users[8], project=project4, role='member')

        # project5 — Enterprise Sales Push (owner: users[5] Elena Torres)
        Project_member.objects.get_or_create(user=users[5], project=project5, role='admin')
        Project_member.objects.get_or_create(user=users[0], project=project5, role='member')
        Project_member.objects.get_or_create(user=users[6], project=project5, role='member')
        Project_member.objects.get_or_create(user=users[9], project=project5, role='member')

        # project6 — Revenue Analytics (owner: users[6] Noah Brennan)
        Project_member.objects.get_or_create(user=users[6], project=project6, role='admin')
        Project_member.objects.get_or_create(user=users[5], project=project6, role='member')
        Project_member.objects.get_or_create(user=users[8], project=project6, role='member')
        Project_member.objects.get_or_create(user=users[9], project=project6, role='member')

        # project7 — Supply Chain Optimisation (owner: users[11] Camille Okafor)
        Project_member.objects.get_or_create(user=users[11], project=project7, role='admin')
        Project_member.objects.get_or_create(user=users[12], project=project7, role='member')

        # project8 — Vendor Onboarding (owner: users[12] Ravi Steinberg)
        Project_member.objects.get_or_create(user=users[12], project=project8, role='admin')
        Project_member.objects.get_or_create(user=users[11], project=project8, role='member')

        # project1 — Infrastructure Overhaul
        task1, _ = Task.objects.get_or_create(name='Set up cloud infrastructure', project=project1, created_by=users[1], status='done', priority=1)
        task1.assigned_to.add(users[1], users[2])
        task2, _ = Task.objects.get_or_create(name='Configure CI/CD environment', project=project1, created_by=users[1], status='in_progress', priority=2)
        task2.assigned_to.add(users[2], users[4])

        # project2 — DevOps Pipeline
        task3, _ = Task.objects.get_or_create(name='Automate deployment scripts', project=project2, created_by=users[2], status='in_progress', priority=1)
        task3.assigned_to.add(users[2], users[1])
        task4, _ = Task.objects.get_or_create(name='Set up monitoring and alerts', project=project2, created_by=users[2], status='todo', priority=3)
        task4.assigned_to.add(users[6])

        # project3 — Product Roadmap Q3
        task5, _ = Task.objects.get_or_create(name='Define Q3 feature priorities', project=project3, created_by=users[3], status='done', priority=1)
        task5.assigned_to.add(users[3], users[4])
        task6, _ = Task.objects.get_or_create(name='Stakeholder alignment meeting', project=project3, created_by=users[3], status='in_progress', priority=2)
        task6.assigned_to.add(users[3], users[7])

        # project4 — UX Redesign
        task7, _ = Task.objects.get_or_create(name='Conduct user research interviews', project=project4, created_by=users[4], status='done', priority=2)
        task7.assigned_to.add(users[4], users[3])
        task8, _ = Task.objects.get_or_create(name='Redesign dashboard wireframes', project=project4, created_by=users[4], status='todo', priority=1)
        task8.assigned_to.add(users[4], users[8])

        # project5 — Enterprise Sales Push
        task9, _ = Task.objects.get_or_create(name='Identify top 20 enterprise leads', project=project5, created_by=users[5], status='done', priority=3)
        task9.assigned_to.add(users[5], users[6])
        task10, _ = Task.objects.get_or_create(name='Prepare sales deck for Q3', project=project5, created_by=users[5], status='in_progress', priority=1)
        task10.assigned_to.add(users[5], users[9])

        # project6 — Revenue Analytics
        task11, _ = Task.objects.get_or_create(name='Build revenue dashboard', project=project6, created_by=users[6], status='in_progress', priority=2)
        task11.assigned_to.add(users[6], users[8])
        task12, _ = Task.objects.get_or_create(name='Analyse churn data for Q2', project=project6, created_by=users[6], status='todo', priority=3)
        task12.assigned_to.add(users[6], users[9])

        # project7 — Supply Chain Optimisation
        task13, _ = Task.objects.get_or_create(name='Map current supplier network', project=project7, created_by=users[11], status='done', priority=2)
        task13.assigned_to.add(users[11], users[12])
        task14, _ = Task.objects.get_or_create(name='Identify bottlenecks in logistics flow', project=project7, created_by=users[11], status='in_progress', priority=1)
        task14.assigned_to.add(users[11])

        # project8 — Vendor Onboarding
        task15, _ = Task.objects.get_or_create(name='Draft vendor onboarding checklist', project=project8, created_by=users[12], status='done', priority=3)
        task15.assigned_to.add(users[12], users[11])
        task16, _ = Task.objects.get_or_create(name='Schedule vendor kick-off calls', project=project8, created_by=users[12], status='todo', priority=2)
        task16.assigned_to.add(users[12])

        