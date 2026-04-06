from rest_framework.throttling import SimpleRateThrottle

class APIKeyRateThrottle(SimpleRateThrottle):
	scope = 'api_key'

	def get_cache_key(self, request, view):
		api_key = request.headers.get('Authorization')

		if not api_key or not api_key.startswith("Api-Key "):
			return None

		return f'throttle_{api_key}'