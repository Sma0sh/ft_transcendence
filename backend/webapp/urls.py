from django.urls import path, include
from rest_framework import routers
from webapp.views import users_views, workspaces_views, projects_views, task_views, enterprise_views, login_views, register_views, forgot_views

router = routers.DefaultRouter()
router.register(r"workspaces", workspaces_views.WorkspaceViewSet)
router.register(r"workspace_members", workspaces_views.Workspace_memberViewSet)
router.register(r"users", users_views.UsersViewSet)
router.register(r"enterprise", enterprise_views.EnterpriseViewSet)
router.register(r"enterprise_members", enterprise_views.Enterprise_memberViewSet)
router.register(r"projects", projects_views.ProjectViewSet)
router.register(r"project_members", projects_views.Project_memberViewSet)
router.register(r"tasks", task_views.TaskViewSet)
router.register(r"tasks_comments", task_views.Task_CommentsViewSet)

urlpatterns = [
    path("", include(router.urls)),
    
    #login&register&forgot
    path("login/", login_views.login, name="login"),
    path("register/", register_views.register, name="register"),
    path("request/", forgot_views.request, name="request"),
    path("reset/", forgot_views.reset, name="reset"),
    path("verify/", forgot_views.verify, name="verify"),
    path("resend/", forgot_views.resend, name="resend"),
    #tasks
    path("taskCreate/", task_views.taskCreate, name="taskCreate"),
    path("taskEdit/", task_views.taskEdit, name="taskEdit"),
    path("userManage/", task_views.userManage, name="userManage"),
    path("newComment/", task_views.newComment, name="newComment")
]