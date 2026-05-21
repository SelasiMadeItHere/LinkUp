/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Trophy, Medal, Shield, Sparkles, MapPin, Award, 
  ArrowLeft, Copy, Check, Share2, TrendingUp 
} from 'lucide-react';
import { LeaderboardRow } from '../types';

interface LeaderboardScreenProps {
  myId: string;
  leaderboard: LeaderboardRow[];
  onBack: () => void;
}

export default function LeaderboardScreen({
  myId,
  leaderboard,
  onBack
}: LeaderboardScreenProps) {
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState<string | null>(null);

  const handleCopyCard = (row: LeaderboardRow) => {
    setCopiedCardId(row.userId);
    setTimeout(() => setCopiedCardId(null), 2000);
    
    // Copy a clean textual card summary to clipboard
    const textStr = `🏆 [LinkUp Social Card] @${row.username} has achieved Rank #${row.rank} with ${row.gamingScore} pts! Mafia Wins: ${row.mafiaWins}, Quickdraw Wins: ${row.quickdrawWins}. Join LinkUp today!`;
    navigator.clipboard.writeText(textStr);
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative" id="screen_leaderboards">
      
      {/* Top Header Row Navigation */}
      <header className="px-4 py-3 bg-[#121217] border-b border-zinc-800 flex items-center justify-between shrink-0 font-sans">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white" id="btn_lead_back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white uppercase font-sans">
              LinkUp Arena Shards
            </h2>
            <p className="text-[9.5px] text-zinc-500 font-mono uppercase tracking-wider font-mono">
              REAL-TIME SOCIAL STANDINGS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-yellow-405/10 border border-yellow-500/20 text-yellow-500 font-bold font-mono text-[9px] px-2.5 py-1 rounded-lg">
          <Trophy className="w-3.5 h-3.5" />
          <span>TOP TIERS SECURED</span>
        </div>
      </header>

      {/* Main leader scrolls viewport grid */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4 max-h-[580px]">
        
        {/* Dynamic MVP Highlights banner grid */}
        <div className="bg-[#121217] p-3 rounded-2xl border border-zinc-800 space-y-2 select-none">
          <span className="block text-[8.5px] uppercase font-bold text-zinc-500 tracking-widest font-mono flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-indigo-400" />
            Seasonal Grandmaster Badges
          </span>

          <div className="grid grid-cols-2 gap-2">
            
            {/* Mafia MVP */}
            <div className="bg-gradient-to-br from-rose-950/20 to-zinc-950 border border-rose-900/15 p-2.5 rounded-xl text-center space-y-1">
              <span className="text-xl inline-block animate-bounce">🕵️‍♂️</span>
              <h4 className="text-[10px] font-bold text-rose-450 text-rose-400 uppercase tracking-tight">Mafia Syndicate MVP</h4>
              <p className="text-[8.5px] font-mono text-white">@Sherlock_Mind</p>
              <span className="text-[7.5px] text-zinc-500 uppercase block font-mono">42 Strategic Wins</span>
            </div>

            {/* Quickdraw MVP */}
            <div className="bg-gradient-to-br from-indigo-950/20 to-zinc-950 border border-indigo-900/15 p-2.5 rounded-xl text-center space-y-1">
              <span className="text-xl inline-block animate-bounce">🎨</span>
              <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-tight">Vector Sketch MVP</h4>
              <p className="text-[8.5px] font-mono text-white">@Elena_Draws</p>
              <span className="text-[7.5px] text-zinc-500 uppercase block font-mono">68 Recognition Wins</span>
            </div>

          </div>
        </div>

        {/* Global Standings Queue lists */}
        <div className="space-y-2">
          <span className="block text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">Global Leaderboard Rank Shards</span>
          
          <div className="bg-[#121217] border border-zinc-800 rounded-2xl overflow-hidden divide-y divide-[#0c0d11]">
            {leaderboard.map((row, idx) => {
              const isMe = row.userId === myId;
              const isGold = row.rank === 1;
              const isSilver = row.rank === 2;
              const isBronze = row.rank === 3;

              return (
                <div
                  key={row.userId}
                  className={`p-3.5 flex items-center justify-between hover:bg-[#1c1f26]/40 transition ${
                    isMe ? 'bg-indigo-500/5 border-l-2 border-indigo-500' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    
                    {/* Rank Indicator */}
                    <div className="w-6 shrink-0 text-center font-mono font-black text-xs">
                      {isGold ? (
                        <Medal className="w-5 h-5 text-yellow-500 mx-auto" />
                      ) : isSilver ? (
                        <Medal className="w-5 h-5 text-zinc-400 mx-auto" />
                      ) : isBronze ? (
                        <Medal className="w-5 h-5 text-amber-600 mx-auto" />
                      ) : (
                        <span className="text-zinc-500">#{row.rank}</span>
                      )}
                    </div>

                    {/* Avatar and name */}
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lg shrink-0">
                      {row.avatar}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-bold text-xs truncate max-w-[95px] ${isMe ? 'text-indigo-400 font-extrabold' : 'text-white'}`}>
                          @{row.username}
                        </span>
                        {isMe && <span className="text-[7.5px] bg-indigo-600 text-white font-extrabold px-1.5 rounded uppercase">you</span>}
                      </div>
                      
                      {/* Secondary metrics row */}
                      <span className="text-[8.5px] text-zinc-500 font-mono tracking-wide block uppercase">
                        MF: {row.mafiaWins}W • QD: {row.quickdrawWins}W
                      </span>
                    </div>

                  </div>

                  {/* Rating scores and share options */}
                  <div className="flex items-center gap-2 shrink-0 select-none">
                    <div className="text-right font-mono">
                      <span className="text-xs font-bold text-yellow-500 block">{row.gamingScore} pts</span>
                      <span className="text-[8px] text-zinc-500 font-mono uppercase flex items-center gap-0.5 justify-end">
                        <MapPin className="w-2.5 h-2.5" />
                        {row.country.slice(0, 3).toUpperCase()}
                      </span>
                    </div>

                    {/* Copy Shareable card card trigger button */}
                    <button
                      onClick={() => {
                        handleCopyCard(row);
                        setShowShareModal(row.userId);
                      }}
                      className="p-1.5 bg-[#1c1f26] hover:bg-zinc-800 text-zinc-450 hover:text-white border border-zinc-800 rounded-lg transition cursor-pointer"
                      title="Generate Social score card"
                    >
                      {copiedCardId === row.userId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Share2 className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Social card popups mockup overlay */}
        {showShareModal && (
          <div className="bg-[#09090b] p-4 border border-indigo-505 border-indigo-500/30 rounded-2xl space-y-3 relative overflow-hidden select-none shadow-2xl animate-fade-in">
            <div className="flex justify-between items-center pb-1.5 border-b border-[#1c1f26]">
              <span className="text-[8.5px] font-bold text-indigo-400 font-mono tracking-widest uppercase animate-pulse">Gamer Achievement Canvas</span>
              <button onClick={() => setShowShareModal(null)} className="text-[10px] text-zinc-550 hover:text-white uppercase font-mono cursor-pointer">hide</button>
            </div>

            {/* Simulated Score Card graphic JPG representer */}
            {(() => {
              const matchedRow = leaderboard.find(l => l.userId === showShareModal);
              if (!matchedRow) return null;
              return (
                <div className="bg-gradient-to-br from-[#0c0d11] via-indigo-950/10 to-zinc-950 border border-zinc-800 p-4 rounded-xl text-center space-y-3 relative overflow-hidden shadow-inner">
                  {/* Watermark grid decorative background */}
                  <div className="absolute inset-0 bg-radial-gradient from-indigo-500/5 to-transparent opacity-50" />
                  
                  <div className="relative space-y-2">
                    <span className="text-4xl inline-block border-2 border-indigo-500/30 p-2 rounded-2xl bg-zinc-900">{matchedRow.avatar}</span>
                    <div>
                      <h4 className="text-sm font-black text-white">@{matchedRow.username}</h4>
                      <span className="text-[9px] font-mono text-indigo-405 text-indigo-450 text-indigo-400 uppercase font-bold block mt-1">LinkUp Arena Rank #{matchedRow.rank}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 pt-1 text-[9px] font-mono text-zinc-400">
                      <div className="bg-[#1c1f26]/60 p-1.5 rounded border border-zinc-800">
                        <span>Score</span>
                        <p className="text-white font-black mt-0.5">{matchedRow.gamingScore} pts</p>
                      </div>
                      <div className="bg-[#1c1f26]/60 p-1.5 rounded border border-zinc-800">
                        <span>Reputation</span>
                        <p className="text-white font-black mt-0.5">{matchedRow.reputation}%</p>
                      </div>
                      <div className="bg-[#1c1f26]/60 p-1.5 rounded border border-zinc-800">
                        <span>Country</span>
                        <p className="text-white font-black mt-0.5 truncate">{matchedRow.country.split(' ')[0]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <p className="text-[9px] text-zinc-450 font-mono text-center">Score Card text copied to clipboard. Share with your clans!</p>
          </div>
        )}

      </div>

      <footer className="px-4 py-3 border-t border-zinc-850 bg-[#121217] text-[10px] text-zinc-500 text-center font-mono select-none">
        LINKUP CENTRAL REPUTATION MATRIX • DESCENTRALIZED NET
      </footer>

    </div>
  );
}
