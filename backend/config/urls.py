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
from rest_framework.permissions import IsAdminUser
from django.urls import path, include
from webapp import views
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView
from django.conf import settings
from django.conf.urls.static import static
import json

class AdminSwaggerView(SpectacularSwaggerView):
    def get(self, request, *args, **kwargs):
        response = super().get(request, *args, **kwargs)
        response.data['settings'] = json.dumps({
            "supportedSubmitMethods": []
        })
        return response

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include('webapp.urls')),
    path("api-auth/", include("rest_framework.urls", namespace="rest_framework")),

    #documentation for client (api_key)

    path("api/schema/public/", SpectacularAPIView.as_view(
        urlconf="webapp.urls_doc.urls_public",
        custom_settings={
            'TITLE': 'Public API',
            'DESCRIPTION': 'Public endpoints only',
            'VERSION': '1.0.0',
            'SECURITY': [{"ApiKeyAuth": []}],
            'AUTHENTICATION_WHITELIST': [],
        }
    ), name='schema_public'),

    path("api/docs/public/", SpectacularSwaggerView.as_view(url_name='schema_public'),  name='swagger_ui_public'),
    path("api/redoc/public/", SpectacularRedocView.as_view(url_name="schema_public"), name="redoc_public"),

    #documentation for admin (login)
    
    path("api/schema/admin/", SpectacularAPIView.as_view(urlconf="webapp.urls_doc.urls_admin", 
        custom_settings={
            'TITLE': 'Admin API', 
            'DESCRIPTION': 'Admin endpoints only'
        }, 
        permission_classes=[IsAdminUser]
    ), name='schema_admin'),

    path("api/docs/admin/", AdminSwaggerView.as_view(
        url_name='schema_admin',
        permission_classes=[IsAdminUser]
    ), name='swagger_ui_admin'),

    path("api/redoc/admin/", SpectacularRedocView.as_view(url_name="schema_admin", permission_classes=[IsAdminUser]), name="redoc_admin"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)