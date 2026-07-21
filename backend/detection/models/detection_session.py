from django.db import models
from .camera import Camera


class DetectionSession(models.Model):
    """
    Represents a single Start -> Stop detection run, whether from a live
    camera (webcam/RTSP) or an uploaded video/image. This is the parent
    record that VehicleDetection events attach to.
    """

    class SourceType(models.TextChoices):
        WEBCAM = "WEBCAM", "Webcam"
        RTSP = "RTSP", "RTSP"
        VIDEO_UPLOAD = "VIDEO_UPLOAD", "Video Upload"
        IMAGE_UPLOAD = "IMAGE_UPLOAD", "Image Upload"

    class Status(models.TextChoices):
        RUNNING = "RUNNING", "Running"
        STOPPED = "STOPPED", "Stopped"
        FAILED = "FAILED", "Failed"

    camera = models.ForeignKey(
        Camera, on_delete=models.SET_NULL, null=True, blank=True, related_name="sessions"
    )
    source_type = models.CharField(max_length=20, choices=SourceType.choices)
    source_file_path = models.CharField(max_length=500, null=True, blank=True)
    confidence_threshold = models.DecimalField(max_digits=3, decimal_places=2, default=0.50)
    nms_threshold = models.DecimalField(max_digits=3, decimal_places=2, default=0.45)
    started_at = models.DateTimeField(auto_now_add=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    avg_fps = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    total_detections = models.IntegerField(default=0)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.RUNNING
    )

    class Meta:
        db_table = "detection_sessions"
        ordering = ["-started_at"]

    def __str__(self):
        return f"Session #{self.id} ({self.source_type}, {self.status})"