from django.urls import path
from webapp import views

urlpatterns = [
    path("api/workspaces/", views.WorkspaceViewSet.as_view({"get": "list", "post": "create"})),
    path("api/workspaces/<int:pk>/", views.WorkspaceViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/workspace_membership/", views.Workspace_membershipViewSet.as_view({"get": "list", "post": "create"})),
    path("api/workspace_membership/<int:pk>/", views.Workspace_membershipViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
		
    path("api/enterprise/", views.EnterpriseViewSet.as_view({"get": "list", "post": "create"})),
    path("api/enterprise/<int:pk>/", views.EnterpriseViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/enterprise_membership/", views.Enterprise_membershipViewSet.as_view({"get": "list", "post": "create"})),
    path("api/enterprise_membership/<int:pk>/", views.Enterprise_membershipViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/users/", views.UsersViewSet.as_view({"get": "list", "post": "create"})),
    path("api/users/<int:pk>/", views.UsersViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/projects/", views.ProjectViewSet.as_view({"get": "list", "post": "create"})),
    path("api/projects/<int:pk>/", views.ProjectViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/project_memberships/", views.Project_membershipViewSet.as_view({"get": "list", "post": "create"})),
    path("api/project_memberships/<int:pk>/", views.Project_membershipViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/tasks/", views.TaskViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks/<int:pk>/", views.TaskViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),

    path("api/login/", views.login_views.login, name='login'),
    path("api/register/", views.register_views.register, name='register'),
]