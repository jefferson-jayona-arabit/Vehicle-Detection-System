from repositories.base_repository import BaseRepository
from detection.models import Camera


class CameraDAO(BaseRepository):
    """
    Data access for Camera rows. Only Camera-specific queries live
    here — generic CRUD comes from BaseRepository.
    """

    model = Camera

    def get_enabled_cameras(self):
        """Return only cameras marked as enabled, most recent first."""
        return self.model.objects.filter(is_enabled=True)

    def get_default_webcam(self):
        """Return the first enabled webcam-type camera, if one exists."""
        return self.model.objects.filter(
            camera_type=Camera.CameraType.WEBCAM, is_enabled=True
        ).first()

    def update_status(self, camera, status):
        """Convenience method to update just a camera's status field."""
        camera.status = status
        camera.save(update_fields=["status", "updated_at"])
        return camera