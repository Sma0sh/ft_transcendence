from django.urls import path, include
from rest_framework import routers
from webapp import views

public_router = routers.DefaultRouter()
#public_router.register(r'apirole', views.RoleApiView)

urlpatterns = [
    path("", include(public_router.urls)),
    path('roles/<int:pk>/', views.RoleApiView.as_view(), name='role-detail'),
]