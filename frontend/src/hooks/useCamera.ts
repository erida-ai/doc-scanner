import { useRef, useState, useCallback, useEffect } from "react";

export type CameraState = "idle" | "active" | "error";

export function useCamera() {
  const videoRef  = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>("idle");
  const [error, setError] = useState<string | null>(null);

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width:       { ideal: 1920 },
          height:      { ideal: 1080 },
          facingMode:  "environment",   // задна камера на таблет; webcam на лаптоп
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setState("active");
      setError(null);
    } catch (err) {
      setError("Камерата не е достъпна. Провери разрешенията в браузъра.");
      setState("error");
    }
  }, []);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setState("idle");
  }, []);

  const capture = useCallback((): Blob | null => {
    const video = videoRef.current;
    if (!video) return null;

    const canvas = document.createElement("canvas");
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);

    let result: Blob | null = null;
    // toBlob е async — използваме sync toDataURL + convert
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const bytes   = atob(dataUrl.split(",")[1]);
    const arr     = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    result = new Blob([arr], { type: "image/jpeg" });
    return result;
  }, []);

  // Cleanup при unmount
  useEffect(() => () => stop(), [stop]);

  return { videoRef, state, error, start, stop, capture };
}
