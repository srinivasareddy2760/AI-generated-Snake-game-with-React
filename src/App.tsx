import React, { useState, useRef, useEffect } from 'react';
import SnakeGame from './components/SnakeGame';
import { SidebarPlaylist, FooterPlayer, DUMMY_TRACKS } from './components/MusicPlayer';
import { motion } from 'motion/react';
import { ShieldAlert, Zap } from 'lucide-react';

export default function App() {
  const [currentScore, setCurrentScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(err => console.error("Playback failed", err));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleScoreChange = (score: number) => {
    setCurrentScore(score);
  };

  const handleGameOver = (score: number) => {
    if (score > highScore) setHighScore(score);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-black text-white relative overflow-hidden font-pixel">
      {/* Glitch Infrastructure */}
      <div className="scanline" />
      <div className="noise-overlay" />
      
      {/* Header */}
      <header className="h-[70px] px-10 flex items-center justify-between border-b-8 border-white bg-black z-20 relative shadow-[0_8px_0_var(--color-glitch-magenta)]">
        <div className="flex items-center gap-4">
          <div className="animate-pulse flex items-center gap-2">
            <Zap className="text-glitch-cyan" size={24} />
            <span className="text-glitch-cyan text-sm font-black glitch-text tracking-tighter">PROTOCOL::SNAKE_HARMONY</span>
          </div>
          <div className="h-6 w-[4px] bg-glitch-magenta mx-4 skew-x-12" />
          <span className="text-[10px] text-white bg-glitch-magenta px-2 py-1 font-bold">STATE::LIVE_OVERRIDE</span>
        </div>
        
        <div className="flex gap-16 text-[11px]">
          <div className="flex flex-col items-end border-r-4 border-glitch-cyan pr-6">
            <span className="opacity-50 text-[8px] mb-1">SCORE::INJ</span>
            <span className="text-glitch-magenta font-black text-lg">
              {currentScore.toLocaleString('en-US', { minimumIntegerDigits: 6 })}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="opacity-50 text-[8px] mb-1">RECORD::PEAK</span>
            <span className="text-white font-black text-lg border-b-4 border-glitch-cyan">
              {highScore.toLocaleString('en-US', { minimumIntegerDigits: 6 })}
            </span>
          </div>
        </div>
      </header>


      {/* Main Execution Grid */}
      <main className="flex-1 grid grid-cols-[240px_1fr] p-8 gap-8 z-10 overflow-hidden relative">
        {/* Background Glitch Elements */}
        <div className="absolute top-1/4 left-1/2 w-full h-[2px] bg-glitch-magenta/10 tear-effect" />
        <div className="absolute bottom-1/3 right-0 w-[4px] h-full bg-glitch-cyan/10 tear-effect" />

        <SidebarPlaylist 
          tracks={DUMMY_TRACKS} 
          currentTrackIndex={currentTrackIndex} 
          onTrackSelect={handleTrackSelect} 
        />
        
        <section className="flex items-center justify-center relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 text-[60px] font-black text-white/5 select-none pointer-events-none glitch-text">
            ERROR_CORE
          </div>
          <SnakeGame 
            onScoreChange={handleScoreChange} 
            onGameOver={handleGameOver} 
            isPaused={isPaused} 
            setIsPaused={setIsPaused}
          />
        </section>
      </main>

      {/* Control Dock */}
      <div className="z-20 p-4 bg-black">
        <FooterPlayer 
          currentTrack={currentTrack} 
          isPlaying={isPlaying} 
          onTogglePlay={togglePlay} 
          onSkipForward={skipForward} 
          onSkipBackward={skipBackward} 
        />
      </div>

      {/* System Alerts Container (Floating Props) */}
      <div className="absolute bottom-[100px] right-10 z-30 pointer-events-none">
        <motion.div 
          animate={{ x: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 0.1 }}
          className="bg-white text-black p-2 border-l-8 border-glitch-magenta font-bold text-[8px] uppercase tracking-tighter"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert size={12} />
            SYNCING_AUDIO_STREAM_0xF...
          </div>
        </motion.div>
      </div>

      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={skipForward}
      />
    </div>
  );
}



