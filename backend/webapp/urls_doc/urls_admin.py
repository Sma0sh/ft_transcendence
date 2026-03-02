from django.urls import path, include
from rest_framework import routers
from webapp import views

admin_router = routers.DefaultRouter()
admin_router.register(r"workspaces", views.WorkspaceViewSet)
admin_router.register(r"roles", views.RoleViewSet)
admin_router.register(r"users", views.UsersViewSet)
admin_router.register(r"projects", views.ProjectViewSet)
admin_router.register(r"project_memberships", views.Project_membershipViewSet)
admin_router.register(r"tasks", views.TaskViewSet)

urlpatterns = [
    path("", include(admin_router.urls)),
    path('login/', views.login, name='login'),
]