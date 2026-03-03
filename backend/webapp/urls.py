from django.urls import path, include
from rest_framework import routers
from . import views

router = routers.DefaultRouter()
router.register(r"workspaces", views.WorkspaceViewSet)
router.register(r"roles", views.RoleViewSet)
router.register(r"users", views.UsersViewSet)
router.register(r"projects", views.ProjectViewSet)
router.register(r"project_memberships", views.Project_membershipViewSet)
router.register(r"tasks", views.TaskViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("login/", views.login, name="login"),
	path("roles/<int:pk>/", views.RoleApiView.as_view(), name='role-detail'),
]