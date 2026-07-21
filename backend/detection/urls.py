from django.urls import path
from . import views

urlpatterns = [
    path("detection/stats/", views.get_dashboard_stats, name="dashboard-stats"),
    path("detection/sessions/start/", views.start_session, name="start-session"),
    path("detection/sessions/upload/", views.upload_session, name="upload-session"),
    path("detection/sessions/<int:session_id>/stop/", views.stop_session, name="stop-session"),
    path("detection/sessions/<int:session_id>/stream/", views.stream_session, name="stream-session"),
]
