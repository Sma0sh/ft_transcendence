from django.contrib.auth.models import User
from rest_framework_simplejwt.tokens import RefreshToken

def generate_tokens_for_user(app_user):
    django_user, _ = User.objects.get_or_create(
        username=app_user.email,
        defaults={'email': app_user.email}
    )

    if not hasattr(app_user, 'auth_user') or app_user.auth_user is None:
        app_user.auth_user = django_user
        app_user.save()

    refresh = RefreshToken.for_user(django_user)

    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }