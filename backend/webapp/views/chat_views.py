from django.db.models import Count
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from webapp.models import Chat, Message, Users
from webapp.serializers import ChatSerializer, MessageSerializer


def _get_app_user(request):
    return Users.objects.get(auth_user=request.user)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def chats(request):
    me = _get_app_user(request)

    if request.method == 'GET':
        user_chats = Chat.objects.filter(members=me).prefetch_related('members', 'messages')
        serializer = ChatSerializer(user_chats, many=True, context={'request': request})
        return Response(serializer.data)

    # POST — get or create a DM with another user
    other_user_id = request.data.get('other_user_id')
    if not other_user_id:
        return Response({'error': 'other_user_id required'}, status=status.HTTP_400_BAD_REQUEST)

    other = get_object_or_404(Users, id=other_user_id)

    existing = (
        Chat.objects
        .filter(members=me)
        .filter(members=other)
        .annotate(cnt=Count('members'))
        .filter(cnt=2)
        .first()
    )

    if existing:
        return Response(ChatSerializer(existing, context={'request': request}).data)

    chat = Chat.objects.create()
    chat.members.add(me, other)
    return Response(
        ChatSerializer(chat, context={'request': request}).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def chat_messages(request, chat_id):
    me = _get_app_user(request)
    chat = get_object_or_404(Chat, id=chat_id, members=me)
    messages = chat.messages.select_related('sender').order_by('sent_at')
    return Response(MessageSerializer(messages, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request):
    me = _get_app_user(request)
    chat_id = request.data.get('chat_id')
    content = (request.data.get('content') or '').strip()

    if not chat_id:
        return Response({'error': 'chat_id required'}, status=status.HTTP_400_BAD_REQUEST)
    if not content:
        return Response({'error': 'content required'}, status=status.HTTP_400_BAD_REQUEST)

    chat = get_object_or_404(Chat, id=chat_id, members=me)
    message = Message.objects.create(chat=chat, sender=me, content=content)

    payload = {
        'type': 'chat.message',
        'id': message.id,
        'chat_id': chat.id,
        'sender': {
            'id': me.id,
            'first_name': me.first_name,
            'last_name': me.last_name,
        },
        'content': message.content,
        'sent_at': str(message.sent_at),
    }

    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"chat_{chat_id}",
        {"type": "chat_message", "payload": payload},
    )

    return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)
