from django.urls import path, include
from rest_framework import routers
from webapp.views import users_views, workspaces_views, projects_view, task_view, enterprise_views, login_views, register_views

router = routers.DefaultRouter()
router.register(r"workspaces", workspaces_views.WorkspaceViewSet)
router.register(r"workspace_memberships", workspaces_views.Workspace_membershipViewSet)
router.register(r"users", users_views.UsersViewSet)
router.register(r"enterprise", enterprise_views.EnterpriseViewSet)
router.register(r"enterprise_membership", enterprise_views.Enterprise_membershipViewSet)
router.register(r"projects", projects_view.ProjectViewSet)
router.register(r"project_memberships", projects_view.Project_membershipViewSet)
router.register(r"tasks", task_view.TaskViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("login/", login_views.login, name="login"),
    path("register/", register_views.register, name="register"),
]