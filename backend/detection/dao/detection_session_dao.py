from repositories.base_repository import BaseRepository
from detection.models import DetectionSession


class DetectionSessionDAO(BaseRepository):
    """
    Data access for DetectionSession rows — the parent record for a
    single Start -> Stop detection run.
    """

    model = DetectionSession

    def get_running_sessions(self):
        """Return all sessions currently marked as RUNNING."""
        return self.model.objects.filter(status=DetectionSession.Status.RUNNING)

    def stop_session(self, session, ended_at, avg_fps, total_detections):
        """
        Mark a session as stopped and record its final stats. Called
        by the service layer when the operator clicks Stop Detection.
        """
        session.status = DetectionSession.Status.STOPPED
        session.ended_at = ended_at
        session.avg_fps = avg_fps
        session.total_detections = total_detections
        session.save(update_fields=["status", "ended_at", "avg_fps", "total_detections"])
        return session

    def mark_failed(self, session):
        """Mark a session as failed, e.g. if the camera source errors out."""
        session.status = DetectionSession.Status.FAILED
        session.save(update_fields=["status"])
        return session