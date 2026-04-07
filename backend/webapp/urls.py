from django.urls import path, include
from rest_framework import routers
from webapp.views import users_views, workspaces_views, projects_view, task_view, enterprise_views, login_views, register_views, forgot_views

router = routers.DefaultRouter()
router.register(r"workspaces", workspaces_views.WorkspaceViewSet)
router.register(r"workspace_members", workspaces_views.Workspace_memberViewSet)
router.register(r"users", users_views.UsersViewSet)
router.register(r"enterprise", enterprise_views.EnterpriseViewSet)
router.register(r"enterprise_member", enterprise_views.Enterprise_memberViewSet)
router.register(r"projects", projects_view.ProjectViewSet)
router.register(r"project_members", projects_view.Project_memberViewSet)
router.register(r"tasks", task_view.TaskViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("login/", login_views.login, name="login"),
    path("register/", register_views.register, name="register"),
    path("check_email/", forgot_views.check_email, name="check_email"),
    path("reset_password/", forgot_views.reset_password, name="reset_password"),
    path("check_code/", forgot_views.check_code, name="check_code"),
]