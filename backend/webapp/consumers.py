from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.core.cache import cache
from webapp.models import Chat, Enterprise_member, Project, Project_member, Users, Workspace_member


class UserConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4401)
            return

        app_user = await self._get_app_user(user.id)
        if not app_user:
            await self.close(code=4403)
            return

        self.app_user_id = app_user.id
        self.group_name = f"user_{app_user.id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.channel_layer.group_add("presence", self.channel_name)
        await self.accept()

        cache.set(f"online_{self.app_user_id}", True, timeout=90)

        await self.channel_layer.group_send("presence", {
            "type": "presence_status",
            "payload": {"type": "user_status", "userId": self.app_user_id, "online": True},
        })

        online_ids = await self._get_online_users()
        await self.send_json({"type": "connection.ready"})
        await self.send_json({"type": "online_users", "userIds": online_ids})

        await self.channel_layer.group_send("presence", {
            "type": "presence_status",
            "payload": {"type": "user_status", "userId": self.app_user_id, "online": True},
        })

        await self.send_json({"type": "connection.ready"})

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)
            await self.channel_layer.group_discard("presence", self.channel_name)

            cache.delete(f"online_{self.app_user_id}")

            await self.channel_layer.group_send("presence", {
                "type": "presence_status",
                "payload": {"type": "user_status", "userId": self.app_user_id, "online": False},
            })

    async def receive_json(self, content, **kwargs):
        if content.get("type") == "ping":
            # Refresh Redis TTL on every ping (client pings every 30s, TTL is 90s)
            cache.set(f"online_{self.app_user_id}", True, timeout=90)
            await self.send_json({"type": "pong"})

    async def presence_status(self, event):
        await self.send_json(event["payload"])

    async def user_event(self, event):
        await self.send_json(event["payload"])

    @database_sync_to_async
    def _get_app_user(self, auth_user_id):
        try:
            return Users.objects.get(auth_user_id=auth_user_id)
        except Users.DoesNotExist:
            return None

    @database_sync_to_async
    def _get_online_users(self):
        user_ids = Users.objects.values_list("id", flat=True)
        return [uid for uid in user_ids if cache.get(f"online_{uid}")]


class ProjectTaskConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4401)
            return

        self.project_id = int(self.scope["url_route"]["kwargs"]["project_id"])
        can_access = await self._user_can_access_project(user.id, self.project_id)
        if not can_access:
            await self.close(code=4403)
            return

        self.group_name = f"project_{self.project_id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        await self.send_json(
            {
                "type": "connection.ready",
                "project_id": self.project_id,
            }
        )

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content, **kwargs):
        if content.get("type") == "ping":
            await self.send_json({"type": "pong"})

    async def task_event(self, event):
        await self.send_json(event["payload"])

    @database_sync_to_async
    def _user_can_access_project(self, auth_user_id, project_id):
        try:
            app_user = Users.objects.get(auth_user_id=auth_user_id)
            project = Project.objects.get(id=project_id)
        except (Users.DoesNotExist, Project.DoesNotExist):
            return False

        if app_user.is_super:
            return True

        return (
            Project_member.objects.filter(user=app_user, project=project).exists()
            or Workspace_member.objects.filter(user=app_user, workspace=project.workspace).exists()
            or Enterprise_member.objects.filter(user=app_user, enterprise=project.workspace.enterprise).exists()
            or project.owner_id == app_user.id
        )


class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4401)
            return

        self.chat_id = int(self.scope["url_route"]["kwargs"]["chat_id"])
        can_access = await self._user_is_chat_member(user.id, self.chat_id)
        if not can_access:
            await self.close(code=4403)
            return

        self.group_name = f"chat_{self.chat_id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        await self.send_json({"type": "connection.ready", "chat_id": self.chat_id})

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content, **kwargs):
        if content.get("type") == "ping":
            await self.send_json({"type": "pong"})

    async def chat_message(self, event):
        await self.send_json(event["payload"])

    @database_sync_to_async
    def _user_is_chat_member(self, auth_user_id, chat_id):
        try:
            app_user = Users.objects.get(auth_user_id=auth_user_id)
            return Chat.objects.filter(id=chat_id, members=app_user).exists()
        except Users.DoesNotExist:
            return False