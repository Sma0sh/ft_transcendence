from django.urls import path
from webapp import views

urlpatterns = [
    path("api/workspaces/", views.WorkspaceViewSet.as_view({"get": "list", "post": "create"})),
    path("api/workspaces/<int:pk>/", views.WorkspaceViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Workspace_member/", views.Workspace_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Workspace_member/<int:pk>/", views.Workspace_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
        
    path("api/enterprise/", views.EnterpriseViewSet.as_view({"get": "list", "post": "create"})),
    path("api/enterprise/<int:pk>/", views.EnterpriseViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Enterprise_member/", views.Enterprise_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Enterprise_member/<int:pk>/", views.Enterprise_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/users/", views.UsersViewSet.as_view({"get": "list", "post": "create"})),
    path("api/users/<int:pk>/", views.UsersViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/projects/", views.ProjectViewSet.as_view({"get": "list", "post": "create"})),
    path("api/projects/<int:pk>/", views.ProjectViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/Project_members/", views.Project_memberViewSet.as_view({"get": "list", "post": "create"})),
    path("api/Project_members/<int:pk>/", views.Project_memberViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/tasks/", views.TaskViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks/<int:pk>/", views.TaskViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/login/", views.login_views.login, name='login'),
    path("api/register/", views.register_views.register, name='register'),
    path("api/check_email/", views.forgot_views.check_email, name='check_email'),
    path("api/reset_password/", views.forgot_views.reset_password, name='reset_password'),
    path("api/check_code/", views.forgot_views.check_code, name='check_code'),
]