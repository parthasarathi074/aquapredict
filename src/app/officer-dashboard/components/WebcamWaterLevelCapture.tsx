'use client';

import { useEffect, useRef, useState } from 'react';

type MeasurementMode = 'bottle' | 'tank';

interface WebcamWaterLevelCaptureProps {
  onMeasured: (level: number) => void;
}

export default function WebcamWaterLevelCapture({ onMeasured }: WebcamWaterLevelCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [mode, setMode] = useState<MeasurementMode>('bottle');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [topBound, setTopBound] = useState(15);
  const [bottomBound, setBottomBound] = useState(85);
  const [measuredLevel, setMeasuredLevel] = useState<number | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [message, setMessage] = useState('Start the camera and position the water container inside the guide.');

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    setMessage('Requesting camera access…');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported by this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: 'environment' } },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setMessage('Position the bottle or tank scale between the vertical guides, then capture a reading.');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to access the camera.';
      setCameraError(errorMessage);
      setMessage(errorMessage);
      stopCamera();
    }
  };

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const captureAndMeasure = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { willReadFrequently: true });

    if (!video || !canvas || !context || video.videoWidth === 0 || video.videoHeight === 0) {
      setMessage('Camera image is not ready yet. Wait for the preview and capture again.');
      return;
    }

    const width = video.videoWidth;
    const height = video.videoHeight;
    canvas.width = width;
    canvas.height = height;
    context.drawImage(video, 0, 0, width, height);

    const image = context.getImageData(0, 0, width, height);
    const top = Math.max(0, Math.min(height - 1, Math.round((topBound / 100) * height)));
    const bottom = Math.max(top + 1, Math.min(height, Math.round((bottomBound / 100) * height)));
    const left = Math.round(width * 0.3);
    const right = Math.round(width * 0.7);
    const rowBrightness = new Array<number>(height).fill(0);

    for (let y = top; y < bottom; y += 1) {
      let total = 0;
      let count = 0;
      for (let x = left; x < right; x += 1) {
        const index = (y * width + x) * 4;
        const r = image.data[index];
        const g = image.data[index + 1];
        const b = image.data[index + 2];
        total += 0.299 * r + 0.587 * g + 0.114 * b;
        count += 1;
      }
      rowBrightness[y] = total / Math.max(count, 1);
    }

    // Find the strongest horizontal brightness transition within the calibrated area.
    let bestY = -1;
    let bestScore = 0;
    for (let y = top + 2; y < bottom - 2; y += 1) {
      const score = Math.abs(rowBrightness[y + 1] - rowBrightness[y - 1]);
      if (score > bestScore) {
        bestScore = score;
        bestY = y;
      }
    }

    // This is a simple edge-strength confidence estimate, not a statistically validated probability.
    const confidenceScore = Math.min(100, Math.round((bestScore / 32) * 100));
    setConfidence(confidenceScore);

    if (bestY < 0 || bestScore < 8) {
      setMeasuredLevel(null);
      setMessage('Waterline not clear enough. Improve lighting, reduce glare, adjust bounds, and capture again.');
      return;
    }

    const level = Math.round(((bottom - bestY) / (bottom - top)) * 100);
    const safeLevel = Math.max(0, Math.min(100, level));
    setMeasuredLevel(safeLevel);
    onMeasured(safeLevel);
    setMessage(
      `${mode === 'bottle' ? 'Bottle' : 'Tank scale'} estimate: ${safeLevel}%. Check the captured scene to confirm the detected edge is the actual waterline.`,
    );
  };

  return (
    <div className="space-y-3 rounded-lg border border-white/10 bg-[hsl(222,26%,12%)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-medium text-white" htmlFor="water-measurement-mode">Measurement method</label>
        <select
          id="water-measurement-mode"
          value={mode}
          onChange={(event) => setMode(event.target.value as MeasurementMode)}
          className="rounded-md border border-white/10 bg-[hsl(222,30%,17%)] px-2 py-1.5 text-xs text-white"
        >
          <option value="bottle">Transparent bottle</option>
          <option value="tank">Tank measuring scale</option>
        </select>
      </div>

      <div className="relative overflow-hidden rounded-lg bg-black">
        <video ref={videoRef} muted playsInline className="block aspect-video w-full object-contain" />
        {cameraActive && (
          <>
            <div className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-amber-300" style={{ top: `${topBound}%` }} />
            <div className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-sky-300" style={{ top: `${bottomBound}%` }} />
            <div className="pointer-events-none absolute left-[30%] top-0 bottom-0 border-l border-dashed border-white/50" />
            <div className="pointer-events-none absolute right-[30%] top-0 bottom-0 border-r border-dashed border-white/50" />
          </>
        )}
        {!cameraActive && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-white/60">Camera is off</div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="text-[11px] text-slate-300">
          Top of measurement area: {topBound}%
          <input
            type="range" min="0" max={Math.max(0, bottomBound - 10)} value={topBound}
            onChange={(event) => setTopBound(Number(event.target.value))}
            className="mt-1 w-full accent-amber-300"
          />
        </label>
        <label className="text-[11px] text-slate-300">
          Bottom of measurement area: {bottomBound}%
          <input
            type="range" min={Math.min(100, topBound + 10)} max="100" value={bottomBound}
            onChange={(event) => setBottomBound(Number(event.target.value))}
            className="mt-1 w-full accent-sky-300"
          />
        </label>
      </div>

      {cameraError && <p className="text-[11px] text-red-300" role="alert">{cameraError}</p>}

      <div className="flex flex-wrap gap-2">
        {!cameraActive ? (
          <button type="button" onClick={startCamera} className="rounded-md bg-sky-500 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-400">
            Start Camera
          </button>
        ) : (
          <>
            <button type="button" onClick={captureAndMeasure} className="rounded-md bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-400">
              Capture / Measure
            </button>
            <button type="button" onClick={stopCamera} className="rounded-md border border-white/15 px-3 py-2 text-xs text-slate-200 hover:bg-white/5">
              Stop Camera
            </button>
          </>
        )}
      </div>

      <div className="rounded-md bg-white/5 p-2 text-[11px] text-slate-300" role="status" aria-live="polite">
        <p>{message}</p>
        {measuredLevel !== null && <p className="mt-1 font-semibold text-emerald-300">Estimated level: {measuredLevel}%</p>}
        {confidence !== null && <p className="mt-1 text-slate-400">Edge-strength indicator: {confidence}/100 (not a validated accuracy score)</p>}
      </div>
    </div>
  );
}