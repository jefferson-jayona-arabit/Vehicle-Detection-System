from repositories.base_repository import BaseRepository
from detection.models import VehicleType


class VehicleTypeDAO(BaseRepository):
    """
    Data access for VehicleType lookup rows. This table is mostly
    read-only after seeding, so most methods here are lookups.
    """

    model = VehicleType

    def get_by_yolo_class_id(self, yolo_class_id):
        """
        Look up a VehicleType by its YOLO/COCO class index — used by
        the detection service to map raw model output to a DB row.
        """
        return self.model.objects.filter(yolo_class_id=yolo_class_id).first()

    def get_by_name(self, name):
        """Look up a VehicleType by its internal name (e.g. 'car')."""
        return self.model.objects.filter(name=name).first()