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
from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework_api_key.permissions import HasAPIKey
from webapp.utils.schema_temp import schema_temp_querys
from rest_framework.permissions import BasePermission, SAFE_METHODS
from webapp.utils.auth import get_app_user
import django_filters

class CanManageEnterprise(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        enterprise_obj = obj if isinstance(obj, Enterprise) else getattr(obj, 'enterprise', None)
        if enterprise_obj is None:
            return False
        try:
            app_user = get_app_user(request)
        except Users.DoesNotExist:
            return False
        if app_user.is_super:
            return True
        return Enterprise_member.objects.filter(
            user=app_user,
            role="admin",
            enterprise=enterprise_obj
        ).exists()

class EnterpriseMemberFilter(django_filters.FilterSet):
    enterprise = django_filters.NumberFilter(field_name='enterprise__id')
    user = django_filters.NumberFilter(field_name='user__id')

    class Meta:
        model = Enterprise_member
        fields = ['enterprise', 'user']

@schema_temp_querys("Enterprise")
class EnterpriseViewSet(viewsets.ModelViewSet):
    queryset = Enterprise.objects.all().order_by("id")
    serializer_class = EnterpriseSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageEnterprise]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['id', 'name', 'enterprise_members', 'enterprise_workspaces']

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Enterprise.objects.none()

        app_user = Users.objects.filter(auth_user=self.request.user).first()

        if not app_user:
            return Enterprise.objects.none()

        if app_user.is_super:
            return Enterprise.objects.all()

        return Enterprise.objects.filter(
            enterprise_members__user=app_user
        ).distinct()

@schema_temp_querys("Enterprise Member")
class Enterprise_memberViewSet(viewsets.ModelViewSet):
    queryset = Enterprise_member.objects.all().order_by("id")
    serializer_class = Enterprise_memberSerializer
    permission_classes = [permissions.IsAuthenticated, CanManageEnterprise]
    filter_backends = [DjangoFilterBackend]
    filterset_class = EnterpriseMemberFilter

    def get_queryset(self):
        if not self.request.user or not self.request.user.is_authenticated:
            return Enterprise_member.objects.none()

        app_user = Users.objects.filter(auth_user=self.request.user).first()

        if not app_user:
            return Enterprise_member.objects.none()

        if app_user.is_super:
            return Enterprise_member.objects.all().order_by("id")

        user_enterprises = Enterprise_member.objects.filter(
            user=app_user
        ).values_list('enterprise_id', flat=True)

        return Enterprise_member.objects.filter(
            enterprise_id__in=user_enterprises
        ).order_by("id")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['action'] = self.action
        context['enterprise_member'] = True

        if self.request.user and self.request.user.is_authenticated:
            app_user = Users.objects.filter(auth_user=self.request.user).first()

            if app_user:
                context['requester_user_id'] = app_user.id

        return context

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        app_user = instance.user

        response = super().destroy(request, *args, **kwargs)
        app_user.delete()
        return response