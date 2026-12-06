'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Download, Play, Square, Mic, Video, Volume2 } from 'lucide-react';
import type { ToolEngineProps } from '../ToolShell';
import { formatBytes } from '@/lib/storage';

// Encode AudioBuffer to 16-bit PCM WAV Blob
function encodeWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numCh * 2;
  const ab = new ArrayBuffer(44 + length);
  const view = new DataView(ab);
  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, length, true);
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
};

export function MediaEngine({ tool, initialFile }: ToolEngineProps) {
  const slug = tool.slug;
  const isSynth = ['tone-generator', 'noise-generator', 'frequency-sweep', 'binaural-beats', 'dtmf-generator', 'metronome'].includes(slug);
  const isRecorder = ['voice-recorder', 'screen-recorder', 'webcam-recorder'].includes(slug);
  const isVideo = slug.startsWith('video-') || slug === 'mute-video';

  // Synth state
  const [freq, setFreq] = useState(440);
  const [beatDiff, setBeatDiff] = useState(10);
  const [bpm, setBpm] = useState(120);
  const [waveType, setWaveType] = useState<OscillatorType>('sine');
  const [noiseColor, setNoiseColor] = useState<'white' | 'pink' | 'brown'>('white');
  const [playing, setPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  // Audio processing state
  const [file, setFile] = useState<File | null>(null);
  const [audioMeta, setAudioMeta] = useState<{ duration: number; sampleRate: number; channels: number } | null>(null);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(10);
  const [gainPct, setGainPct] = useState(100);
  const [speedRate, setSpeedRate] = useState(1);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  // Video state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoMeta, setVideoMeta] = useState<{ w: number; h: number; dur: number } | null>(null);
  const [frames, setFrames] = useState<string[]>([]);

  // Recorder state
  const [recActive, setRecActive] = useState(false);
  const [recUrl, setRecUrl] = useState('');
  const [recErr, setRecErr] = useState('');
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopSynth = () => {
    setPlaying(false);
    if (stopTimerRef.current) clearInterval(stopTimerRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => () => stopSynth(), []);

  const startSynth = () => {
    stopSynth();
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    setPlaying(true);

    if (slug === 'metronome') {
      const click = () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = 1000;
        g.gain.setValueAtTime(0.35, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        o.connect(g).connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.07);
      };
      click();
      stopTimerRef.current = window.setInterval(click, Math.round(60000 / Math.max(30, bpm)));
      return;
    }

    if (slug === 'noise-generator') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (noiseColor === 'brown') {
          last = (last + 0.02 * w) / 1.02;
          data[i] = last * 3.5;
        } else if (noiseColor === 'pink') {
          last = 0.9 * last + 0.1 * w;
          data[i] = last * 2.5;
        } else {
          data[i] = w * 0.3;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
      return;
    }

    if (slug === 'binaural-beats') {
      const merger = ctx.createChannelMerger(2);
      const oL = ctx.createOscillator();
      const oR = ctx.createOscillator();
      oL.frequency.value = freq;
      oR.frequency.value = freq + beatDiff;
      oL.connect(merger, 0, 0);
      oR.connect(merger, 0, 1);
      const g = ctx.createGain();
      g.gain.value = 0.2;
      merger.connect(g).connect(ctx.destination);
      oL.start();
      oR.start();
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slug === 'frequency-sweep') {
      osc.frequency.exponentialRampToValueAtTime(Math.min(12000, freq * 4), ctx.currentTime + 4);
    }
    gain.gain.value = 0.25;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
  };

  const playDtmf = (key: string) => {
    const pair = DTMF_FREQS[key];
    if (!pair) return;
    const ctx = new AudioContext();
    const g = ctx.createGain();
    g.gain.value = 0.2;
    g.connect(ctx.destination);
    pair.forEach((f) => {
      const o = ctx.createOscillator();
      o.frequency.value = f;
      o.connect(g);
      o.start();
      o.stop(ctx.currentTime + 0.22);
    });
    setTimeout(() => ctx.close(), 300);
  };

  // Load Audio or Video file
  const handleMediaFile = async (f: File) => {
    setFile(f);
    if (isVideo) {
      const u = URL.createObjectURL(f);
      setVideoUrl(u);
      setFrames([]);
      return;
    }
    try {
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
      setAudioBuf(decoded);
      setAudioMeta({ duration: decoded.duration, sampleRate: decoded.sampleRate, channels: decoded.numberOfChannels });
      setTrimStart(0);
      setTrimEnd(Number(decoded.duration.toFixed(2)));
      ctx.close();
    } catch {
      setAudioMeta(null);
    }
  };

  useEffect(() => {
    if (initialFile) handleMediaFile(initialFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFile]);

  // Draw waveform when audioBuf loads
  useEffect(() => {
    if (!audioBuf || !waveCanvasRef.current) return;
    const c = waveCanvasRef.current;
    const ctx = c.getContext('2d')!;
    const data = audioBuf.getChannelData(0);
    ctx.fillStyle = '#fdfcf9';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#2a2723';
    const step = Math.max(1, Math.floor(data.length / c.width));
    for (let x = 0; x < c.width; x++) {
      let min = 1, max = -1;
      for (let j = 0; j < step; j++) {
        const v = data[x * step + j] || 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const h = Math.max(2, (max - min) * c.height * 0.48);
      ctx.fillRect(x, (c.height - h) / 2, 1, h);
    }
  }, [audioBuf]);

  const exportProcessedWav = () => {
    if (!audioBuf) return;
    const sr = audioBuf.sampleRate;
    const sIdx = Math.max(0, Math.floor(trimStart * sr));
    const eIdx = Math.min(audioBuf.length, Math.floor(trimEnd * sr));
    const len = Math.max(1, eIdx - sIdx);
    const outCh = slug === 'stereo-to-mono' ? 1 : audioBuf.numberOfChannels;
    const outCtx = new OfflineAudioContext(outCh, len, sr);
    const outBuf = outCtx.createBuffer(outCh, len, sr);
    const mult = gainPct / 100;

    for (let ch = 0; ch < outCh; ch++) {
      const src = audioBuf.getChannelData(Math.min(ch, audioBuf.numberOfChannels - 1));
      const dst = outBuf.getChannelData(ch);
      let peak = 0.001;
      for (let i = 0; i < len; i++) {
        const idx = slug === 'reverse-audio' ? eIdx - 1 - i : sIdx + i;
        let sample = (src[idx] || 0) * mult;
        if (slug === 'audio-fade') {
          const fadeSamples = Math.min(len / 4, sr * 1.5);
          if (i < fadeSamples) sample *= i / fadeSamples;
          if (i > len - fadeSamples) sample *= (len - i) / fadeSamples;
        }
        dst[i] = sample;
        if (Math.abs(sample) > peak) peak = Math.abs(sample);
      }
      if (slug === 'normalize-audio') {
        for (let i = 0; i < len; i++) dst[i] = (dst[i] / peak) * 0.96;
      }
    }
    const wav = encodeWav(outBuf);
    const u = URL.createObjectURL(wav);
    const a = document.createElement('a');
    a.href = u;
    a.download = `${slug}-output.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  const extractVideoFrames = async () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const count = 6;
    const out: string[] = [];
    const c = document.createElement('canvas');
    c.width = v.videoWidth || 640;
    c.height = v.videoHeight || 360;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < count; i++) {
      v.currentTime = (v.duration / (count + 1)) * (i + 1);
      await new Promise((res) => { v.onseeked = res; });
      ctx.drawImage(v, 0, 0, c.width, c.height);
      out.push(c.toDataURL('image/png'));
    }
    setFrames(out);
  };

  const startRecording = async () => {
    setRecErr('');
    try {
      const stream =
        slug === 'screen-recorder'
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          : slug === 'webcam-recorder'
          ? await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
          : await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: slug === 'voice-recorder' ? 'audio/webm' : 'video/webm' });
        setRecUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecRef.current = mr;
      setRecActive(true);
    } catch {
      setRecErr('Recording permission denied or device unavailable.');
    }
  };

  // 1. AUDIO SYNTHESIZERS (Tone, Noise, Sweep, Binaural, DTMF, Metronome)
  if (isSynth) {
    return (
      <div className="card p-6 space-y-5 max-w-xl">
        {slug === 'dtmf-generator' ? (
          <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
              <button key={k} type="button" onClick={() => playDtmf(k)} className="jk-btn py-4 font-mono text-[20px]">
                {k}
              </button>
            ))}
          </div>
        ) : (
          <>
            {slug === 'metronome' ? (
              <label className="block text-[13px] font-bold">
                Tempo: {bpm} BPM
                <input type="range" min={40} max={220} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="mt-1 w-full" />
              </label>
            ) : slug === 'noise-generator' ? (
              <div className="flex gap-2">
                {(['white', 'pink', 'brown'] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setNoiseColor(c)} className={`jk-btn capitalize ${noiseColor === c ? 'jk-btn-primary' : ''}`}>
                    {c} noise
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block text-[13px] font-bold">
                  Frequency: {freq} Hz
                  <input type="range" min={60} max={2000} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="mt-1 w-full" />
                </label>
                {slug === 'binaural-beats' ? (
                  <label className="block text-[13px] font-bold">
                    Beat Offset (Right − Left): {beatDiff} Hz
                    <input type="range" min={1} max={40} value={beatDiff} onChange={(e) => setBeatDiff(Number(e.target.value))} className="mt-1 w-full" />
                  </label>
                ) : (
                  <div className="flex gap-2">
                    {(['sine', 'square', 'sawtooth', 'triangle'] as OscillatorType[]).map((w) => (
                      <button key={w} type="button" onClick={() => setWaveType(w)} className={`jk-btn capitalize text-[12px] ${waveType === w ? 'jk-btn-primary' : ''}`}>
                        {w}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button type="button" onClick={playing ? stopSynth : startSynth} className="jk-btn jk-btn-primary px-6 py-2.5">
              {playing ? <Square className="size-4" /> : <Play className="size-4" />}
              {playing ? 'Stop Audio' : 'Start Playing'}
            </button>
          </>
        )}
      </div>
    );
  }

  // 2. VOICE / SCREEN / WEBCAM RECORDERS
  if (isRecorder) {
    return (
      <div className="card p-6 space-y-4 max-w-xl">
        <div className="flex items-center gap-3">
          {!recActive ? (
            <button type="button" onClick={startRecording} className="jk-btn jk-btn-primary">
              {slug === 'voice-recorder' ? <Mic className="size-4" /> : <Video className="size-4" />}
              Start Recording
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                mediaRecRef.current?.stop();
                setRecActive(false);
              }}
              className="jk-btn border-[var(--danger)] text-[var(--danger)]"
            >
              <Square className="size-4" /> Stop Recording
            </button>
          )}
        </div>
        {recErr && <p className="text-[13px] font-bold text-[var(--danger)]">{recErr}</p>}
        {recUrl && (
          <div className="space-y-3">
            {slug === 'voice-recorder' ? (
              <audio controls src={recUrl} className="w-full" />
            ) : (
              <video controls src={recUrl} className="w-full rounded-[8px] border border-[var(--edge)]" />
            )}
            <a href={recUrl} download={`${slug}.webm`} className="jk-btn jk-btn-primary">
              <Download className="size-4" /> Download Recording
            </a>
          </div>
        )}
      </div>
    );
  }

  // 3. VIDEO TOOLS & AUDIO PROCESSORS
  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files[0]) handleMediaFile(e.dataTransfer.files[0]);
        }}
        className="card-flat stripes flex flex-col items-center justify-center gap-3 p-6 text-center"
      >
        <input
          ref={fileRef}
          type="file"
          accept={isVideo ? 'video/*' : 'audio/*,video/*'}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleMediaFile(e.target.files[0])}
        />
        <button type="button" onClick={() => fileRef.current?.click()} className="jk-btn jk-btn-primary">
          <Upload className="size-4" /> Choose {isVideo ? 'Video' : 'Audio'} File
        </button>
        <p className="text-[12.5px] text-[var(--ink-3)]">
          {file ? `${file.name} (${formatBytes(file.size)})` : 'Processed locally using Web Audio API & HTML5 Canvas'}
        </p>
      </div>

      {/* Video Workspace */}
      {isVideo && videoUrl && (
        <div className="card p-5 space-y-4">
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setVideoMeta({ w: v.videoWidth, h: v.videoHeight, dur: v.duration });
            }}
            className="max-h-[400px] w-full rounded-[8px] border border-[var(--edge)] bg-black"
          />
          {videoMeta && (
            <div className="grid grid-cols-3 gap-3 text-[12.5px]">
              <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Resolution</div><div className="font-bold">{videoMeta.w} × {videoMeta.h}</div></div>
              <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Duration</div><div className="font-bold">{videoMeta.dur.toFixed(2)} s</div></div>
              <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Aspect</div><div className="font-bold">{(videoMeta.w / Math.max(1, videoMeta.h)).toFixed(2)}</div></div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={extractVideoFrames} className="jk-btn jk-btn-primary">
              Extract 6 Key Frames
            </button>
          </div>
          {frames.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {frames.map((src, i) => (
                <a key={i} href={src} download={`frame-${i + 1}.png`} className="overflow-hidden rounded-[6px] border border-[var(--edge)] block">
                  <img src={src} alt={`Frame ${i + 1}`} className="w-full" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Audio Workspace */}
      {!isVideo && audioBuf && audioMeta && (
        <div className="card p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3 text-[12.5px]">
            <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Duration</div><div className="font-bold">{audioMeta.duration.toFixed(2)} s</div></div>
            <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Sample Rate</div><div className="font-bold">{audioMeta.sampleRate.toLocaleString('en-US')} Hz</div></div>
            <div className="rounded border border-[var(--edge)] bg-[var(--paper)] p-3"><div className="text-[var(--ink-3)]">Channels</div><div className="font-bold">{audioMeta.channels === 2 ? 'Stereo (2)' : 'Mono (1)'}</div></div>
          </div>

          <canvas ref={waveCanvasRef} width={900} height={140} className="w-full rounded-[8px] border border-[var(--edge)]" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <label className="text-[12px] font-bold">Start (s)<input type="number" step={0.1} value={trimStart} onChange={(e) => setTrimStart(Number(e.target.value))} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <label className="text-[12px] font-bold">End (s)<input type="number" step={0.1} value={trimEnd} onChange={(e) => setTrimEnd(Number(e.target.value))} className="jk-input mt-1 w-full px-2.5 py-1.5" /></label>
            <label className="text-[12px] font-bold">Volume ({gainPct}%)<input type="range" min={10} max={250} value={gainPct} onChange={(e) => setGainPct(Number(e.target.value))} className="mt-2 w-full" /></label>
            <label className="text-[12px] font-bold">Speed ({speedRate}x)<input type="range" min={0.5} max={2} step={0.1} value={speedRate} onChange={(e) => setSpeedRate(Number(e.target.value))} className="mt-2 w-full" /></label>
          </div>

          <button type="button" onClick={exportProcessedWav} className="jk-btn jk-btn-primary">
            <Volume2 className="size-4" /> Export Processed WAV
          </button>
        </div>
      )}
    </div>
  );
}
