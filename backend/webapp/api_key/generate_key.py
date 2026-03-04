from rest_framework_api_key.models import APIKey

key, generated_key = APIKey.objects.create_key(name="Main_Key")
print(generated_key)