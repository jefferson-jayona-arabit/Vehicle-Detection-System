# detection/admin.py

from django.contrib import admin
from .models import VehicleType, Camera, DetectionSession, VehicleDetection

admin.site.register(VehicleType)
admin.site.register(Camera)
admin.site.register(DetectionSession)
admin.site.register(VehicleDetection)