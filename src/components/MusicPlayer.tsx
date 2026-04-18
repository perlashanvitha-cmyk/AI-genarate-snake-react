/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { Play, Pause, SkipForward, SkipBack, Music, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DUMMY_TRACKS } from "../constants";
import { Track } from "../types";

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSkip = (direction: "forward" | "back") => {
    let nextIndex = currentTrackIndex + (direction === "forward" ? 1 : -1);
    if (nextIndex >= DUMMY_TRACKS.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = DUMMY_TRACKS.length - 1;
    
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
    setProgress(0);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      }
    }
  }, [currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      const p = (audio.currentTime / audio.duration) * 100;
      setProgress(isNaN(p) ? 0 : p);
    };

    const handleEnded = () => handleSkip("forward");

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  return (
    <div className="bg-black border-2 border-neon-magenta/50 p-6 rounded-none relative overflow-hidden group shadow-[10px_10px_0_rgba(0,243,255,0.1)]">
      <div className="static-noise absolute inset-0 opacity-5 pointer-events-none" />
      
      {/* Glitch Decorative Elements */}
      <div className="absolute top-0 right-0 w-8 h-8 bg-neon-cyan/20 animate-glitch" />
      <div className="absolute bottom-4 left-0 w-full h-[1px] bg-white/5" />
      
      <div className="flex flex-col gap-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 border-2 border-neon-cyan overflow-hidden bg-white/5 flex-shrink-0">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentTrack.id}
                initial={{ filter: "blur(10px) grayscale(1)", opacity: 0 }}
                animate={{ filter: "blur(0px) grayscale(0.5) brightness(1.5)", opacity: 1 }}
                exit={{ filter: "blur(10px)", opacity: 0 }}
                src={currentTrack.cover}
                alt="Track Cover"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-neon-magenta/10 mix-blend-color" />
          </div>

          <div className="flex-1 min-w-0 font-terminal">
            <h3 className="text-neon-cyan text-lg font-bold truncate uppercase tracking-[0.2em] glitch-text" data-text={currentTrack.title}>
              {currentTrack.title}
            </h3>
            <p className="text-neon-magenta text-sm truncate uppercase tracking-widest mt-1">
              {currentTrack.artist}
            </p>
            <div className="flex items-center gap-2 mt-2 text-[8px] text-white/40">
              <div className="w-1.5 h-1.5 bg-neon-green rounded-full animate-pulse" />
              BITRATE_STABLE // 320KBPS
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-2 bg-white/5 relative border border-white/10">
            <motion.div 
              className="absolute h-full bg-neon-magenta"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "linear", duration: 0.2 }}
            />
            {/* Visual markers */}
            <div className="absolute inset-0 flex justify-between px-1 pointer-events-none">
              {[...Array(5)].map((_, i) => <div key={i} className="w-[1px] h-full bg-white/10" />)}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => handleSkip("back")}
              className="w-[44px] h-[44px] flex items-center justify-center text-neon-cyan/50 hover:text-neon-cyan hover:bg-neon-cyan/10 transition-colors border border-transparent hover:border-neon-cyan"
            >
              <SkipBack size={24} />
            </button>
            <button 
              onClick={togglePlay}
              className="w-[60px] h-[60px] border-2 border-neon-cyan flex items-center justify-center hover:bg-neon-cyan hover:text-black transition-all shadow-[5px_5px_0_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
            </button>
            <button 
              onClick={() => handleSkip("forward")}
              className="w-[44px] h-[44px] flex items-center justify-center text-neon-cyan/50 hover:text-neon-cyan hover:bg-neon-cyan/10 transition-colors border border-transparent hover:border-neon-cyan"
            >
              <SkipForward size={24} />
            </button>
          </div>
        </div>
      </div>

      <audio ref={audioRef} src={currentTrack.url} />
      
      <div className="mt-6 font-mono text-[7px] text-white/20 uppercase tracking-[0.5em] flex justify-between items-center opacity-50">
        <div className="flex items-center gap-1">
          <Music size={8} /> AUDIO_BUFFER_OK
        </div>
        <div className="flex items-center gap-1">
          <Layers size={8} /> MULTICHANNEL_ENABLED
        </div>
      </div>
    </div>
  );
}
