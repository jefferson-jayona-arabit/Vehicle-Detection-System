"""
Exposes all detection models at the package level so imports elsewhere
can do `from detection.models import Camera` instead of reaching into
each submodule individually.
"""

from .camera import Camera
from .vehicle_type import VehicleType
from .detection_session import DetectionSession
from .vehicle_detection import VehicleDetection

__all__ = ["Camera", "VehicleType", "DetectionSession", "VehicleDetection"]