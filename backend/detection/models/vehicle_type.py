from django.db import models


class VehicleType(models.Model):
    """
    Lookup table for YOLOv11 detection classes (car, bus, truck, etc).
    Seeded once via a data migration; rarely written to afterward.
    """

    name = models.CharField(max_length=50, unique=True)
    display_name = models.CharField(max_length=100)
    yolo_class_id = models.IntegerField(help_text="Maps to YOLOv11/COCO class index")
    color_hex = models.CharField(max_length=7, default="#00FF00")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "vehicle_types"
        ordering = ["yolo_class_id"]

    def __str__(self):
        # Human-readable representation for Django admin and shell debugging
        return self.display_name