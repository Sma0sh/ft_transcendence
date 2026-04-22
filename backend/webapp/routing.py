from django.urls import re_path

from webapp.consumers import ProjectTaskConsumer

websocket_urlpatterns = [
    re_path(r"^ws/projects/(?P<project_id>\d+)/$", ProjectTaskConsumer.as_asgi()),
]