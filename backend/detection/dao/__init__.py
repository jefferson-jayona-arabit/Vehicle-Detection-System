"""
Exposes all DAO classes at the package level for convenient imports
in the service layer, e.g. `from detection.dao import CameraDAO`.
"""

from .camera_dao import CameraDAO
from .vehicle_type_dao import VehicleTypeDAO
from .detection_session_dao import DetectionSessionDAO
from .vehicle_detection_dao import VehicleDetectionDAO

__all__ = ["CameraDAO", "VehicleTypeDAO", "DetectionSessionDAO", "VehicleDetectionDAO"]