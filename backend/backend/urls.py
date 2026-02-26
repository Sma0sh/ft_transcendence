"""
URL configuration for backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from webapp import views
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

router = routers.DefaultRouter()
router.register(r"workspaces", views.WorkspaceViewSet)
router.register(r"roles", views.RoleViewSet)
router.register(r"users", views.UsersViewSet)
router.register(r"projects", views.ProjectViewSet)
router.register(r"project_memberships", views.Project_membershipViewSet)
router.register(r"tasks", views.TaskViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
	path("api/", include('webapp.urls')),
    path("", include(router.urls)),
	path("api-auth/", include("rest_framework.urls", namespace="rest_framework")),
    #swagger
    path("api/schema/", SpectacularAPIView.as_view(), name='schema'),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name='schema'),  name='swagger-ui'),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]