'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  file: File;
  onConfirm: (blob: Blob, timestamp: number, width: number, height: number) => void;
}

type Orientation = 'landscape' | 'portrait' | 'square';

function getOrientationDimensions(width: number, height: number): { tw: number; th: number; orientation: Orientation } {
  const ratio = width / height;
  if (ratio > 1.4) return { tw: 1280, th: 720, orientation: 'landscape' };
  if (ratio < 0.7) return { tw: 720, th: 1280, orientation: 'portrait' };
  return { tw: 720, th: 720, orientation: 'square' };
}

export function FramePickerDialog({ open, onClose, file, onConfirm }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [orientation, setOrientation] = useState<Orientation>('landscape');
  const [thumbWidth, setThumbWidth] = useState(1280);
  const [thumbHeight, setThumbHeight] = useState(720);

  useEffect(() => {
    if (!open || !file) return;
    const url = URL.createObjectURL(file);
    const video = videoRef.current;
    if (video) {
      video.src = url;
      video.load();
    }
    return () => URL.revokeObjectURL(url);
  }, [open, file]);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    const { tw, th } = getOrientationDimensions(video.videoWidth, video.videoHeight);
    canvas.width = tw;
    canvas.height = th;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, tw, th);
  }, []);

  const handleMetadataLoaded = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    const { tw, th, orientation: orient } = getOrientationDimensions(video.videoWidth, video.videoHeight);
    setThumbWidth(tw);
    setThumbHeight(th);
    setOrientation(orient);
    video.currentTime = 0;
  }, []);

  const handleSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
    captureFrame();
  }, [captureFrame]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const time = Number(e.target.value);
    setCurrentTime(time);
    video.currentTime = time;
  }, []);

  const handlePause = useCallback(() => {
    captureFrame();
  }, [captureFrame]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleConfirm = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    canvas.toBlob((blob) => {
      if (blob) onConfirm(blob, currentTime, w, h);
    }, 'image/jpeg', 0.9);
  }, [onConfirm, currentTime]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95" onClick={onClose}>
      <div className="bg-slate-900 rounded-[2.5rem] border border-white/10 w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-500">Frame Picker</span>
            <h3 className="font-heading text-2xl font-black text-white">Escolher Frame</h3>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Video player */}
          <div className="aspect-video rounded-3xl overflow-hidden bg-black border border-white/5">
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              controls
              onLoadedMetadata={handleMetadataLoaded}
              onSeeked={handleSeeked}
              onPause={handlePause}
            />
          </div>

          {/* Slider */}
          <div>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={currentTime}
              onChange={handleSliderChange}
              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-rose-500
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br
                [&::-webkit-slider-thumb]:from-rose-600 [&::-webkit-slider-thumb]:to-orange-500
                [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-rose-500/30
                [&::-webkit-slider-thumb]:cursor-pointer"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-mono font-bold text-slate-400">{formatTime(currentTime)}</span>
              <span className="text-xs font-mono font-bold text-slate-600">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Canvas preview */}
          <div className="bg-white/5 rounded-3xl border border-white/5 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Frame Selecionado</h4>
              <span className="text-[10px] font-mono font-bold text-slate-500">
                {orientation === 'landscape' ? '16:9' : orientation === 'portrait' ? '9:16' : '1:1'} &middot; {thumbWidth}&times;{thumbHeight}
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden bg-black border border-white/5">
              <canvas
                ref={canvasRef}
                className="w-full"
                style={{ aspectRatio: `${thumbWidth}/${thumbHeight}` }}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-4 p-6 border-t border-white/5 shrink-0">
          <button onClick={onClose}
            className="px-8 py-3 text-xs font-black text-slate-400 hover:text-white transition-colors uppercase tracking-widest">
            Cancelar
          </button>
          <button onClick={handleConfirm}
            className="flex items-center gap-3 px-10 py-3 bg-gradient-to-br from-rose-600 to-orange-500 text-white rounded-full text-xs font-black uppercase tracking-widest shadow-lg shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-sm">check</span>
            Confirmar Frame
          </button>
        </div>
      </div>
    </div>
  );
}
