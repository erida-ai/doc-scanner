import { useEffect, useState } from "react";
import { useCamera } from "../hooks/useCamera";
import { ScanOverlay } from "./ScanOverlay";

interface Props {
  onCapture:    (blob: Blob) => void;
  scanning:     boolean;
  label?:       string;
  actionLabel?: string;
}

export function CameraPanel({ onCapture, scanning, label, actionLabel }: Props) {
  const { videoRef, state, error, start, capture } = useCamera();
  const [showScan, setShowScan] = useState(false);

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (scanning) setShowScan(true);
  }, [scanning]);

  function handleCapture() {
    const blob = capture();
    if (blob) onCapture(blob);
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-lg font-semibold text-gray-200">
        {label ?? "Поставете документа под камерата"}
      </h2>

      {/* Видео контейнер */}
      <div className="relative flex-1 rounded-xl overflow-hidden bg-brand-panel border border-brand-border min-h-[340px]">
        {state === "active" ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : state === "error" ? (
          <div className="flex items-center justify-center h-full text-red-400 text-sm px-6 text-center">
            {error}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            Зареждане на камерата...
          </div>
        )}

        {/* Правоъгълник — "постави тук" */}
        {state === "active" && !showScan && (
          <div className="absolute inset-8 border-2 border-dashed border-brand-green/40 rounded-lg pointer-events-none" />
        )}

        {showScan && (
          <ScanOverlay onComplete={() => setShowScan(false)} />
        )}
      </div>

      <button
        onClick={handleCapture}
        disabled={state !== "active" || scanning}
        className="w-full py-4 rounded-xl text-lg font-bold tracking-wider
                   bg-brand-green text-brand-dark
                   hover:bg-green-400 active:scale-95
                   disabled:opacity-40 disabled:cursor-not-allowed
                   transition-all duration-150"
      >
        {scanning ? "АНАЛИЗИРАМ..." : (actionLabel ?? "ДИГИТАЛИЗИРАЙ")}
      </button>
    </div>
  );
}
