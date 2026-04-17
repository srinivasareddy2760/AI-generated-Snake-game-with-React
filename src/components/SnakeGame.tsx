import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, Power } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIR = { x: 0, y: -1 };

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  onGameOver: (score: number) => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
}

export default function SnakeGame({ onScoreChange, onGameOver, isPaused, setIsPaused }: SnakeGameProps) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIR);
  const [localScore, setLocalScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const nextDirectionRef = useRef(INITIAL_DIR);

  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIR);
    nextDirectionRef.current = INITIAL_DIR;
    setFood(generateFood(INITIAL_SNAKE));
    setLocalScore(0);
    onScoreChange(0);
    setIsGameOver(false);
    setIsPaused(false);
  };

  const update = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const nextDir = nextDirectionRef.current;
      const newHead = {
        x: (head.x + nextDir.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + nextDir.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        onGameOver(localScore);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = localScore + 10;
        setLocalScore(newScore);
        onScoreChange(newScore);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      setDirection(nextDir);
      return newSnake;
    });
  }, [isGameOver, isPaused, food, generateFood, localScore, onScoreChange, onGameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': case 'w':
          if (direction.y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown': case 's':
          if (direction.y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft': case 'a':
          if (direction.x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight': case 'd':
          if (direction.x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
        case ' ':
          if (isGameOver) resetGame();
          else setIsPaused(!isPaused);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver, isPaused, setIsPaused]);

  useEffect(() => {
    const loop = (time: number) => {
      if (time - lastUpdateRef.current > 100) {
        update();
        lastUpdateRef.current = time;
      }
      gameLoopRef.current = requestAnimationFrame(loop);
    };
    gameLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [update]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Food (Magenta Square)
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(food.x * size + 2, food.y * size + 2, size - 4, size - 4);

    // Snake (Cyan Squares)
    snake.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#ffffff' : '#00ffff';
      ctx.fillRect(segment.x * size + 1, segment.y * size + 1, size - 2, size - 2);
    });
  }, [snake, food]);

  return (
    <div className="border-8 border-white p-4 bg-black relative shadow-[16px_16px_0_var(--color-glitch-magenta)]">
      {/* Grid Overlay */}
      <div className="absolute inset-4 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '25px 25px' }} />
      
      <canvas 
        ref={canvasRef} 
        width={500} 
        height={500} 
        className="block border-4 border-glitch-cyan"
      />
      
      <AnimatePresence>
        {(isPaused || isGameOver) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black flex flex-col items-center justify-center p-10 z-50 overflow-hidden"
          >
            {isGameOver ? (
              <div className="text-center w-full">
                <div className="flex justify-center mb-6">
                  <AlertTriangle size={64} className="text-glitch-magenta animate-bounce" />
                </div>
                <h2 className="text-2xl font-black text-white glitch-text mb-4 tracking-tighter">FATAL_ERROR::CORE_BREACH</h2>
                <div className="bg-glitch-magenta text-black px-4 py-2 mb-8 inline-block font-bold text-[10px]">
                  REASON::COLLISION_DETECTED
                </div>
                <button 
                  onClick={resetGame}
                  className="w-full flex items-center justify-center gap-4 px-8 py-4 bg-white text-black font-black text-sm border-4 border-glitch-cyan hover:translate-x-1 hover:translate-y-1 hover:shadow-none shadow-[8px_8px_0_var(--color-glitch-cyan)] active:translate-x-2 active:translate-y-2 transition-all"
                >
                  <Power size={20} />
                  REINITIALIZE_GRID
                </button>
              </div>
            ) : (
              <div className="text-center">
                <h2 className="text-3xl font-black text-glitch-cyan glitch-text mb-8 tracking-tighter">SEQ::SUSPENDED</h2>
                <div className="text-[10px] text-white/60 mb-10 animate-pulse">
                  WAitIng_FOR_uSER_pROmpT...
                </div>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-12 py-4 bg-glitch-cyan text-black font-black text-sm border-4 border-white shadow-[8px_8px_0_var(--color-glitch-magenta)] hover:scale-105 active:shadow-none transition-all"
                >
                  RESUME_EXECUTION
                </button>
              </div>
            )}
            
            {/* Random Glitch Text decor */}
            <div className="absolute top-4 left-4 text-[6px] text-glitch-cyan">MEM::0x4F92</div>
            <div className="absolute bottom-4 right-4 text-[6px] text-glitch-magenta">STACK::OVERFLOW</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

