from django.urls import path, include
from rest_framework import routers
from webapp.views import task_view

router = routers.DefaultRouter()
router.register(r"api/tasks_comments", task_view.Task_CommentsViewSet, basename="public-tasks-comments")

urlpatterns = [
    path("", include(router.urls)),
]