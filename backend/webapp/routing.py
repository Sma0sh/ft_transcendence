from django.urls import re_path

from webapp.consumers import ChatConsumer, ProjectTaskConsumer, UserConsumer

websocket_urlpatterns = [
    re_path(r"^ws/projects/(?P<project_id>\d+)/$", ProjectTaskConsumer.as_asgi()),
    re_path(r"^ws/chats/(?P<chat_id>\d+)/$", ChatConsumer.as_asgi()),
    re_path(r"^ws/users/me/$", UserConsumer.as_asgi()),
]