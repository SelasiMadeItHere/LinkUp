/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState } from 'react';
import { 
  Users, Pin, Star, ThumbsUp, MessageSquare, ArrowLeft,
  Volume2, Mic, Calendar, Hash, HelpCircle, Plus, ChevronRight, ShieldAlert
} from 'lucide-react';
import { Community, User } from '../types';

interface CommunityScreenProps {
  myId: string;
  myUsername: string;
  myAvatar: string;
  communities: Community[];
  onBack: () => void;
  onPostToCommunity: (communityId: string, content: string) => void;
  onVotePoll: (communityId: string, pollId: string, optionId: string) => void;
}

export default function CommunityScreen({
  myId,
  myUsername,
  myAvatar,
  communities,
  onBack,
  onPostToCommunity,
  onVotePoll
}: CommunityScreenProps) {
  const [selectedCommId, setSelectedCommId] = useState<string | null>(null);
  const [postInput, setPostInput] = useState('');
  const [activeVoiceRoom, setActiveVoiceRoom] = useState<string | null>(null);

  const activeComm = communities.find(c => c.id === selectedCommId);

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative" id="screen_communities">
      
      {/* Top Header Row Panel */}
      <header className="px-4 py-3 bg-[#121217] border-b border-zinc-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          {selectedCommId ? (
            <button onClick={() => setSelectedCommId(null)} className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white">
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={onBack} className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white" id="btn_comm_back">
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div>
            <h2 className="text-sm font-bold tracking-tight text-white uppercase font-sans">
              {activeComm ? activeComm.name : 'LinkUp Gaming Clans'}
            </h2>
            <p className="text-[9.5px] text-zinc-500 font-mono uppercase tracking-wider">
              {activeComm ? `Members: ${activeComm.memberCount}` : 'Public Communities forum'}
            </p>
          </div>
        </div>

        {/* Dynamic voice banner button */}
        {activeComm?.voiceActive && (
          <button
            onClick={() => setActiveVoiceRoom(activeVoiceRoom ? null : activeComm.id)}
            className={`px-2.5 py-1 text-[9px] font-bold font-mono tracking-wider rounded-lg border transition flex items-center gap-1 shrink-0 ${
              activeVoiceRoom === activeComm.id
                ? 'bg-emerald-500 text-black border-emerald-400 animate-pulse'
                : 'bg-[#1c1f26] text-indigo-400 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{activeVoiceRoom === activeComm.id ? 'VOICE LIVE' : 'VOICE LOUNGE'}</span>
          </button>
        )}
      </header>

      {/* Main Forum View Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4 max-h-[580px]">
        
        {/* LOBBY / ALL COMMUNITIES CATEGORIES VIEW */}
        {!selectedCommId ? (
          <div className="space-y-4">
            
            {/* Event scheduled header banner */}
            <div className="bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-3.5 rounded-2xl flex items-start gap-3 select-none relative overflow-hidden text-xs">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20 shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest font-mono">SCHEDULED STREAM MATCH</span>
                <span className="text-xs font-bold text-white block mt-0.5">Global Quickdraw Skirmish v2</span>
                <p className="text-[10px] text-zinc-400 leading-normal">
                  Starting 2026-05-21 • Organized by Pro Gamer sherlock_mind. Turn on notifications to catch invites!
                </p>
              </div>
            </div>

            {/* List group items */}
            <div className="space-y-2.5 select-none">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">Explore Registered Clans ({communities.length})</span>
              
              <div className="space-y-2">
                {communities.map(comm => (
                  <div
                    key={comm.id}
                    onClick={() => setSelectedCommId(comm.id)}
                    className="p-3.5 bg-[#121217] border border-zinc-800 hover:border-indigo-500/25 rounded-2xl flex items-center justify-between cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-3xl shrink-0">
                        {comm.avatar}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-bold text-xs text-white truncate max-w-[170px]">{comm.name}</h4>
                        <p className="text-[10px] text-zinc-400 truncate max-w-[170px]">{comm.description}</p>
                        <div className="flex gap-1">
                          {comm.tags.map((tg, tIdx) => (
                            <span key={tIdx} className="bg-zinc-900 text-[8px] text-indigo-400 font-mono uppercase px-1.5 py-0.2 rounded">
                              #{tg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-zinc-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : (
          /* SPECIFIC CLAN forum VIEW */
          <div className="space-y-4">
            
            {/* Active voice overlay widget representation */}
            {activeVoiceRoom === activeComm?.id && (
              <div className="bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-2xl animate-fade-in flex items-center justify-between text-xs select-none relative overflow-hidden">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Mic className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[9px] font-bold text-emerald-400 font-mono uppercase block tracking-wider">Active Stream Audio Space Connected</span>
                    <p className="text-[10px] text-zinc-300 truncate max-w-[180px]">
                      Speaking: @sherlock_mind, @neo_matrix, you
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveVoiceRoom(null)}
                  className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[9px] rounded font-bold cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            )}

            {/* Public Poll Card */}
            {activeComm?.polls && activeComm.polls.length > 0 && (
              <div className="bg-[#121217] p-4 border border-zinc-800 rounded-2xl space-y-3">
                <div className="flex items-center gap-1 text-[9.5px] uppercase font-bold text-indigo-400 tracking-wider font-mono">
                  <Hash className="w-3.5 h-3.5" />
                  <span>Public Arena Voting Poll</span>
                </div>

                {activeComm.polls.map(poll => {
                  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0) || 1;

                  return (
                    <div key={poll.id} className="space-y-2 text-xs text-zinc-200">
                      <h4 className="font-bold text-zinc-200">{poll.question}</h4>
                      
                      <div className="space-y-1.5">
                        {poll.options.map(opt => {
                          const percent = Math.round((opt.votes.length / totalVotes) * 100);
                          const hasVoted = opt.votes.includes(myId);

                          return (
                            <div
                              key={opt.id}
                              onClick={() => onVotePoll(activeComm.id, poll.id, opt.id)}
                              className={`p-2.5 rounded-xl border relative overflow-hidden cursor-pointer transition ${
                                hasVoted
                                  ? 'border-indigo-500 bg-indigo-500/5 font-semibold text-white'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                              }`}
                            >
                              {/* Visual loading bar */}
                              <div
                                className="absolute left-0 top-0 bottom-0 bg-indigo-500/10 transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              />

                              <div className="flex justify-between items-center relative z-10 text-[10.5px]">
                                <div className="flex items-center gap-1.5 pr-2 truncate">
                                  {hasVoted && <span>✓</span>}
                                  <span className="truncate">{opt.text}</span>
                                </div>
                                <span className="font-mono text-[10px] font-bold shrink-0">{percent}% ({opt.votes.length})</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Posting Field */}
            <div className="bg-[#121217] p-3.5 rounded-2xl border border-zinc-800 space-y-2 select-none">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono font-bold">Broadcast To Clan Feed</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Share strategies, tips, or setups..."
                  value={postInput}
                  onChange={e => setPostInput(e.target.value)}
                  className="flex-1 bg-[#1c1f26] border border-zinc-800 text-zinc-105 placeholder-zinc-500 px-3 py-2 text-xs rounded-xl outline-none focus:border-indigo-500 transition font-sans"
                  required
                />
                <button
                  onClick={() => {
                    if (!postInput.trim()) return;
                    onPostToCommunity(activeComm.id, postInput.trim());
                    setPostInput('');
                  }}
                  className="px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 rounded-xl transition cursor-pointer shrink-0 shadow-md shadow-indigo-600/10"
                >
                  Post
                </button>
              </div>
            </div>

            {/* Forum discussion loops */}
            <div className="space-y-2.5">
              <span className="block text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">Active Feed Threads ({activeComm?.posts.length})</span>
              
              <div className="space-y-2.5 select-all">
                {activeComm?.posts.map(post => {
                  const hasLiked = post.likes.includes(myId);

                  return (
                    <div key={post.id} className="p-4 bg-[#121217] border border-zinc-800 rounded-2xl space-y-2 font-sans">
                      <div className="flex items-center gap-2.5 text-xs text-zinc-350">
                        <span className="text-lg bg-zinc-900 w-7 h-7 rounded-lg flex items-center justify-center border border-zinc-800 shrink-0">
                          {post.authorAvatar}
                        </span>
                        <div>
                          <span className="font-bold text-white block">@{post.authorName}</span>
                          <span className="text-[8px] text-zinc-500 font-mono">{new Date(post.timestamp).toDateString()}</span>
                        </div>
                      </div>

                      <p className="text-zinc-300 text-[11px] leading-relaxed">{post.content}</p>

                      <div className="flex items-center gap-4.5 text-[10px] text-zinc-500 pt-1 font-mono select-none">
                        <button
                          className={`flex items-center gap-1 hover:text-white transition ${hasLiked ? 'text-indigo-400 font-semibold' : ''}`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5 font-bold" />
                          <span>{post.likes.length} Likes</span>
                        </button>
                        <span className="flex items-center gap-1 text-zinc-500">
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{post.replies.length} Replies</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>

      <footer className="px-4 py-3 border-t border-zinc-850 bg-[#121217] text-[10px] text-zinc-500 text-center font-mono select-none">
        LINKUP PUBLIC CLAN SHARDS • DECENTRALIZED DATA NODE
      </footer>

    </div>
  );
}
