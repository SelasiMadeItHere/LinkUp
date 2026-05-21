/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Brush, Eraser, Trash2, Undo2, Award, 
  Send, Sparkles, Trophy, Play, CheckCircle, ShieldAlert 
} from 'lucide-react';
import { QuickdrawGameState, QuickdrawPlayer, QuickdrawGuess, DrawingStroke } from '../types';

interface QuickdrawScreenProps {
  myId: string;
  game: QuickdrawGameState;
  onBack: () => void;
  onReady: () => void;
  onSendStroke: (stroke: DrawingStroke) => void;
  onSubmitGuess: (text: string) => void;
}

const colors = ['#ffffff', '#f87171', '#3b82f6', '#fbbf24', '#22c55e', '#a855f7', '#ec4899'];
const brushSizes = [3, 5, 8, 12];

export default function QuickdrawScreen({
  myId,
  game,
  onBack,
  onReady,
  onSendStroke,
  onSubmitGuess
}: QuickdrawScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#ffffff');
  const [selectedBrush, setSelectedBrush] = useState(5);
  const [guessInput, setGuessInput] = useState('');
  const [lastCoord, setLastCoord] = useState<{ x: number; y: number } | null>(null);

  const me = game.players.find(p => p.id === myId);
  const isDrawer = game.drawerId === myId;
  const isLobby = game.status === 'lobby';
  const isEnded = game.status === 'ended';

  // Initialize Canvas config
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Fixed sizing for coordination consistency
    canvas.width = 300;
    canvas.height = 240;

    const context = canvas.getContext('2d');
    if (!context) return;

    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = selectedColor;
    context.lineWidth = selectedBrush;
    contextRef.current = context;
  }, [game.status, game.currentRound]);

  // Redraw strokes dynamically when peer streams or game updates
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx || isLobby) return;

    // Clear board and redraw everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background grid
    ctx.fillStyle = '#171717';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    game.strokes.forEach(stroke => {
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.brushSize;
      
      if (stroke.isNewStroke) {
        ctx.moveTo(stroke.x, stroke.y);
        ctx.arc(stroke.x, stroke.y, stroke.brushSize / 2, 0, 2 * Math.PI);
        ctx.fillStyle = stroke.color;
        ctx.fill();
      } else {
        ctx.moveTo(stroke.prevX, stroke.prevY);
        ctx.lineTo(stroke.x, stroke.y);
        ctx.stroke();
      }
    });
  }, [game.strokes, isLobby]);

  // Drawing mouse event handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawer || isLobby || isEnded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    setIsDrawing(true);
    setLastCoord({ x, y });

    // Send click anchor stroke
    const newStroke: DrawingStroke = {
      x,
      y,
      prevX: x,
      prevY: y,
      color: selectedColor,
      brushSize: selectedBrush,
      isNewStroke: true
    };
    onSendStroke(newStroke);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isDrawer || !lastCoord || isLobby || isEnded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const newStroke: DrawingStroke = {
      x,
      y,
      prevX: lastCoord.x,
      prevY: lastCoord.y,
      color: selectedColor,
      brushSize: selectedBrush,
      isNewStroke: false
    };

    onSendStroke(newStroke);
    setLastCoord({ x, y });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastCoord(null);
  };

  const handleClear = () => {
    if (!isDrawer) return;
  };

  const submitMyGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim()) return;
    onSubmitGuess(guessInput.trim());
    setGuessInput('');
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative" id="screen_quickdraw">
      
      {/* Top Header Row Navigation */}
      <header className="px-4 py-3 bg-[#121217] border-b border-indigo-500/20 flex items-center justify-between z-10 shrink-0 font-sans">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white" id="btn_quickdraw_back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 font-mono">
              QUICKDRAW ARENA
            </h2>
            <p className="text-[9px] text-zinc-500 font-mono">LOBBY: #{game.roomId.slice(-6).toUpperCase()}</p>
          </div>
        </div>

        {game.status === 'playing' ? (
          <div className="bg-indigo-505 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-mono text-[9px] font-bold">
            <Brush className="w-3.5 h-3.5 animate-bounce" />
            <span>T-MINUS {game.phaseTimer}s</span>
          </div>
        ) : (
          <span className="bg-[#1c1f26] text-zinc-400 border border-zinc-800 font-mono text-[9px] px-2 py-0.5 rounded uppercase tracking-wider">
            Match Queue
          </span>
        )}
      </header>

      {/* Primary Center Core Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-h-[580px]">
        
        {/* GAME SETUP LOBBY */}
        {isLobby && (
          <div className="space-y-4">
            <div className="bg-indigo-950/15 border border-indigo-900/30 p-4 rounded-2xl space-y-2 text-center select-none font-sans">
              <span className="text-3xl animate-bounce block">🎨</span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">Multiplayer Painter Lounge</h3>
              <p className="text-[10px] text-zinc-400 leading-normal max-w-xs mx-auto">
                One player sketches a designated word privately. Other players guess fast in the live chat feed. Speed streaks earn point multipliers!
              </p>
            </div>

            {/* Players slots */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 font-mono tracking-wider">Ready Queue ({game.players.length})</span>
              <div className="grid grid-cols-2 gap-2">
                {game.players.map(p => (
                  <div key={p.id} className="bg-[#121217] border border-zinc-800 p-2.5 rounded-xl flex items-center justify-between gap-1.5 text-xs text-zinc-200">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{p.avatar}</span>
                      <span className="font-bold truncate max-w-[85px]">@{p.username}</span>
                    </div>
                    {p.isReady ? (
                      <span className="text-[9px] font-bold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded">READY</span>
                    ) : (
                      <span className="text-[9px] font-bold text-amber-500 px-2 py-0.5 bg-amber-500/10 rounded animate-pulse">WAIT</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Host controllers triggers readiness */}
            <div className="pt-4 select-none">
              {me && !me.isReady ? (
                <button
                  onClick={onReady}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg hover:shadow-indigo-650/20 shadow-indigo-600/10 cursor-pointer animate-pulse"
                  id="btn_quickdraw_lobby_ready"
                >
                  Confirm Quickdraw Ready State
                </button>
              ) : (
                <div className="bg-[#121217] text-center border border-zinc-800 p-4 rounded-xl text-[10.5px] text-zinc-400 font-sans">
                  <span className="text-indigo-400 font-bold block mb-1">✓ WAITING MATCHMAKERS</span>
                  Connecting synchronized coordinates node.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACTIVE PLAYING ROUND */}
        {game.status === 'playing' && (
          <div className="space-y-4">
            
            {/* Round info notification banner */}
            <div className="bg-[#121217] border border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between text-xs select-none relative overflow-hidden">
              <div className="space-y-0.5 relative font-sans">
                <span className="text-[9.5px] text-indigo-400 font-mono tracking-wider block">
                  ROUND {game.currentRound} / {game.totalRounds} • {isDrawer ? 'YOUR TURN' : 'GUESS THE WORD'}
                </span>
                
                {isDrawer ? (
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    DRAW THIS WORD: 
                    <span className="bg-yellow-400/20 text-yellow-300 font-mono border border-yellow-500/30 px-2 py-0.5 rounded uppercase">
                      {game.currentWord}
                    </span>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-zinc-350">
                    Active Drawer: <span className="text-indigo-400">@{game.players.find(p => p.id === game.drawerId)?.username}</span>
                  </div>
                )}
              </div>

              {me?.hasGuessedCorrectly && (
                <span className="bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/30 font-bold block text-[10px] animate-bounce shrink-0">
                  ✓ CORRECT
                </span>
              )}
            </div>

            {/* CANVAS INTERACTIVE BOARD PANEL */}
            <div className="flex flex-col items-center bg-zinc-900/10 border border-zinc-805 p-2.5 rounded-2xl relative shadow-xl overflow-hidden">
              
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="bg-neutral-950 rounded-xl border border-zinc-850 touch-none block shadow-inner w-[300px] h-[240px]"
              />

              {/* Drawer custom canvas controls tools layout */}
              {isDrawer && (
                <div className="w-full mt-3 flex items-center justify-between gap-3 text-xs border-t border-zinc-805 pt-3 select-none">
                  
                  {/* Colors palettes */}
                  <div className="flex items-center gap-1.5 overflow-x-auto min-w-0">
                    {colors.map(color => (
                       <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className="w-5 h-5 rounded-full border shadow-md shrink-0 transition cursor-pointer"
                        style={{
                          backgroundColor: color,
                          borderColor: selectedColor === color ? '#6366f1' : 'rgba(255,255,255,0.1)'
                        }}
                      />
                    ))}
                  </div>

                  {/* Brush sizes presets */}
                  <div className="flex items-center gap-1 border-l border-zinc-800 pl-2 shrink-0">
                    {brushSizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedBrush(size)}
                        className={`p-1.5 text-[9.5px] rounded transition cursor-pointer ${
                          selectedBrush === size ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-bold' : 'text-neutral-500'
                        }`}
                      >
                        {size}px
                      </button>
                    ))}
                  </div>

                </div>
              )}

            </div>

            {/* Live Chat Guess records scrolls thread */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 font-mono tracking-wider">Chamber Guess Feed</span>
              <div className="bg-[#121217] border border-zinc-800 p-3 rounded-2xl h-28 overflow-y-auto space-y-2.5 flex flex-col-reverse justify-end font-mono">
                {game.guesses.slice().reverse().map((guess, idx) => (
                  <div key={idx} className="text-[10px] leading-relaxed">
                    {guess.isCorrect ? (
                      <span className="text-emerald-400 font-bold block animate-pulse">
                        🎉 @{guess.username}: {guess.text} (+{guess.scoreGained} pts)
                      </span>
                    ) : (
                      <span className="text-zinc-400 text-[10.5px]">
                        <span className="text-zinc-500">@{guess.username}:</span> {guess.text}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Input guess typing box if you are NOT the drawer */}
            {!isDrawer && !me?.hasGuessedCorrectly && (
              <form onSubmit={submitMyGuess} className="flex gap-2 select-none">
                <input
                  type="text"
                  placeholder="Type guess keyword here..."
                  value={guessInput}
                  onChange={e => setGuessInput(e.target.value.toLowerCase().replace(/[^a-z]/g, ''))}
                  className="flex-1 bg-[#1c1f26] border border-zinc-800 focus:border-indigo-500 text-zinc-100 placeholder-zinc-500 text-xs rounded-xl px-3.5 py-2 outline-none font-semibold transition"
                  required
                />
                <button type="submit" className="px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 rounded-xl transition cursor-pointer flex items-center gap-1 shrink-0">
                  <Send className="w-3.5 h-3.5" />
                  Guess
                </button>
              </form>
            )}

            {/* Score lists columns */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 font-mono tracking-wider">Round Scores Board</span>
              <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono select-none">
                {game.players.map(p => (
                  <div key={p.id} className="bg-[#121217] border border-[#1c1f26] p-2 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span>{p.avatar}</span>
                      <span className="font-bold text-zinc-300 truncate max-w-[70px]">@{p.username}</span>
                    </div>
                    <span className="text-yellow-500 font-semibold">{p.score} pts</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* MATCH END OVERVIEW SUMMARY */}
        {isEnded && (
          <div className="space-y-4 text-center select-none py-6">
            <span className="text-5xl animate-bounce block">🏆</span>
            <div>
              <span className="text-[10px] font-black tracking-widest font-mono text-indigo-400 uppercase">MATCH CONCLUDED</span>
              <h2 className="text-lg font-black text-white mt-1 uppercase">ARENA TOURNAMENT COMPLETED</h2>
            </div>

            <p className="text-[11px] text-zinc-400 max-w-xs mx-auto leading-relaxed font-sans">
              Total sketching allocations successfully saved in local profile nodes. Peer matching rewards distributed!
            </p>

            {/* Leaderboards highlights */}
            <div className="bg-[#121217] p-4 rounded-xl border border-zinc-800 text-left max-w-xs mx-auto space-y-2 font-mono text-[10px]">
              <span className="font-bold text-yellow-500 uppercase tracking-widest block border-b border-zinc-800 pb-1 flex items-center gap-1.5 text-[9px]">
                <Award className="w-3.5 h-3.5 animate-bounce" />
                FINAL STANDINGS SCORECARD
              </span>
              {game.players
                .slice()
                .sort((a, b) => b.score - a.score)
                .map((p, idx) => (
                  <div key={p.id} className="flex justify-between items-center text-xs py-0.5">
                    <span className="text-zinc-500">{idx + 1}. @{p.username}:</span>
                    <span className="text-white font-black">{p.score} total pts</span>
                  </div>
                ))}
            </div>

            <button
              onClick={onReady}
              className="mt-4 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95 cursor-pointer inline-flex items-center gap-1.5 font-sans"
              id="btn_quickdraw_restart"
            >
              <Play className="w-4 h-4 fill-white" />
              Draw Again!
            </button>
          </div>
        )}

      </div>

      <footer className="px-4 py-3 border-t border-zinc-850 bg-[#121217] text-[10px] text-zinc-500 text-center font-mono select-none">
        {game.status === 'playing' ? 'TIP: Broadcasters coordinates synced in real-time. Zoom into vectors.' : 'LINKUP ARENA GRID'}
      </footer>

    </div>
  );
}
