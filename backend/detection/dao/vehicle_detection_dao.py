from django.db.models import Count
from django.utils import timezone
from datetime import timedelta

from repositories.base_repository import BaseRepository
from detection.models import VehicleDetection


class VehicleDetectionDAO(BaseRepository):
    """
    Data access for individual VehicleDetection event rows. This is
    the highest-volume table and backs the dashboard's stat cards
    and charts, so most methods here are aggregation queries.
    """

    model = VehicleDetection

    def get_by_session(self, session_id):
        """Return all detections belonging to a given session."""
        return self.model.objects.filter(session_id=session_id)

    def count_all(self):
        """Total detection count across all sessions (all time)."""
        return self.model.objects.count()

    def count_today(self):
        """Total detection count for the current calendar day."""
        today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
        return self.model.objects.filter(detected_at__gte=today_start).count()

    def count_by_vehicle_type_name(self, name):
        """Total detection count for a specific vehicle type, by name."""
        return self.model.objects.filter(vehicle_type__name=name).count()

    def get_distribution(self):
        """
        Return detection counts grouped by vehicle type display name —
        powers the dashboard's VehicleDistributionChart (donut chart).
        """
        return (
            self.model.objects.values("vehicle_type__display_name")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

    def get_today_trend_by_hour(self):
        """
        Return detection counts for today, grouped by hour — powers
        the DailyTrendChart. Uses Python-side grouping since MySQL's
        date-trunc syntax varies by version.
        """
        today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
        detections = self.model.objects.filter(detected_at__gte=today_start).values(
            "detected_at"
        )

        hourly_counts = {}
        for row in detections:
            hour_label = row["detected_at"].strftime("%H:00")
            hourly_counts[hour_label] = hourly_counts.get(hour_label, 0) + 1

        return [{"time": hour, "count": count} for hour, count in sorted(hourly_counts.items())]

    def bulk_create(self, detection_objects):
        """
        Insert many VehicleDetection rows in a single query — used by
        the detection service to persist all boxes found in a frame
        without one INSERT per box.
        """
        return self.model.objects.bulk_create(detection_objects)