from django.db import models
from .detection_session import DetectionSession
from .vehicle_type import VehicleType


class VehicleDetection(models.Model):
    """
    A single detected object in a single processed frame: one row per
    bounding box per frame. This is the highest-volume table and drives
    the dashboard's stat cards and charts.
    """

    session = models.ForeignKey(
        DetectionSession, on_delete=models.CASCADE, related_name="detections"
    )
    vehicle_type = models.ForeignKey(
        VehicleType, on_delete=models.PROTECT, related_name="detections"
    )
    confidence = models.DecimalField(max_digits=5, decimal_places=4)
    tracking_id = models.IntegerField(null=True, blank=True)
    bbox_x = models.IntegerField()
    bbox_y = models.IntegerField()
    bbox_width = models.IntegerField()
    bbox_height = models.IntegerField()
    screenshot_path = models.CharField(max_length=500, null=True, blank=True)
    detected_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "vehicle_detections"
        ordering = ["-detected_at"]
        indexes = [
            models.Index(fields=["session"]),
            models.Index(fields=["vehicle_type"]),
            models.Index(fields=["detected_at"]),
        ]

    def __str__(self):
        return f"{self.vehicle_type.name} @ {self.confidence} (session #{self.session_id})"