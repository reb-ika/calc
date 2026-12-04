import { useEffect, useRef, useState } from 'react';

export interface AudioPlayerProps {
  src: string | null;
  transcript: string;
  reviewStatus: 'draft' | 'reviewed';
  forceUnavailable?: boolean;
}

export function AudioPlayer({
  src,
  transcript,
  reviewStatus,
  forceUnavailable = false,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.75 | 1>(1);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [audioFailed, setAudioFailed] = useState(!src || forceUnavailable);

  // Stop audio immediately on unmount (e.g. Quick Exit or navigation away)
  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
    };
  }, [src, forceUnavailable]);

  // Pause audio automatically when tab becomes hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Reset state if source changes
  useEffect(() => {
    setHasStarted(false);
    setPlaying(false);
    setProgress(0);
    setAudioFailed(!src || forceUnavailable);
  }, [src, forceUnavailable]);

  const handlePlayToggle = async () => {
    if (audioFailed || !src) return;
    const el = audioRef.current;
    if (!el) {
      setAudioFailed(true);
      return;
    }

    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }

    setHasStarted(true);
    el.playbackRate = speed;
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setAudioFailed(true);
    }
  };

  const handleReplay = async () => {
    const el = audioRef.current;
    if (!el || audioFailed || !src) return;
    el.currentTime = 0;
    setProgress(0);
    el.playbackRate = speed;
    setHasStarted(true);
    try {
      await el.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setAudioFailed(true);
    }
  };

  const toggleSpeed = () => {
    const next: 0.75 | 1 = speed === 1 ? 0.75 : 1;
    setSpeed(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  };

  if (audioFailed || !src) {
    return (
      <div className="sp-audio-box" aria-label="Voice transcript fallback">
        <div className="sp-audio-meta">
          {reviewStatus === 'draft' && <span className="badge warn">draft recording</span>}
          <span className="hint">Audio unavailable — showing transcript instead.</span>
        </div>
        <p className="sp-audio-transcript">{transcript}</p>
      </div>
    );
  }

  return (
    <div className="sp-audio-box" aria-label="Voice prompt player">
      {!hasStarted && (
        <p className="sp-audio-caution">Keep volume low: Sound may be heard by others nearby.</p>
      )}

      <div className="sp-audio-meta">
        {reviewStatus === 'draft' && <span className="badge warn">draft recording</span>}
      </div>

      {/* Never autoplay; lazy-load only on explicit Play */}
      <audio
        ref={audioRef}
        src={hasStarted ? src : undefined}
        preload="none"
        onTimeUpdate={() => {
          const el = audioRef.current;
          if (el && el.duration > 0) {
            setProgress(Math.round((el.currentTime / el.duration) * 100));
          }
        }}
        onEnded={() => {
          setPlaying(false);
          setProgress(100);
        }}
        onError={() => {
          setPlaying(false);
          setAudioFailed(true);
        }}
      />

      <div className="sp-audio-controls">
        <button type="button" className="sp-chat-send" onClick={() => void handlePlayToggle()}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="sp-outline-pill" onClick={() => void handleReplay()}>
          Replay
        </button>
        <button type="button" className="sp-outline-pill" onClick={toggleSpeed}>
          {speed}x
        </button>
        <button
          type="button"
          className="sp-outline-pill"
          aria-expanded={showTranscript}
          onClick={() => setShowTranscript((v) => !v)}
        >
          {showTranscript ? 'Hide transcript' : 'Transcript'}
        </button>
      </div>

      <div className="progress" aria-label="Audio progress" style={{ marginBottom: 0 }}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {showTranscript && <p className="sp-audio-transcript">{transcript}</p>}
    </div>
  );
}
