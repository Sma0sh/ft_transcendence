from django.urls import path, include
from rest_framework import routers
from rest_framework_simplejwt.views import TokenRefreshView
from webapp.views import users_views, workspaces_views, projects_view, task_view, enterprise_views, login_views, register_views, forgot_views, WorkspaceFileViewSet, TaskFileViewSet, chat_views, heart_beat
from webapp.views.google_register import GoogleLoginView

router = routers.DefaultRouter()
router.register(r"workspaces", workspaces_views.WorkspaceViewSet)
router.register(r"workspace_members", workspaces_views.Workspace_memberViewSet)
router.register(r"users", users_views.UsersViewSet)
router.register(r"enterprise", enterprise_views.EnterpriseViewSet)
router.register(r"enterprise_members", enterprise_views.Enterprise_memberViewSet)
router.register(r"projects", projects_view.ProjectViewSet)
router.register(r"project_members", projects_view.Project_memberViewSet)
router.register(r"tasks", task_view.TaskViewSet)
router.register(r"tasks_comments", task_view.Task_CommentsViewSet)
router.register(r'workspace-files', WorkspaceFileViewSet)
router.register(r'task-files', TaskFileViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    
    #login
    path("login/", login_views.login, name="login"),
    path("verify-login-code/", login_views.verify_login_code, name="verify_login_code"),
    path("google-login/", GoogleLoginView.as_view(), name="google-login"),
    #register
    path("register/", register_views.register, name="register"),
    path("setupEnterprise/", register_views.setupEnterprise, name="setupEnterprise"),
    path("invCodeCreate/", register_views.invCodeCreate, name="invCodeCreate"),
    path("invCodeVerify/", register_views.invCodeVerify, name="invCodeVerify"),
    #forgot
    path("request/", forgot_views.request, name="request"),
    path("reset/", forgot_views.reset, name="reset"),
    path("verify/", forgot_views.verify, name="verify"),
    path("resend/", forgot_views.resend, name="resend"),
    #tasks
    path("taskCreate/", task_view.taskCreate, name="taskCreate"),
    path("taskEdit/", task_view.taskEdit, name="taskEdit"),
    path("userManage/", task_view.userManage, name="userManage"),
    path("newComment/", task_view.newComment, name="newComment"),
    #projects
    path("projectCreate/", projects_view.projectCreate, name="projectCreate"),
    #workspace
    path("workspaceCreate/", workspaces_views.workspaceCreate, name="workspaceCreate"),
    #chat
    path("chats/", chat_views.chats, name="chats"),
    path("chats/<int:chat_id>/messages/", chat_views.chat_messages, name="chat-messages"),
    path("chat/send/", chat_views.send_message, name="chat-send"),
    #heart_beat
    path("heartbeat/", heart_beat.heartbeat, name="heartBeat"),
    # #users
    # path("getFriends/", users_views.getFriends, name="getFriends"),
    # path("addFriend/", users_views.addFriend, name="addFriend"),
]