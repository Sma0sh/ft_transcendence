from django.urls import path
from webapp import views

urlpatterns = [
    path("api/tasks/", views.TaskViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks/<int:pk>/", views.TaskViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
    path("api/workspaces/", views.WorkspaceViewSet.as_view({"get": "list", "post": "create"})),
    path("api/workspaces/<int:pk>/", views.WorkspaceViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
]