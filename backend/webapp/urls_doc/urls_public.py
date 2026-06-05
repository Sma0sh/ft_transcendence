from django.urls import path
from webapp.views import task_view

urlpatterns = [
    path("api/tasks_comments/", task_view.Task_CommentsViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks_comments/<int:pk>/", task_view.Task_CommentsViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
]