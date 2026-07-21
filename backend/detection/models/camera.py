from django.db import models


class Camera(models.Model):
    """
    A registered camera source: local webcam or a network RTSP/IP camera.
    Video/image uploads do NOT create a Camera row — they attach directly
    to a DetectionSession instead.
    """

    class CameraType(models.TextChoices):
        WEBCAM = "WEBCAM", "Webcam"
        IP_CAMERA = "IP_CAMERA", "IP Camera"
        RTSP = "RTSP", "RTSP"

    class Status(models.TextChoices):
        ONLINE = "ONLINE", "Online"
        OFFLINE = "OFFLINE", "Offline"
        ERROR = "ERROR", "Error"

    name = models.CharField(max_length=150)
    camera_type = models.CharField(
        max_length=20, choices=CameraType.choices, default=CameraType.WEBCAM
    )
    source_url = models.CharField(max_length=500, null=True, blank=True)
    device_index = models.IntegerField(null=True, blank=True, default=0)
    is_enabled = models.BooleanField(default=True)
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.OFFLINE
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "cameras"
        ordering = ["-created_at"]

    def __str__(self):
        return self.name