"""
Generic base repository providing standard CRUD operations for any
Django model. Per-model DAOs inherit from this and add only the
queries specific to that model, keeping DAO classes thin.
"""


class BaseRepository:
    """
    Wraps a Django model's manager with a consistent CRUD interface.
    Subclasses set `model` to the Django model class they manage.
    """

    model = None  # Must be set by subclasses

    def get_all(self):
        """Return all rows for this model."""
        return self.model.objects.all()

    def get_by_id(self, pk):
        """Return a single row by primary key, or None if not found."""
        return self.model.objects.filter(pk=pk).first()

    def create(self, **kwargs):
        """Create and persist a new row, returning the created instance."""
        return self.model.objects.create(**kwargs)

    def update(self, instance, **kwargs):
        """Update fields on an existing instance and save it."""
        for field, value in kwargs.items():
            setattr(instance, field, value)
        instance.save()
        return instance

    def delete(self, instance):
        """Delete a row given its instance."""
        instance.delete()

    def filter(self, **kwargs):
        """Return a queryset filtered by arbitrary field lookups."""
        return self.model.objects.filter(**kwargs)