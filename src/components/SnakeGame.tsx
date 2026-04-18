/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Point, GameState } from "../types";
import { GRID_SIZE, INITIAL_SPEED, MIN_SPEED, SPEED_INCREMENT } from "../constants";

export function SnakeGame() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });
  const [gameState, setGameState] = useState<GameState>({
    snake: [{ x: 10, y: 10 }],
    food: { x: 5, y: 5 },
    direction: { x: 0, y: -1 },
    isGameOver: false,
    score: 0,
    highScore: parseInt(localStorage.getItem("snakeHighScore") || "0"),
  });
  
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const speedRef = useRef<number>(INITIAL_SPEED);

  // ResizeObserver for responsive canvas
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        const size = Math.min(width, 600); // Max 600px
        setDimensions({ width: size, height: size });
      }
    });
    
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const getRandomPoint = useCallback((): Point => ({
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  }), []);

  const resetGame = () => {
    setGameState(prev => ({
      snake: [{ x: 10, y: 10 }],
      food: getRandomPoint(),
      direction: { x: 0, y: -1 },
      isGameOver: false,
      score: 0,
      highScore: prev.highScore,
    }));
    speedRef.current = INITIAL_SPEED;
    setIsPaused(false);
  };

  const moveSnake = useCallback(() => {
    setGameState(prev => {
      if (prev.isGameOver || isPaused) return prev;

      const newHead = {
        x: (prev.snake[0].x + prev.direction.x + GRID_SIZE) % GRID_SIZE,
        y: (prev.snake[0].y + prev.direction.y + GRID_SIZE) % GRID_SIZE,
      };

      if (prev.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        if (prev.score > prev.highScore) {
          localStorage.setItem("snakeHighScore", prev.score.toString());
        }
        return { ...prev, isGameOver: true, highScore: Math.max(prev.score, prev.highScore) };
      }

      const newSnake = [newHead, ...prev.snake];
      
      if (newHead.x === prev.food.x && newHead.y === prev.food.y) {
        speedRef.current = Math.max(MIN_SPEED, speedRef.current - SPEED_INCREMENT);
        return {
          ...prev,
          snake: newSnake,
          food: getRandomPoint(),
          score: prev.score + 10,
        };
      } else {
        newSnake.pop();
        return { ...prev, snake: newSnake };
      }
    });
  }, [isPaused, getRandomPoint]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setGameState(prev => {
        switch (e.key) {
          case "ArrowUp": if (prev.direction.y === 0) return { ...prev, direction: { x: 0, y: -1 } }; break;
          case "ArrowDown": if (prev.direction.y === 0) return { ...prev, direction: { x: 0, y: 1 } }; break;
          case "ArrowLeft": if (prev.direction.x === 0) return { ...prev, direction: { x: -1, y: 0 } }; break;
          case "ArrowRight": if (prev.direction.x === 0) return { ...prev, direction: { x: 1, y: 0 } }; break;
        }
        return prev;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const animate = useCallback((time: number) => {
    if (time - lastUpdateRef.current > speedRef.current) {
      moveSnake();
      lastUpdateRef.current = time;
    }
    gameLoopRef.current = requestAnimationFrame(animate);
  }, [moveSnake]);

  useEffect(() => {
    gameLoopRef.current = requestAnimationFrame(animate);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [animate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = dimensions.width / GRID_SIZE;

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dynamic Grid Background
    ctx.strokeStyle = "rgba(0, 243, 255, 0.1)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * size, 0); ctx.lineTo(i * size, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(canvas.width, i * size); ctx.stroke();
    }

    // Food (Magenta Glitch)
    ctx.fillStyle = "#ff00ff";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff00ff";
    ctx.fillRect(gameState.food.x * size + 4, gameState.food.y * size + 4, size - 8, size - 8);
    
    // Food Sparkle
    ctx.fillStyle = "white";
    ctx.fillRect(gameState.food.x * size + size/2 - 1, gameState.food.y * size + size/2 - 1, 2, 2);

    // Snake
    gameState.snake.forEach((segment, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? "#00f3ff" : "#ff00ff";
      ctx.shadowBlur = isHead ? 20 : 5;
      ctx.shadowColor = isHead ? "#00f3ff" : "#ff00ff";
      
      const padding = isHead ? 1 : 2;
      ctx.fillRect(segment.x * size + padding, segment.y * size + padding, size - padding*2, size - padding*2);
      
      if (isHead) {
        // Snake Eyes
        ctx.fillStyle = "black";
        ctx.shadowBlur = 0;
        ctx.fillRect(segment.x * size + size/4, segment.y * size + size/4, 2, 2);
        ctx.fillRect(segment.x * size + size*3/4 - 2, segment.y * size + size/4, 2, 2);
      }
    });

  }, [gameState, dimensions]);

  return (
    <div ref={containerRef} className="w-full max-w-[600px] flex flex-col items-center animate-tear">
      {/* HUD */}
      <div className="w-full flex flex-col sm:flex-row justify-between mb-4 font-pixel text-[8px] sm:text-[10px] text-neon-cyan uppercase tracking-widest bg-neon-cyan/5 p-2 border-l-2 border-neon-cyan">
        <div className="flex items-center gap-2">
          <span className="text-neon-magenta text-[8px]">{"["}</span> DATA_VALUE <span className="text-neon-magenta text-[8px]">{"]"}</span> 
          <span>{gameState.score.toString().padStart(6, "0")}</span>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <span className="text-white/40">HI_RECORD:</span> 
          <span className="text-neon-magenta">{gameState.highScore.toString().padStart(6, "0")}</span>
        </div>
      </div>

      <div className="relative border-[4px] border-white/10 shadow-[20px_20px_0_rgba(255,0,255,0.2)] bg-black overflow-hidden group">
        <canvas 
          ref={canvasRef} 
          width={dimensions.width} 
          height={dimensions.height} 
          className="cursor-none crt-flicker grayscale brightness-125 saturate-200"
        />
        
        {/* Screen Tearing Simulator */}
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-20 bg-gradient-to-b from-transparent via-neon-cyan/50 to-transparent h-4 animate-bounce" />

        <AnimatePresence>
          {(isPaused || gameState.isGameOver) && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-6 border-4 border-neon-magenta animate-glitch"
            >
              <div className="static-noise absolute inset-0 opacity-10" />
              
              {gameState.isGameOver ? (
                <div className="text-center relative z-10">
                  <h2 className="text-neon-magenta text-3xl sm:text-5xl font-black mb-6 glitch-text" data-text="SYSTEM_CRASH">
                    SYSTEM_CRASH
                  </h2>
                  <p className="text-white/40 text-[10px] sm:text-xs mb-10 leading-loose uppercase tracking-[3px]">
                    CORE_DUMPED // SEGMENTATION_FAULT<br/>
                    REASON: PROTOCOL_VIOLATION_0x09
                  </p>
                  <button 
                    onClick={resetGame}
                    className="min-h-[50px] min-w-[200px] border-2 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all uppercase text-xs font-bold tracking-[4px]"
                  >
                    REBOOT_SEQUENCER
                  </button>
                </div>
              ) : (
                <div className="text-center relative z-10">
                  <h2 className="text-neon-cyan text-xl sm:text-3xl font-black mb-10 tracking-[10px] animate-pulse">
                    SNAKE_OS
                  </h2>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="min-h-[60px] min-w-[240px] bg-neon-cyan text-black font-black uppercase tracking-[5px] hover:skew-x-12 transition-transform shadow-[10px_10px_0_#ff00ff]"
                  >
                    RUN_PROCESS
                  </button>
                  <p className="mt-8 text-white/30 text-[8px] uppercase tracking-tighter max-w-[200px] mx-auto opacity-50">
                    USE_NAV_INTERFACES_OR_KEYBOARD_VECTORS
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid status bars */}
      <div className="w-full mt-6 grid grid-cols-8 gap-1 h-3">
        {[...Array(8)].map((_, i) => (
          <motion.div 
            key={i} 
            className="bg-neon-magenta/20"
            animate={{ 
              backgroundColor: i < (gameState.score / 20) % 8 ? "#ff00ff" : "#333",
              scaleY: i < (gameState.score / 20) % 8 ? [1, 1.2, 1] : 1
            }}
          />
        ))}
      </div>
    </div>
  );
}
