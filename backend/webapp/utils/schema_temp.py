from drf_spectacular.utils import extend_schema, extend_schema_view

def schema_temp_querys(resource_name: str):
    return extend_schema_view(
        list=extend_schema(
            summary=f"List {resource_name}",
            description=f"Returns a list of {resource_name}.",
            tags=[resource_name]
        ),
        retrieve=extend_schema(
            summary=f"Retrieve {resource_name}",
            description=f"Returns a specific {resource_name} by ID.",
            tags=[resource_name]
        ),
        create=extend_schema(
            summary=f"Create {resource_name}",
            description=f"Creates a new {resource_name}.",
            tags=[resource_name]
        ),
        update=extend_schema(
            summary=f"Update {resource_name}",
            description=f"Updates an existing {resource_name}.",
            tags=[resource_name]
        ),
        partial_update=extend_schema(
            summary=f"Partially update {resource_name}",
            description=f"Partially updates an existing {resource_name}.",
            tags=[resource_name]
        ),
        destroy=extend_schema(
            summary=f"Delete {resource_name}",
            description=f"Deletes a {resource_name}.",
            tags=[resource_name]
        ),
    )