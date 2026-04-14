import { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AudioPlayerProps {
  src: string;
  title?: string;
}

const speeds = [0.75, 1, 1.25, 1.5];

const AudioPlayer = ({ src, title }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd = () => setPlaying(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.pause(); else audio.play();
    setPlaying(!playing);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const changeSpeed = () => {
    const next = (speedIndex + 1) % speeds.length;
    setSpeedIndex(next);
    if (audioRef.current) audioRef.current.playbackRate = speeds[next];
  };

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const skip = (delta: number) => {
    if (audioRef.current) audioRef.current.currentTime += delta;
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <audio ref={audioRef} src={src} preload="metadata" />
      {title && <p className="text-small font-medium text-foreground truncate">{title}</p>}

      <div className="flex items-center gap-3">
        <button onClick={() => skip(-10)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Rewind 10s">
          <SkipBack size={18} strokeWidth={1.5} />
        </button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={toggle}
          className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} className="ml-0.5" />}
        </motion.button>
        <button onClick={() => skip(10)} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Forward 10s">
          <SkipForward size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex items-center gap-2 text-micro text-muted-foreground">
        <span>{fmt(currentTime)}</span>
        <div className="flex-1 h-1.5 bg-muted rounded-full cursor-pointer" onClick={seek}>
          <div
            className="h-full bg-primary rounded-full transition-all duration-100"
            style={{ width: duration ? `${(currentTime / duration) * 100}%` : "0%" }}
          />
        </div>
        <span>{fmt(duration)}</span>
      </div>

      <button onClick={changeSpeed} className="text-micro text-muted-foreground hover:text-foreground transition-colors">
        {speeds[speedIndex]}x
      </button>
    </div>
  );
};

export default AudioPlayer;
