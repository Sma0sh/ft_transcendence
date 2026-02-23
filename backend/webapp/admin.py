from django.contrib import admin
from webapp.models import Workspace, Role, Users, Project, Project_membership, Task

# Register your models here.
admin.site.register(Workspace)
admin.site.register(Role)
admin.site.register(Users)
admin.site.register(Project)
admin.site.register(Project_membership)
admin.site.register(Task)