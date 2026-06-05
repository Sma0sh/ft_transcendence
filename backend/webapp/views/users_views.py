from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerializer, LoginResponseSerializer
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view, action, permission_classes
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated
from webapp.utils.auth import get_app_user
import logging

logger = logging.getLogger(__name__)


class CanManageUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False
        if app_user.is_super or app_user == obj:
            return True
        enterprise_admin = Enterprise_member.objects.filter(
            user=app_user,
            role="admin",
            enterprise__enterprise_members__user=obj
        ).exists()
        workspace_admin = Workspace_member.objects.filter(
            user=app_user,
            role="admin",
            workspace__workspace_members__user=obj
        ).exists()
        return enterprise_admin or workspace_admin

@schema_temp_querys("Users")
class UsersViewSet(viewsets.ModelViewSet):
    queryset = Users.objects.all().order_by("id")
    serializer_class = UsersSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageUser]
    filter_backends = [DjangoFilterBackend]
    # NOTE: password/last_password/is_super removed — filterable sensitive fields
    # would allow blind extraction of hashes via filter oracle attacks.
    filterset_fields = [
        'id', 'first_name', 'last_name', 'email',
        'workspaces', 'projects',
        'projects_owned', 'tasks', 'created_tasks', 'enterprise'
        ]

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Users.objects.none()

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return Users.objects.none()

        if app_user.is_super:
            return Users.objects.all()

        user_enterprises = Enterprise_member.objects.filter(
            user=app_user
        ).values_list('enterprise_id', flat=True)

        enterprise_user_ids = Enterprise_member.objects.filter(
            enterprise__id__in=user_enterprises
        ).values_list('user_id', flat=True)

        return Users.objects.filter(
            Q(id=app_user.id) |
            Q(id__in=enterprise_user_ids)
        ).distinct()

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action
        context['request'] = self.request

        if not self.request.user or not self.request.user.is_authenticated:
            return context

        app_user = Users.objects.filter(auth_user=self.request.user).first()
        if not app_user:
            return context

        context['requester_user_id'] = app_user.id

        if self.action == 'list':
            context['show_all'] = bool(app_user.is_super)
            context['enterprise_member'] = not app_user.is_super
            return context

        if self.action == 'retrieve':
            requested_user_id = self.kwargs.get('pk')

            if requested_user_id:
                try:
                    requested_user = Users.objects.get(id=requested_user_id)

                    if requested_user.id == app_user.id or app_user.is_super:
                        context['show_all'] = True
                    else:
                        same_workspace = Workspace_member.objects.filter(
                            workspace__workspace_members__user=app_user,
                            user=requested_user
                        ).exists()

                        if same_workspace:
                            context['workspace_member'] = True
                        else:
                            context['enterprise_member'] = True

                except Users.DoesNotExist:
                    pass

        return context

    @action(detail=False, methods=['get'], url_path='me')
    def me(self, request):
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return Response(
                {"detail": "User profile not found or not linked"},
                status=404
            )
        except Exception as e:
            logger.exception("users/me: unexpected error")
            return Response(
                {"detail": "User profile not found or not linked"},
                status=404
            )

        serializer = self.get_serializer(
            app_user,
            context={
                **self.get_serializer_context(),
                "show_all": True,
                "requester_user_id": app_user.id
            }
        )

        return Response(serializer.data)
    

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def addFriend(self, request):
        try:
            app_user = get_app_user(request)
            friend = Users.objects.get(id=request.data.get('friend_id'))
        except Users.DoesNotExist:
            return Response({"detail": "User not found"}, status=404)
        app_user.friends.add(friend)
        app_user.save()
        return Response({"success": True}, status=201)


    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def getFriends(self, request):
        try:
            me = get_app_user(request)
        except Users.DoesNotExist:
            return Response({"detail": "User not found"}, status=404)
        try:
            serializer = UsersSerializer(
                me.friends.all(),
                many=True,
                context={
                    **self.get_serializer_context(),
                    "show_all": True,
                    "requester_user_id": me.id
                }
            )
            return Response({"success": serializer.data}, status=200)
        except Exception as e:
            logger.exception("get_friends: unexpected error for user %s", getattr(me, 'id', None))
            return Response({"error": "Failed to fetch friends.", "detail": str(e)}, status=500)


    @action(detail=False, methods=['put'], permission_classes=[IsAuthenticated])
    def rmFriend(self, request):
        try:
            app_user = get_app_user(request)
            friend = Users.objects.get(id=request.data.get('friend_id'))
        except Users.DoesNotExist:
            return Response({"detail": "User not found"}, status=404)
        app_user.friends.remove(friend)
        app_user.save()
        return Response({"success": True}, status=200)