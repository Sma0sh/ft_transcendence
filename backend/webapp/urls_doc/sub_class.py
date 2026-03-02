from drf_spectacular.views import SpectacularAPIView
from drf_spectacular.generators import SchemaGenerator

class CustomSchemaGenerator(SchemaGenerator):
    """Generator that allows dynamic title/description per instance."""
    def __init__(self, *args, **kwargs):
        self._custom_title = kwargs.pop("custom_title", None)
        self._custom_description = kwargs.pop("custom_description", None)
        super().__init__(*args, **kwargs)

    def get_schema(self, request=None, public=False):
        if self._custom_title:
            self.title = self._custom_title
        if self._custom_description:
            self.description = self._custom_description
        return super().get_schema(request=request, public=public)

class PublicSchemaView(SpectacularAPIView):
    generator_class = CustomSchemaGenerator
    generator_kwargs = {
        "custom_title": "Client Documentation",
        "custom_description": "Documentation page for HTTP methods for client"
    }

class AdminSchemaView(SpectacularAPIView):
    generator_class = CustomSchemaGenerator
    generator_kwargs = {
        "custom_title": "Admin Documentation",
        "custom_description": "Documentation page for HTTP methods for admin"
    }