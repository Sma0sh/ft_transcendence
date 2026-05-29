from rest_framework.authentication import SessionAuthentication

class BrowsableAPISessionAuthentication(SessionAuthentication):
    ALLOWED_PATHS = ('/api/schema/', '/api/docs/', '/api/redoc/')

    def authenticate(self, request):
        accept = request.META.get('HTTP_ACCEPT', '')
        path = request.path
        referer = request.META.get('HTTP_REFERER', '')

        is_browser = 'text/html' in accept
        is_schema = any(path.startswith(p) for p in self.ALLOWED_PATHS)
        is_swagger_request = any(p in referer for p in self.ALLOWED_PATHS)

        if not is_browser and not is_schema and not is_swagger_request:
            return None
        return super().authenticate(request)