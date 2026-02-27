from django.urls import path
from rest_framework.urlpatterns import format_suffix_patterns
from . import views


urlpatterns = [
	path('', views.all_user),
	path('login/', views.login, name='login'),
	path('roles/<int:pk>/', views.RoleApiView.as_view(), name='role-detail'),
]

urlpatterns = format_suffix_patterns(urlpatterns)