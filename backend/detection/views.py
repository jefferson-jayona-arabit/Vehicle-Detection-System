import json
from pathlib import Path

from django.conf import settings
from django.db.models import Count
from django.http import JsonResponse, StreamingHttpResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import Camera, DetectionSession, VehicleDetection
from .services import DetectionRunner, get_runner, start_runner


def error(message, status=400):
    return JsonResponse({"message": message}, status=status)


@require_GET
def get_dashboard_stats(request):
    detections = VehicleDetection.objects.select_related("vehicle_type")
    grouped = detections.values("vehicle_type__name", "vehicle_type__display_name").annotate(value=Count("id")).order_by("-value")
    today = timezone.localdate()
    hourly = {}
    for detected_at in detections.filter(detected_at__date=today).values_list("detected_at", flat=True):
        label = timezone.localtime(detected_at).strftime("%H:00")
        hourly[label] = hourly.get(label, 0) + 1
    counts = {row["vehicle_type__name"].lower(): row["value"] for row in grouped}
    return JsonResponse({
        "total": detections.count(), "cars": counts.get("car", 0), "motorcycles": counts.get("motorcycle", 0),
        "trucksBuses": counts.get("truck", 0) + counts.get("bus", 0), "today": detections.filter(detected_at__date=today).count(),
        "distribution": [{"name": row["vehicle_type__display_name"], "value": row["value"]} for row in grouped],
        "trend": [{"time": hour, "count": count} for hour, count in sorted(hourly.items())],
    })


@csrf_exempt
@require_POST
def start_session(request):
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return error("Request body must be valid JSON.")
    source_type = payload.get("source_type")
    if source_type not in {"WEBCAM", "RTSP"}:
        return error("source_type must be WEBCAM or RTSP.")
    source = payload.get("device_index", 0) if source_type == "WEBCAM" else payload.get("rtsp_url")
    if source_type == "RTSP" and not source:
        return error("An RTSP URL is required.")
    camera, _ = Camera.objects.get_or_create(
        camera_type="WEBCAM" if source_type == "WEBCAM" else "RTSP", device_index=source if source_type == "WEBCAM" else None,
        source_url=source if source_type == "RTSP" else None, defaults={"name": "Webcam " + str(source) if source_type == "WEBCAM" else "RTSP camera"},
    )
    session = DetectionSession.objects.create(source_type=source_type, camera=camera)
    try:
        start_runner(session, source)
    except RuntimeError as exc:
        session.status, session.ended_at = DetectionSession.Status.FAILED, timezone.now()
        session.save(update_fields=["status", "ended_at"])
        return error(str(exc), 503)
    return JsonResponse({"session_id": session.id}, status=201)


@csrf_exempt
@require_POST
def upload_session(request):
    uploaded = request.FILES.get("file")
    if not uploaded:
        return error("No file uploaded.")
    suffix = Path(uploaded.name).suffix.lower()
    if suffix not in {".mp4", ".avi", ".mov", ".mkv", ".jpg", ".jpeg", ".png", ".webp"}:
        return error("Unsupported file type.")
    source_type = "IMAGE_UPLOAD" if suffix in {".jpg", ".jpeg", ".png", ".webp"} else "VIDEO_UPLOAD"
    session = DetectionSession.objects.create(source_type=source_type)
    destination = Path(settings.MEDIA_ROOT) / "uploads" / f"session-{session.id}{suffix}"
    destination.parent.mkdir(parents=True, exist_ok=True)
    with destination.open("wb+") as output:
        for chunk in uploaded.chunks(): output.write(chunk)
    session.source_file_path = str(destination)
    session.save(update_fields=["source_file_path"])
    try:
        start_runner(session, str(destination))
    except RuntimeError as exc:
        session.status, session.ended_at = DetectionSession.Status.FAILED, timezone.now()
        session.save(update_fields=["status", "ended_at"])
        return error(str(exc), 503)
    return JsonResponse({"session_id": session.id}, status=201)


@csrf_exempt
@require_POST
def stop_session(request, session_id):
    try: session = DetectionSession.objects.get(pk=session_id)
    except DetectionSession.DoesNotExist: return error("Detection session not found.", 404)
    runner = get_runner(session.id)
    # Persist the stopped state immediately; the worker may still be releasing its capture.
    DetectionRunner.finish_session(session.id)
    if runner: runner.stop()
    return JsonResponse({"stopped": True})


@require_GET
def stream_session(request, session_id):
    try: DetectionSession.objects.get(pk=session_id)
    except DetectionSession.DoesNotExist: return error("Detection session not found.", 404)
    runner = get_runner(session_id)
    if not runner: return error("This detection session is not active.", 409)
    response = StreamingHttpResponse(runner.mjpeg_frames(), content_type="multipart/x-mixed-replace; boundary=frame")
    response["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return response
