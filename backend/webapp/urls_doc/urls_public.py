from django.urls import path
from webapp import views

urlpatterns = [
    path("api/tasks_comments/", views.task_views.Task_CommentsViewSet.as_view({"get": "list", "post": "create"})),
    path("api/tasks_comments/<int:pk>/", views.task_views.Task_CommentsViewSet.as_view({"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"})),
]