from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.utils import timezone
from webapp.models import Users

@api_view(['POST'])
def heartbeat(request):
    try:
        user_profile = Users.objects.get(auth_user=request.user)
        user_profile.last_seen = timezone.now()
        user_profile.save(update_fields=['last_seen'])
    except Users.DoesNotExist:
        pass
    return Response({'status': 'ok'})