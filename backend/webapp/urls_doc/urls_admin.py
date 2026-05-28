from django.urls import path
from webapp import views

urlpatterns = [
    path("api/workspaces/", views.WorkspaceViewSet.as_view({"get": "list", "post": "create"})),
    path("api/workspaces/<int:pk>/", views.WorkspaceViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Workspace_member/", views.Workspace_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Workspace_member/<int:pk>/", views.Workspace_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
        
    path("api/enterprise/", views.EnterpriseViewSet.as_view({"get": "list", "post": "create"})),
    path("api/enterprise/<int:pk>/", views.EnterpriseViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Enterprise_members/", views.Enterprise_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Enterprise_members/<int:pk>/", views.Enterprise_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/users/", views.UsersViewSet.as_view({"get": "list", "post": "create"})),
    path("api/users/<int:pk>/", views.UsersViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/projects/", views.ProjectViewSet.as_view({"get": "list", "post": "create"})),
    path("api/projects/<int:pk>/", views.ProjectViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Project_members/", views.Project_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Project_members/<int:pk>/", views.Project_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/tasks/", views.TaskViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks/<int:pk>/", views.TaskViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/tasks_comments/", views.task_view.Task_CommentsViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks_comments/<int:pk>/", views.task_view.Task_CommentsViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/login/", views.login_views.login, name='login'),
    path("api/verify-login-code/", views.login_views.verify_login_code, name="verify_login_code"),
    
    path("api/register/", views.register_views.register, name='register'),
    path("api/setupEnterprise/", views.register_views.setupEnterprise, name="setupEnterprise"),
    path("api/invCodeCreate/", views.register_views.invCodeCreate, name="invCodeCreate"),
    path("api/invCodeVerify/", views.register_views.invCodeVerify, name="invCodeVerify"),

    path("api/request/", views.forgot_views.request, name='request'),
    path("api/reset/", views.forgot_views.reset, name='reset'),
    path("api/verify/", views.forgot_views.verify, name='verify'),
    path("api/resend/", views.forgot_views.resend, name='resend'),

    path("api/taskCreate/", views.task_view.taskCreate, name="taskCreate"),
    path("api/taskEdit/", views.task_view.taskEdit, name="taskEdit"),
    path("api/userManage/", views.task_view.userManage, name="userManage"),
    path("api/newComment/", views.task_view.newComment, name="newComment"),
]