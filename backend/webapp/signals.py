from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver
from django.utils import timezone

from webapp.models import Task, Task_Comments, Workspace_member, Project_member


def _publish_project_event(project_id, payload):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return
    async_to_sync(channel_layer.group_send)(
        f"project_{project_id}",
        {
            "type": "task_event",
            "payload": payload,
        },
    )


@receiver(post_save, sender=Task)
def task_saved(sender, instance, created, **kwargs):
    _publish_project_event(
        instance.project_id,
        {
            "type": "task.created" if created else "task.updated",
            "task": {
                "id": instance.id,
                "project_id": instance.project_id,
                "name": instance.name,
                "status": instance.status,
                "priority": instance.priority,
            },
            "timestamp": timezone.now().isoformat(),
        },
    )


@receiver(post_delete, sender=Task)
def task_deleted(sender, instance, **kwargs):
    _publish_project_event(
        instance.project_id,
        {
            "type": "task.deleted",
            "task": {
                "id": instance.id,
                "project_id": instance.project_id,
            },
            "timestamp": timezone.now().isoformat(),
        },
    )


@receiver(post_save, sender=Task_Comments)
def comment_saved(sender, instance, created, **kwargs):
    _publish_project_event(
        instance.task.project_id,
        {
            "type": "comment.created" if created else "comment.updated",
            "comment": {
                "id": instance.id,
                "task_id": instance.task_id,
                "user_id": instance.user_id,
                "comment": instance.comment,
            },
            "timestamp": timezone.now().isoformat(),
        },
    )


@receiver(post_delete, sender=Task_Comments)
def comment_deleted(sender, instance, **kwargs):
    _publish_project_event(
        instance.task.project_id,
        {
            "type": "comment.deleted",
            "comment": {
                "id": instance.id,
                "task_id": instance.task_id,
            },
            "timestamp": timezone.now().isoformat(),
        },
    )


def _publish_user_event(user_id, payload):
    channel_layer = get_channel_layer()
    if not channel_layer:
        return
    async_to_sync(channel_layer.group_send)(
        f"user_{user_id}",
        {
            "type": "user_event",
            "payload": payload,
        },
    )


@receiver(post_save, sender=Workspace_member)
def workspace_member_saved(sender, instance, created, **kwargs):
    if created:
        _publish_user_event(
            instance.user_id,
            {"type": "membership.changed", "resource": "workspace"},
        )


@receiver(post_delete, sender=Workspace_member)
def workspace_member_deleted(sender, instance, **kwargs):
    _publish_user_event(
        instance.user_id,
        {"type": "membership.changed", "resource": "workspace"},
    )


@receiver(post_save, sender=Project_member)
def project_member_saved(sender, instance, created, **kwargs):
    if created:
        _publish_user_event(
            instance.user_id,
            {"type": "membership.changed", "resource": "project"},
        )


@receiver(post_delete, sender=Project_member)
def project_member_deleted(sender, instance, **kwargs):
    _publish_user_event(
        instance.user_id,
        {"type": "membership.changed", "resource": "project"},
    )