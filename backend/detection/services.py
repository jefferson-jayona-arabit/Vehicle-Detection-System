"""OpenCV/YOLO execution and database persistence for active sessions."""
import threading
import time
from decimal import Decimal
from pathlib import Path

import cv2
from django.db import close_old_connections
from django.db.models import F
from django.utils import timezone

from .models import DetectionSession, VehicleDetection, VehicleType

VEHICLE_CLASSES = {2: ("car", "Car"), 3: ("motorcycle", "Motorcycle"), 5: ("bus", "Bus"), 7: ("truck", "Truck")}
_runners, _runners_lock, _model, _model_lock = {}, threading.Lock(), None, threading.Lock()


def get_model():
    global _model
    with _model_lock:
        if _model is None:
            try:
                from ultralytics import YOLO
                _model = YOLO("yolo11n.pt")
            except Exception as exc:
                raise RuntimeError("Unable to load the YOLO model. Place yolo11n.pt in backend or enable internet once to download it.") from exc
    return _model


def get_runner(session_id):
    with _runners_lock: return _runners.get(session_id)


def start_runner(session, source):
    get_model()
    runner = DetectionRunner(session.id, source)
    with _runners_lock: _runners[session.id] = runner
    runner.start()
    return runner


class DetectionRunner:
    def __init__(self, session_id, source):
        self.session_id, self.source, self.stop_event = session_id, source, threading.Event()
        self.frame_ready, self.jpeg, self.frames, self.fps_total = threading.Condition(), None, 0, 0.0

    def start(self):
        threading.Thread(target=self.run, name=f"detection-{self.session_id}", daemon=True).start()

    def stop(self):
        self.stop_event.set()
        with self.frame_ready: self.frame_ready.notify_all()

    @staticmethod
    def finish_session(session_id, failed=False, fps=None):
        close_old_connections()
        updates = {"status": DetectionSession.Status.FAILED if failed else DetectionSession.Status.STOPPED, "ended_at": timezone.now()}
        if fps is not None: updates["avg_fps"] = Decimal(str(round(fps, 2)))
        DetectionSession.objects.filter(pk=session_id, status=DetectionSession.Status.RUNNING).update(**updates)

    def run(self):
        close_old_connections()
        capture = cv2.VideoCapture(self.source)
        if not capture.isOpened():
            self.finish_session(self.session_id, failed=True); self.stop(); return
        is_image = Path(str(self.source)).suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
        try:
            model = get_model()
            while not self.stop_event.is_set():
                started = time.perf_counter(); ok, frame = capture.read()
                if not ok: break
                result = model(frame, verbose=False)[0]
                self.annotate_and_persist(frame, result)
                elapsed = max(time.perf_counter() - started, .001); self.frames += 1; self.fps_total += 1 / elapsed
                cv2.putText(frame, f"FPS: {1 / elapsed:.1f}", (12, 30), cv2.FONT_HERSHEY_SIMPLEX, .8, (0, 255, 255), 2)
                _, encoded = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
                with self.frame_ready: self.jpeg = encoded.tobytes(); self.frame_ready.notify_all()
                # An image has one frame. Keep it available for the browser until Stop is clicked.
                if is_image:
                    self.stop_event.wait()
                    break
        except Exception:
            self.finish_session(self.session_id, failed=True)
        finally:
            capture.release()
            if not self.stop_event.is_set(): self.finish_session(self.session_id, fps=self.fps_total / max(self.frames, 1))
            with _runners_lock: _runners.pop(self.session_id, None)
            self.stop()

    def annotate_and_persist(self, frame, result):
        types = {class_id: VehicleType.objects.get_or_create(yolo_class_id=class_id, defaults={"name": name, "display_name": display, "color_hex": "#f5a623"})[0] for class_id, (name, display) in VEHICLE_CLASSES.items()}
        detections = []
        for box in result.boxes:
            class_id = int(box.cls[0])
            if class_id not in VEHICLE_CLASSES: continue
            confidence = float(box.conf[0]); x1, y1, x2, y2 = [int(value) for value in box.xyxy[0].tolist()]
            vehicle_type = types[class_id]
            detections.append(VehicleDetection(session_id=self.session_id, vehicle_type=vehicle_type, confidence=Decimal(str(round(confidence, 4))), bbox_x=x1, bbox_y=y1, bbox_width=max(0, x2-x1), bbox_height=max(0, y2-y1)))
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 190, 255), 2)
            cv2.putText(frame, f"{vehicle_type.display_name} {confidence:.0%}", (x1, max(22, y1-7)), cv2.FONT_HERSHEY_SIMPLEX, .55, (0, 190, 255), 2)
        if detections:
            VehicleDetection.objects.bulk_create(detections)
            DetectionSession.objects.filter(pk=self.session_id).update(total_detections=F("total_detections") + len(detections))

    def mjpeg_frames(self):
        last_frame = None
        while not self.stop_event.is_set():
            with self.frame_ready: self.frame_ready.wait_for(lambda: self.jpeg != last_frame or self.stop_event.is_set(), timeout=2); frame = self.jpeg
            if frame and frame != last_frame:
                last_frame = frame
                yield b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + frame + b"\r\n"
