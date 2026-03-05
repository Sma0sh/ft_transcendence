from django.contrib import admin
from webapp.models import Workspace, Users, Project, Project_membership, Task, Workspace_member,  Enterprise,  Enterprise_member

# Register your models here.
admin.site.register(Workspace)
admin.site.register(Workspace_member)
admin.site.register(Enterprise)
admin.site.register(Enterprise_member)
admin.site.register(Users)
admin.site.register(Project)
admin.site.register(Project_membership)
admin.site.register(Task)