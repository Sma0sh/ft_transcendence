from django.shortcuts import render
from django.http import HttpResponse
from django.db.models import Q
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from webapp.models import Workspace, Workspace_member, Users, Project, Project_member, Task, Enterprise, Enterprise_member
from webapp.serializers import WorkspaceSerializer, Workspace_memberSerializer, UsersSerializer, ProjectSerializer, Project_memberSerializer, TaskSerializer, EnterpriseSerializer, Enterprise_memberSerializer, LoginRequestSerealizer, LoginResponseSerealizer
from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.auth import login as django_login
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from rest_framework.permissions import BasePermission, SAFE_METHODS


class CanManageUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        try:
            app_user = Users.objects.get(auth_user=request.user)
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
    filterset_fields = ['id', "is_super", 'first_name', 'last_name', 'email', 'password', 'last_password', 'workspaces', 'projects', 'projects_owned', 'tasks', 'created_tasks']
    
    def get_queryset(self):
        '''Only shows user if the same enterprise'''
        if not self.request.user or not self.request.user.is_authenticated: #FOR API KEY
            return Users.objects.none()
        try:
            app_user = Users.objects.get(auth_user=self.request.user)
        except Users.DoesNotExist:
            return Users.objects.none()
        if app_user.is_super:
            return Users.objects.all()
        user_enterprises = Enterprise_member.objects.filter(user=app_user).values_list('enterprise_id', flat=True)
        return Users.objects.filter(enterprise__enterprise_id__in=user_enterprises).distinct()

    def get_serializer_context(self):
        """
        Override to add relationship context flags:
        - show_all: if requesting self or admin
        - workspace_colleague: if in same workspace
        - enterprise_colleague: if in same enterprise only
        """
        context = super().get_serializer_context()
        context['action'] = self.action
        try:
            app_user = Users.objects.get(auth_user=self.request.user)
            context['requester_user_id'] = app_user.id
        except Users.DoesNotExist:
            return context
        if self.action == 'list':
            if app_user.is_super:
                context['show_all'] = True
            else:
                context['enterprise_colleague'] = True
            return context
        if self.action == 'retrieve':
            requested_user_id = self.kwargs.get('pk')
            if requested_user_id:
                try:
                    requested_user = Users.objects.get(id=requested_user_id)
                except Users.DoesNotExist:
                    return context
                if requested_user.id == app_user.id or app_user.is_super :
                    context['show_all'] = True
                else:
                    # Check if in same workspace
                    same_workspace = Workspace_member.objects.filter(
                        workspace__workspace_members__user=app_user,
                        user=requested_user
                    ).exists()
                    if same_workspace:
                        context['workspace_colleague'] = True
                    else:
                        context['enterprise_colleague'] = True
        return context

# self resquest must have /me
    @action(detail=False, methods=['get'], url_path='me')
    def me(self, request):
        try:
            app_user = Users.objects.get(auth_user=request.user)
        except Users.DoesNotExist:
            return Response({"error": "User profile not found"}, status=404)
        serializer = self.get_serializer(
            app_user,
            context={**self.get_serializer_context(), 'show_all': True, 'requester_user_id': app_user.id}
        )
        return Response(serializer.data)
