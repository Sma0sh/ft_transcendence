
from rest_framework.authentication import SessionAuthentication


class BrowsableAPISessionAuthentication(SessionAuthentication):
    def authenticate(self, request):
        accept = request.META.get('HTTP_ACCEPT', '')
        if 'text/html' not in accept:
            return None
        return super().authenticate(request)