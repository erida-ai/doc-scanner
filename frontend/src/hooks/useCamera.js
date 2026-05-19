import { useRef, useState, useCallback, useEffect } from "react";
export function useCamera() {
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const [state, setState] = useState("idle");
    const [error, setError] = useState(null);
    const start = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    facingMode: "environment",
                },
            });
            streamRef.current = stream;
            setState("active");
            setError(null);
        }
        catch (err) {
            setError("Камерата не е достъпна. Провери разрешенията в браузъра.");
            setState("error");
        }
    }, []);
    // Свързва stream-а с видео елемента след като е рендериран в DOM-а
    useEffect(() => {
        if (state === "active" && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [state]);
    const stop = useCallback(() => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setState("idle");
    }, []);
    const capture = useCallback(() => {
        const video = videoRef.current;
        if (!video)
            return null;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d").drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const bytes = atob(dataUrl.split(",")[1]);
        const arr = new Uint8Array(bytes.length);
        for (let i = 0; i < bytes.length; i++)
            arr[i] = bytes.charCodeAt(i);
        return new Blob([arr], { type: "image/jpeg" });
    }, []);
    // Cleanup при unmount
    useEffect(() => () => stop(), [stop]);
    return { videoRef, state, error, start, stop, capture };
}
