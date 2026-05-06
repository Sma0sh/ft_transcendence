from django.contrib.auth.models import User
from rest_framework_simplejwt.tokens import RefreshToken
from webapp.models import Users

def generate_tokens_for_user(app_user):
    django_user = app_user.auth_user

    if not django_user:
        raise Exception("Users object has no linked auth_user")

    if not hasattr(app_user, 'auth_user') or app_user.auth_user is None:
        app_user.auth_user = django_user
        app_user.save()

    refresh = RefreshToken.for_user(django_user)

    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }

def get_app_user(request):
    if not request.user or not request.user.is_authenticated:
        return None
    return Users.objects.filter(auth_user=request.user).first()