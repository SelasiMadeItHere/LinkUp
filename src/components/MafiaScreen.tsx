/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Shield, Timer, ShieldAlert, Heart, Eye, ArrowLeft,
  Volume2, HelpCircle, UserX, UserCheck, Play, Swords 
} from 'lucide-react';
import { MafiaGameState, MafiaPlayer, MafiaRole } from '../types';

interface MafiaScreenProps {
  myId: string;
  myUsername: string;
  game: MafiaGameState;
  onBack: () => void;
  onReady: () => void;
  onNightAction: (targetId: string, actionType: 'kill' | 'heal' | 'investigate') => void;
  onVote: (targetId: string) => void;
}

export default function MafiaScreen({
  myId,
  myUsername,
  game,
  onBack,
  onReady,
  onNightAction,
  onVote
}: MafiaScreenProps) {
  const [showRoleCard, setShowRoleCard] = useState(false);
  const [targetSelected, setTargetSelected] = useState<string | null>(null);

  const me = game.players.find(p => p.id === myId);
  const myRole = me?.role;
  const isHost = game.hostId === myId;
  const allReady = game.players.every(p => p.isReady);

  // Auto trigger reveal flash
  useEffect(() => {
    if (game.phase === 'role_reveal') {
      setShowRoleCard(true);
    }
  }, [game.phase]);

  const handleActionSubmit = (targetId: string) => {
    if (!myRole || !me?.isAlive) return;
    setTargetSelected(targetId);
    
    let type: 'kill' | 'heal' | 'investigate' = 'kill';
    if (myRole === 'doctor') type = 'heal';
    if (myRole === 'detective') type = 'investigate';
    
    onNightAction(targetId, type);
  };

  return (
    <div className="flex-1 bg-neutral-950 flex flex-col justify-between overflow-hidden relative">
      
      {/* Cinematic Top Header */}
      <header className="px-4 py-3 bg-neutral-900 border-b border-rose-500/20 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white" id="btn_mafia_back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400 font-mono">
              MAFIA SYNDICATE
            </h2>
            <p className="text-[9px] text-neutral-500 font-mono">ROOM: #{game.roomId.slice(-6).toUpperCase()}</p>
          </div>
        </div>

        {/* Dynamic ticking phase state badge */}
        {game.status === 'playing' ? (
          <div className="bg-rose-500/10 border border-rose-500/40 text-rose-400 px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-mono text-[9px] font-bold">
            <Timer className="w-3.5 h-3.5 animate-spin" />
            <span>COUNTDOWN {game.phaseTimer}s</span>
          </div>
        ) : (
          <span className="bg-neutral-800 text-neutral-400 border border-neutral-700 font-mono text-[9px] px-2 py-0.5 rounded uppercase tracking-wider">
            Lobby Setup
          </span>
        )}
      </header>

      {/* Main interactive center stack */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-h-[580px]">
        
        {/* GAME STATUS LOBBY LOBBY DESIGN */}
        {game.status === 'lobby' && (
          <div className="space-y-4">
            <div className="bg-rose-950/15 border border-rose-900/30 p-4 rounded-2xl space-y-2 text-center select-none">
              <span className="text-3xl animate-bounce block">🎙️</span>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Mafia Social Match Room</h3>
              <p className="text-[10px] text-neutral-400 leading-normal max-w-xs mx-auto">
                Invite friends globally. We pre-populate slots with AI bot modules Sherlock, Elena, K-Pop, and Neo to guarantee immediate multi-player gameplay!
              </p>
            </div>

            {/* Players slots */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-neutral-500 font-mono tracking-wider">Lobby Player Queue ({game.players.length})</span>
              <div className="grid grid-cols-2 gap-2">
                {game.players.map(p => (
                  <div key={p.id} className="bg-neutral-900 border border-neutral-805 p-2.5 rounded-xl flex items-center justify-between gap-1.5 text-xs text-neutral-200">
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

            {/* Host actions layout */}
            <div className="pt-4 space-y-2 select-none">
              {me && !me.isReady ? (
                <button
                  onClick={onReady}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl shadow-lg hover:shadow-rose-600/20 shadow-rose-600/10 cursor-pointer animate-pulse"
                  id="btn_mafia_lobby_ready"
                >
                  Ready to Start Mafia Card Game
                </button>
              ) : (
                <div className="bg-neutral-900/90 text-center border border-zinc-800 p-4 rounded-xl text-[10.5px] text-neutral-400 font-sans">
                  <span className="text-indigo-400 font-bold block mb-1">✓ LOBBY CONFIRMED</span>
                  Waiting for backend nodes to distribute private roles. Fastening connections...
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACTIVE PLAYING GAMEPHASES */}
        {game.status === 'playing' && (
          <div className="space-y-4">
            
            {/* General state announcement notice banner */}
            <div className="bg-neutral-900 border border-neutral-800 p-3.5 rounded-2xl flex items-start gap-2.5 shadow-2xl relative overflow-hidden text-xs">
              <div className="space-y-1 relative">
                <span className="text-[9px] uppercase tracking-widest font-mono text-rose-500 font-extrabold block">
                  CYCLE: DAY {game.dayNumber} • PHASE: {game.phase.replace('_', ' ').toUpperCase()}
                </span>
                
                {/* Specific descriptions based on active phase type */}
                <p className="text-neutral-300 font-medium leading-normal text-[10.5px]">
                  {game.phase === 'role_reveal' && 'Privately check your target role card assignment shown below. Do not share codes.'}
                  {game.phase === 'night_mafia' && 'Night falls. If you are MAFIA, select a Civilian to assassinate. Others sleep.'}
                  {game.phase === 'night_doctor' && 'The Doctor wakes up to apply immunity cures. Save lives.'}
                  {game.phase === 'night_detective' && 'The Detective runs fingerprint scans. Investigate profile cards.'}
                  {game.phase === 'day_discussion' && 'Discussion logs active! Accuse suspects, read chatbot debates and look for holes.'}
                  {game.phase === 'day_voting' && 'Select suspect tiles in the ballot box list below to cast elimination votes.'}
                  {game.phase === 'elimination_reveal' && 'Processing voting results...'}
                </p>
              </div>
            </div>

            {/* Private Role card popup during role reveal phase */}
            {showRoleCard && game.phase === 'role_reveal' && (
              <div className="bg-gradient-to-br from-rose-950 via-neutral-950 to-neutral-950 border border-rose-500/40 p-5 rounded-2.5 text-center animate-bounce shadow-2xl space-y-3 relative select-none">
                <span className="text-5xl block animate-pulse">
                  {myRole === 'mafia' ? '💀' : myRole === 'doctor' ? '🩺' : myRole === 'detective' ? '🔍' : '🧑‍🌾'}
                </span>
                <div>
                  <h4 className="text-sm font-black text-rose-400 uppercase tracking-widest">YOUR SECRET ROLE</h4>
                  <span className="bg-white/10 text-white font-mono font-bold text-xs px-4 py-1.5 rounded-lg border border-white/20 mt-1.5 inline-block uppercase">
                    {myRole || 'CIVILIAN'}
                  </span>
                </div>
                <p className="text-[9.5px] text-neutral-400 max-w-xs mx-auto leading-relaxed">
                  {myRole === 'mafia' && 'Eliminate Civilians until you outnumber them. Coordinate secret targets.'}
                  {myRole === 'doctor' && 'Select one person every night to heal. You can heal yourself.'}
                  {myRole === 'detective' && 'Select one suspect target card to inspect. We will reveal if they are Mafia.'}
                  {myRole === 'civilian' && 'Unmask the Mafia through logic debates. Cast ballots daily.'}
                </p>
                <button
                  onClick={() => setShowRoleCard(false)}
                  className="w-full text-[10.5px] py-1.5 bg-rose-500 hover:bg-rose-400 text-black font-black uppercase rounded-lg transition shrink-0 mt-2 cursor-pointer"
                  id="btn_mafia_reveal_close"
                >
                  Acknowledge and Sleep
                </button>
              </div>
            )}

            {/* Detective private result view */}
            {myRole === 'detective' && game.phase === 'night_detective' && game.investigationResult && (
              <div className="bg-indigo-500/10 border border-indigo-500/40 text-indigo-300 p-3 rounded-xl font-mono text-[10px] flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>{game.investigationResult}</span>
              </div>
            )}

            {/* Debate / Event activity log scroll list */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-neutral-500 font-mono tracking-wider">Activity Wire Reports ({game.logs.length})</span>
              <div className="bg-neutral-950 border border-neutral-850 p-3 rounded-2xl h-36 overflow-y-auto space-y-2.5 flex flex-col-reverse justify-end font-sans">
                {game.logs.slice().reverse().map((log, idx) => (
                  <div key={idx} className="text-[10px] leading-relaxed select-all">
                    {log.startsWith('💬') ? (
                      <span className="text-indigo-300 font-mono font-semibold">{log}</span>
                    ) : log.includes('TRAGEDY') || log.includes('voted out') ? (
                      <span className="text-rose-400 font-bold block">{log}</span>
                    ) : log.includes('HEROIC SAVE') ? (
                      <span className="text-emerald-400 font-bold block">{log}</span>
                    ) : (
                      <span className="text-neutral-400 font-medium block">{log}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Voting ballot box or Night Target buttons */}
            {me?.isAlive && (
              <div className="space-y-2">
                <span className="block text-[9px] uppercase font-bold text-neutral-500 font-mono tracking-widest">
                  {game.phase.startsWith('night_') ? 'Select Night Action Target' : 'Cast Vote Ballot'}
                </span>
                
                <div className="grid grid-cols-2 gap-2">
                  {game.players.filter(p => p.id !== myId && p.isAlive).map(p => {
                    const isTargeted = targetSelected === p.id || game.votes[myId] === p.id;
                    const canAct = 
                      (myRole === 'mafia' && game.phase === 'night_mafia') ||
                      (myRole === 'doctor' && game.phase === 'night_doctor') ||
                      (myRole === 'detective' && game.phase === 'night_detective') ||
                      (game.phase === 'day_voting');

                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          if (!canAct) return;
                          if (game.phase.startsWith('night_')) {
                            handleActionSubmit(p.id);
                          } else {
                            onVote(p.id);
                          }
                        }}
                        disabled={!canAct}
                        className={`p-3 rounded-xl border flex items-center justify-between transition relative overflow-hidden select-none cursor-pointer ${
                          isTargeted
                            ? 'bg-rose-500/10 border-rose-500/50 text-white font-bold'
                            : 'bg-neutral-900 border-neutral-805 text-neutral-400 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs truncate">
                          <span className="text-lg">{p.avatar}</span>
                          <span className="truncate max-w-[85px]">@{p.username}</span>
                        </div>
                        {isTargeted ? (
                          <span className="bg-rose-600 text-neutral-950 font-black text-[8px] px-1.5 py-0.5 rounded font-mono uppercase">
                            SELECTED
                          </span>
                        ) : (
                          <span className="text-[9px] text-neutral-600 font-mono uppercase">CHOOSE</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Alive overview scorecard grid */}
            <div className="space-y-2">
              <span className="block text-[9px] uppercase font-bold text-neutral-500 font-mono tracking-wider">Survivor Standing Logs</span>
              <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono select-none">
                {game.players.map(p => (
                  <div key={p.id} className={`p-1.5 border rounded-lg text-center ${
                    p.isAlive 
                      ? 'bg-neutral-900 border-neutral-850 text-neutral-300' 
                      : 'bg-rose-950/10 border-rose-900/10 text-neutral-600 line-through'
                  }`}>
                    <span className="text-lg block mb-0.5">{p.avatar}</span>
                    <span className="truncate block font-bold">@{p.username}</span>
                    <span className={`text-[7px] font-bold ${p.isAlive ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {p.isAlive ? 'ALIVE' : 'RIP'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* GAME OVER STATE VIEW */}
        {game.phase === 'game_over' && (
          <div className="space-y-4 text-center select-none py-6">
            <span className="text-5xl animate-bounce block">
              {game.winner === 'mafia' ? '💀' : '🕊️'}
            </span>
            <div>
              <span className="text-[10px] font-black tracking-widest font-mono text-rose-500 uppercase">MATCH CONCLUDED</span>
              <h2 className="text-lg font-black text-white mt-1 uppercase">
                {game.winner === 'mafia' ? 'The Mafia Syndicate Won!' : 'The Loyal Civilians Won!'}
              </h2>
            </div>
            
            <p className="text-[11px] text-neutral-400 max-w-xs mx-auto leading-relaxed">
              {game.winner === 'mafia' 
                ? 'The civilians were outnumbered despite logical efforts. Red syndicate coins allocated.'
                : 'All secret killer nodes successfully unmasked and eliminated. Green badge rating boosted!'}
            </p>

            <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-850 text-[10px] font-mono text-neutral-400 space-y-1.5 text-left max-w-xs mx-auto">
              <span className="font-bold text-indigo-400 uppercase tracking-wider block border-b border-neutral-800 pb-1">Final Role Revelations</span>
              {game.players.map(p => (
                <div key={p.id} className="flex justify-between items-center">
                  <span>@{p.username}:</span>
                  <span className="text-white uppercase font-bold">[{p.role}]</span>
                </div>
              ))}
            </div>

            <button
              onClick={onReady}
              className="mt-4 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs rounded-xl shadow-lg transition active:scale-95 cursor-pointer inline-flex items-center gap-1.5"
              id="btn_mafia_restart"
            >
              <Swords className="w-4 h-4" />
              Start New Mafia Cycle
            </button>
          </div>
        )}

      </div>

      {/* Footer advice */}
      <footer className="px-4 py-3 border-t border-neutral-900 bg-neutral-950 text-[10px] text-neutral-500 text-center font-mono">
        {game.status === 'playing' ? 'TIP: Mafia chats are encrypted. Look out for shifty votes.' : 'LINKUP ONLINE SYNCD ENGINE'}
      </footer>

    </div>
  );
}
