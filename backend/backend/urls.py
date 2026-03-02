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
from drf_spectacular.views import SpectacularSwaggerView, SpectacularRedocView
from webapp.urls_doc.sub_class import PublicSchemaView, AdminSchemaView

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
    #documentation for client (api_key)
    path("api/schema/public", PublicSchemaView.as_view(urlconf="webapp.urls_doc.urls_public"), name='schema_public'),
    path("api/docs/public", SpectacularSwaggerView.as_view(url_name='schema_public'),  name='swagger_ui_public'),
    path("api/redoc/public", SpectacularRedocView.as_view(url_name="schema_public"), name="redoc_public"),
    #documentation for admin (login)
    path("api/schema/admin", AdminSchemaView.as_view(urlconf="webapp.urls_doc.urls_admin"), name='schema_admin'),
    path("api/docs/admin", SpectacularSwaggerView.as_view(url_name='schema_admin'),  name='swagger_ui_admin'),
    path("api/redoc/admin", SpectacularRedocView.as_view(url_name="schema_admin"), name="redoc_admin"),
]