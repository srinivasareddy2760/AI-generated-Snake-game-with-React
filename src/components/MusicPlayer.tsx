import React from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

export const DUMMY_TRACKS: Track[] = [
  {
    id: 1,
    title: "SIGNAL_01",
    artist: "UNIT::SYNTH",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200"
  },
  {
    id: 2,
    title: "SIGNAL_02",
    artist: "UNIT::CYBER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200"
  },
  {
    id: 3,
    title: "SIGNAL_03",
    artist: "UNIT::GLITCH",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200"
  }
];

interface PlaylistProps {
  tracks: Track[];
  currentTrackIndex: number;
  onTrackSelect: (index: number) => void;
}

export function SidebarPlaylist({ tracks, currentTrackIndex, onTrackSelect }: PlaylistProps) {
  return (
    <aside className="border-4 border-white bg-black p-4 h-full flex flex-col gap-4 shadow-[8px_8px_0_var(--color-glitch-magenta)] relative overflow-hidden group">
      {/* Moving internal scanline */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-glitch-cyan/30 animate-[scanline-move_5s_linear_infinite] pointer-events-none" />
      
      <div className="flex items-center gap-2 text-glitch-cyan glitch-text z-10">
        <Radio size={18} />
        <h3 className="text-[10px] font-bold">STREAM_LIST</h3>
      </div>
      
      <div className="flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar z-10">
        {tracks.map((track, index) => (
          <div 
            key={track.id}
            onClick={() => onTrackSelect(index)}
            className={`p-2 border-2 cursor-pointer transition-all ${
              index === currentTrackIndex 
                ? 'bg-glitch-cyan text-black border-white translate-x-1 translate-y-1 shadow-none' 
                : 'bg-black text-glitch-cyan border-glitch-cyan hover:bg-glitch-magenta/20 shadow-[4px_4px_0_var(--color-glitch-cyan)] active:translate-x-1 active:translate-y-1 active:shadow-none'
            }`}
          >
            <div className="text-[8px] font-bold truncate leading-relaxed">
              {index === currentTrackIndex ? '>' : ' '} {track.title}
            </div>
            <div className={`text-[6px] truncate ${index === currentTrackIndex ? 'text-black/60' : 'text-glitch-cyan/60'}`}>SRC::{track.artist}</div>
          </div>
        ))}
      </div>


      <div className="mt-auto text-[6px] font-mono text-glitch-magenta uppercase leading-tight animate-pulse border-t-2 border-glitch-magenta pt-4">
        ::TERMINAL_CMD::<br/>
        [UP,DOWN,LEFT,RIGHT] :: DIR_INPUT<br/>
        [SPACE] :: INTERRUPT_SEQ
      </div>
    </aside>
  );
}

interface PlayerControlsProps {
  currentTrack: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
}

export function FooterPlayer({ currentTrack, isPlaying, onTogglePlay, onSkipForward, onSkipBackward }: PlayerControlsProps) {
  return (
    <footer className="h-[80px] bg-black border-4 border-white px-8 grid grid-cols-[200px_1fr_200px] items-center relative shadow-[-8px_-8px_0_var(--color-glitch-cyan)]">
      {/* Visual Glitch Elements */}
      <div className="absolute top-0 left-[20%] w-1 h-full bg-glitch-magenta opacity-30 tear-effect" />
      <div className="absolute top-0 right-[30%] w-1 h-full bg-glitch-cyan opacity-30 tear-effect" />

      {/* Now Playing */}
      <div className="flex items-center gap-4 group">
        <div className="w-10 h-10 border-2 border-white relative overflow-hidden bg-glitch-magenta">
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title} 
            className={`w-full h-full object-cover mix-blend-screen grayscale ${isPlaying ? 'tear-effect' : ''}`}
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="overflow-hidden">
          <div className="text-[8px] font-bold text-glitch-cyan uppercase truncate glitch-text">{currentTrack.title}</div>
          <div className="text-[6px] text-glitch-magenta uppercase truncate">STREAM::INJ</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-10">
          <button onClick={onSkipBackward} className="text-glitch-cyan hover:text-white transition-colors cursor-pointer active:scale-95">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={onTogglePlay}
            className={`w-12 h-12 flex items-center justify-center border-4 transition-all cursor-pointer ${
              isPlaying ? 'bg-glitch-magenta border-white text-black translate-x-1 translate-y-1 shadow-none' : 'bg-black border-glitch-cyan text-glitch-cyan shadow-[4px_4px_0_var(--color-glitch-cyan)] hover:scale-105 active:shadow-none'
            }`}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
          <button onClick={onSkipForward} className="text-glitch-cyan hover:text-white transition-colors cursor-pointer active:scale-95">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-[300px] h-2 bg-black border-2 border-glitch-cyan relative overflow-hidden">
          <motion.div 
            className="h-full bg-glitch-cyan"
            animate={{ 
              width: isPlaying ? '100%' : '35%',
              x: isPlaying ? [0, -2, 2, 0] : 0
            }}
            transition={{ 
              width: { duration: 10, ease: "linear", repeat: isPlaying ? Infinity : 0 },
              x: { duration: 0.1, repeat: Infinity }
            }}
          />
        </div>
      </div>

      {/* Volume / Meta Info */}
      <div className="flex flex-col items-end gap-1 font-mono">
        <div className="flex items-center gap-2 text-glitch-magenta text-[8px] font-bold">
          <span>VOL_LVL::</span>
          <div className="w-16 h-2 border-2 border-white flex gap-0.5 p-0.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`flex-1 ${i < 4 ? 'bg-glitch-magenta' : 'bg-transparent'}`} />
            ))}
          </div>
        </div>
        <div className="text-[6px] text-glitch-cyan tracking-widest animate-pulse">
          SYS::ACTIVE_BUFFERING...
        </div>
      </div>
    </footer>
  );
}


