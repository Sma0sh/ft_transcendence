from django.urls import path
from webapp import views

urlpatterns = [
    path("api/roles/<int:pk>/", views.RoleApiView.as_view(), name='role-detail'),
]