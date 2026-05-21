/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Phone, Video, Send, Smile, Paperclip, Mic, 
  Lock, AlertTriangle, Play, HelpCircle, Gamepad2, Sparkles, SmilePlus, Image
} from 'lucide-react';
import { Chat, Message, User } from '../types';

interface ChatScreenProps {
  myId: string;
  chat: Chat;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (text: string, type?: 'text' | 'audio' | 'sticker' | 'game_invite', metadata?: any) => void;
  onSetTyping: (isTyping: boolean) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onOpenCryptoInspector: () => void;
  onLaunchGame: (gameType: 'mafia' | 'quickdraw') => void;
  peerUser?: User;
}

const stickerPacks = [
  { id: 'st_gg', emoji: '🏆', text: 'GG WP' },
  { id: 'st_sus', emoji: '🕵️‍♂️', text: 'SUSPECTED' },
  { id: 'st_scare', emoji: '😱', text: 'OH NO' },
  { id: 'st_draw', emoji: '🎨', text: 'SKETCH TIME' },
  { id: 'st_fire', emoji: '🔥', text: 'ON FIRE' },
  { id: 'st_love', emoji: '💖', text: 'LINKED UP' }
];

export default function ChatScreen({
  myId,
  chat,
  messages,
  onBack,
  onSendMessage,
  onSetTyping,
  onToggleReaction,
  onOpenCryptoInspector,
  onLaunchGame,
  peerUser
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showCallScreen, setShowCallScreen] = useState<'voice' | 'video' | null>(null);
  const [callStatus, setCallStatus] = useState('Ringing...');
  const [showGameLauncher, setShowGameLauncher] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing state relay
  const handleChangeText = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    onSetTyping(e.target.value.length > 0);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
    onSetTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  // Simulated Voice Messages
  const handleVoiceRecordTrigger = () => {
    if (!isRecording) {
      setIsRecording(true);
      onSetTyping(true);
    } else {
      setIsRecording(false);
      onSendMessage('🎙️ Cryptographically Signed Voice Note (0:04s)', 'audio');
      onSetTyping(false);
    }
  };

  const handleStickerTap = (emoji: string, label: string) => {
    onSendMessage(`${emoji} Sticker: [${label}]`, 'sticker', { stickerUrl: emoji });
    setShowStickers(false);
  };

  // Call simulator trigger
  const startCall = (type: 'voice' | 'video') => {
    setShowCallScreen(type);
    setCallStatus('Establishing Secure Channel...');
    setTimeout(() => {
      setCallStatus('Performing DH Crypt Exchange...');
    }, 1500);
    setTimeout(() => {
      setCallStatus('Connected • Encrypted WebRTC Session (g=5, p=99991)');
    }, 3500);
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative" id="screen_chatscreen">
      
      {/* Top Header Navigation */}
      <header className="px-3 py-2.5 bg-[#121217] border-b border-zinc-800 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="p-1 hover:bg-[#1c1f26] rounded-lg text-zinc-400 hover:text-white"
            id="btn_chatscreen_back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="w-10 h-10 bg-zinc-900 rounded-lg flex items-center justify-center text-xl border border-zinc-800 shrink-0">
            {chat.avatar}
          </div>

          <div className="min-w-0 space-y-0.5">
            <h3 className="font-bold text-xs text-white truncate max-w-[120px]">{chat.name}</h3>
            {/* Encryption lock notice triggers inspector */}
            <div 
              onClick={onOpenCryptoInspector}
              className="flex items-center gap-1.5 text-[8.5px] font-mono text-indigo-400 font-bold hover:underline cursor-pointer select-none"
              title="Verify end-to-end encryption keys"
            >
              <Lock className="w-2.5 h-2.5 text-indigo-400 shrink-0" />
              <span>E2EE COMPLETED</span>
            </div>
          </div>
        </div>

        {/* Dynamic call and game menu buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setShowGameLauncher(!showGameLauncher)}
            className="p-2 text-yellow-405 hover:bg-[#1c1f26] rounded-lg transition text-yellow-500"
            title="Launch In-Chat Game Room"
            id="btn_chat_gamelist_trigger"
          >
            <Gamepad2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => startCall('voice')}
            className="p-2 text-zinc-400 hover:text-white hover:bg-[#1c1f26] rounded-lg transition"
            title="Secure Voice Call"
          >
            <Phone className="w-4 h-4 text-indigo-400" />
          </button>
          <button
            onClick={() => startCall('video')}
            className="p-2 text-zinc-400 hover:text-white hover:bg-[#1c1f26] rounded-lg transition"
            title="Secure Video Call"
          >
            <Video className="w-4 h-4 text-indigo-400" />
          </button>
        </div>
      </header>

      {/* Game room launcher dropdown */}
      {showGameLauncher && (
        <div className="p-3 bg-[#09090b] border-b border-zinc-800 flex items-center justify-around gap-2 animate-fade-in text-center select-none shrink-0 border-t border-zinc-900">
          <div className="w-full max-w-sm grid grid-cols-2 gap-3 p-1">
            <button
              onClick={() => {
                onLaunchGame('mafia');
                setShowGameLauncher(false);
              }}
              className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl border border-rose-500/30 flex flex-col items-center gap-1 transition text-[10.5px] cursor-pointer"
              id="btn_launch_mafia_invite"
            >
              <span className="text-xl">🕵️‍♂️</span>
              <span className="font-bold text-rose-400">Invite to Mafia</span>
              <p className="text-[8px] text-zinc-500">Deceit party game (5-20 players)</p>
            </button>
            <button
              onClick={() => {
                onLaunchGame('quickdraw');
                setShowGameLauncher(false);
              }}
              className="p-2.5 bg-indigo-550/10 hover:bg-indigo-550/20 rounded-xl border border-indigo-500/30 flex flex-col items-center gap-1 transition text-[10.5px] cursor-pointer"
              id="btn_launch_quickdraw_invite"
            >
              <span className="text-xl">🎨</span>
              <span className="font-bold text-indigo-400 font-sans">Invite to Quickdraw</span>
              <p className="text-[8px] text-zinc-500 font-sans">Sketching speed guess (No limit)</p>
            </button>
          </div>
        </div>
      )}

      {/* Messages dynamic timeline logs */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-[#07080a] relative max-h-[580px]">
        
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center text-zinc-500 select-none">
            <div className="p-3.5 bg-[#121217] border border-zinc-800 rounded-2xl mb-3">
              <Lock className="w-5 h-5 text-indigo-500 animate-pulse" />
            </div>
            <p className="font-semibold text-zinc-350 text-xs font-sans">E2EE Chat Initiated</p>
            <p className="text-[10px] text-zinc-550 max-w-xs leading-normal mt-1 font-sans">
              Messages and calls sent to this thread are locked with secure Diffie-Hellman keys. Tap call buttons above or select games to begins.
            </p>
          </div>
        )}

        {/* Message bubbles list */}
        {messages.map((msg, index) => {
          const isMyMsg = msg.senderId === myId;
          return (
            <div
              key={index}
              className={`flex flex-col ${isMyMsg ? 'items-end' : 'items-start'} max-w-[85%] ${
                isMyMsg ? 'ml-auto' : 'mr-auto'
              } space-y-1`}
            >
              {/* Sender Name */}
              {!isMyMsg && chat.isGroup && (
                <span className="text-[9.5px] text-zinc-500 font-mono ml-2">@{msg.senderName}</span>
              )}

              {/* Message Bubble Container */}
              <div 
                className={`group relative rounded-2xl px-3.5 py-2.5 shadow-md flex flex-col gap-1 ${
                  msg.type === 'game_invite'
                    ? 'bg-gradient-to-br from-[#0c0d11] to-zinc-900 border border-indigo-500/30 p-4 w-[240px]'
                    : isMyMsg
                    ? 'bg-indigo-650 bg-indigo-600 rounded-tr-sm text-white font-medium text-xs font-semibold'
                    : 'bg-[#1c1f26] rounded-tl-sm text-zinc-100 text-xs border border-zinc-800'
                }`}
              >
                
                {/* Regular texts or attachments */}
                {msg.type === 'audio' ? (
                  <div className="flex items-center gap-2.5">
                    <button className="p-2.5 bg-black/20 hover:bg-black/40 rounded-full text-white cursor-pointer select-none">
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </button>
                    <div className="space-y-1 flex-1">
                      {/* Waveform graphic */}
                      <div className="flex items-end gap-0.5 h-5">
                        <span className="w-1 h-3.5 bg-white/40 rounded-full animate-pulse" />
                        <span className="w-1 h-2 bg-white/40 rounded-full" />
                        <span className="w-1 h-4.5 bg-white/80 rounded-full animate-pulse" />
                        <span className="w-1 h-1.5 bg-white/40 rounded-full" />
                        <span className="w-1 h-3.5 bg-white/80 rounded-full" />
                        <span className="w-1 h-2 bg-white/40 rounded-full" />
                      </div>
                      <span className="text-[10px] text-zinc-400 block font-mono">0:04 Security Crypt Sign</span>
                    </div>
                  </div>
                ) : msg.type === 'sticker' ? (
                  <div className="flex flex-col items-center p-1.5 select-none">
                    <span className="text-5xl transform hover:scale-125 transition-transform">{msg.stickerUrl}</span>
                    <span className="text-[8.5px] font-bold mt-2 font-mono bg-[#09090b] text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-widest">{msg.content.split('[')[1].split(']')[0]}</span>
                  </div>
                ) : msg.type === 'game_invite' ? (
                  // Custom Game invite frame
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{msg.gameInvite?.gameType === 'mafia' ? '🕵️‍♂️' : '🎨'}</span>
                      <div>
                        <span className="text-[10px] font-bold text-indigo-400 font-mono tracking-widest uppercase block border-b border-zinc-800 pb-1">PARTY EVENT DEEPLINK</span>
                        <span className="text-xs font-bold text-white uppercase">{msg.gameInvite?.gameType} Challenge</span>
                      </div>
                    </div>
                    
                    <p className="text-[10px] text-zinc-400 leading-normal font-sans">
                      @{msg.senderName} has created a secure multiplayer lobby. LinkUp matching nodes online now.
                    </p>

                    <button
                      onClick={() => onLaunchGame(msg.gameInvite!.gameType)}
                      className="w-full py-2 bg-indigo-650 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition shadow-lg shrink-0 cursor-pointer animate-pulse"
                    >
                      Enter Game Chamber
                    </button>

                  </div>
                ) : (
                  // Plain texts message
                  <p className="leading-relaxed text-[11.5px] break-words">{msg.content}</p>
                )}

                {/* Reactions list */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5 select-none">
                    {msg.reactions.map((react, rIdx) => (
                      <button
                        key={rIdx}
                        onClick={() => onToggleReaction(msg.id, react.emoji)}
                        className={`text-[10px] px-1.5 py-0.5 rounded-full border flex items-center gap-1 ${
                          react.users.includes(myId)
                            ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300 font-bold'
                            : 'bg-[#121217] border-zinc-800 text-zinc-400'
                        }`}
                      >
                        <span>{react.emoji}</span>
                        <span>{react.users.length}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Micro timing row */}
                <div className="flex justify-between items-center text-[8.5px] mt-1 text-zinc-500 font-mono">
                  <span className="font-bold flex items-center gap-0.5 hover:underline cursor-pointer select-none" onClick={onOpenCryptoInspector}>
                    🔒 SECURE
                  </span>
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Hover emoji react launcher menu */}
                <div className="hidden group-hover:flex absolute -top-8 right-2 bg-[#121217]/95 border border-zinc-800 rounded-full px-2 py-1 items-center gap-1.5 shadow-2.5 z-40 select-none animate-fade-in">
                  {['👍', '🔥', '🕵️‍♂️', '🎯', '😂', '💖'].map(emo => (
                    <button
                      key={emo}
                      onClick={() => onToggleReaction(msg.id, emo)}
                      className="hover:scale-130 transition-transform text-[11px] p-0.5"
                    >
                      {emo}
                    </button>
                  ))}
                </div>

              </div>

            </div>
          );
        })}
        
        <div ref={scrollRef} />
      </div>

      {/* Typing logs */}
      {chat.typingUserIds && chat.typingUserIds.length > 0 && (
        <div className="px-5 py-1 text-[9.5px] text-indigo-400 font-medium font-mono bg-[#0c0d11]/40 flex items-center gap-1 animate-pulse italic shrink-0">
          <span>✍️ peer is typing secure package...</span>
        </div>
      )}

      {/* Sticker panel overlay */}
      {showStickers && (
        <div className="p-3 bg-[#09090b] border-t border-zinc-800 animate-fade-in divide-y divide-[#0c0d11] shrink-0">
          <div className="flex justify-between items-center text-[10px] uppercase font-bold text-zinc-400 font-mono pb-2">
            <span>LinkUp Game Sticker Guild</span>
            <button onClick={() => setShowStickers(false)} className="text-indigo-400 hover:text-indigo-300">Close</button>
          </div>
          <div className="grid grid-cols-6 gap-2 pt-2.5">
            {stickerPacks.map(st => (
              <button
                key={st.id}
                onClick={() => handleStickerTap(st.emoji, st.text)}
                className="flex flex-col items-center bg-[#1c1f26]/60 p-2.5 rounded-xl border border-zinc-800 hover:border-indigo-500/40 transition select-none cursor-pointer"
              >
                <span className="text-3xl">{st.emoji}</span>
                <span className="text-[7.5px] font-black text-zinc-500 mt-1 uppercase truncate font-mono">{st.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Input Message send Bar */}
      <div className="px-3.5 py-3.5 bg-[#121217] border-t border-zinc-800 flex items-center gap-2.5 shrink-0 select-none">
        
        <button
          onClick={() => setShowStickers(!showStickers)}
          className="p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white rounded-lg transition"
          title="Stickers & Emotes"
          id="btn_sticker_pack_drawer"
        >
          <SmilePlus className="w-5 h-5 text-indigo-400" />
        </button>

        <div className="flex-1 bg-[#1c1f26] border border-zinc-800 focus-within:border-indigo-500/50 rounded-2xl flex items-center px-3 py-1 text-xs">
          <input
            type="text"
            placeholder={isRecording ? "🔴 RECORDING VOICE E2EE SIGNATURE..." : "Type secure chat packet..."}
            value={inputText}
            onChange={handleChangeText}
            onKeyPress={handleKeyPress}
            disabled={isRecording}
            className="flex-1 bg-transparent py-2.5 text-zinc-100 placeholder-zinc-500 outline-none max-w-[210px] font-sans"
          />
        </div>

        {/* Dynamic button changes representation when writing text */}
        {inputText.trim() ? (
          <button
            onClick={handleSend}
            className="p-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 cursor-pointer shadow-lg active:scale-90 transition shrink-0"
            id="btn_send_message"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        ) : (
          <button
            onClick={handleVoiceRecordTrigger}
            className={`p-2.5 rounded-full cursor-pointer transition shrink-0 ${
              isRecording 
                ? 'bg-rose-500 text-white animate-pulse' 
                : 'bg-zinc-900 hover:bg-zinc-800 text-indigo-400'
            }`}
            title="Simulate Voice Message"
            id="btn_voice_message_record"
          >
            <Mic className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* CALL SCREEN OVERLAY */}
      {showCallScreen && (
        <div className="absolute inset-0 bg-[#0c0d11]/95 backdrop-blur-xl z-50 flex flex-col items-center justify-between p-10 select-none animate-fade-in">
          
          <div className="text-center space-y-2 mt-10">
            <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-400 text-[10px] font-mono rounded uppercase tracking-widest border border-indigo-500/30">
              {showCallScreen === 'voice' ? 'Secure Voice Connection' : 'Secure Video Transmission'}
            </span>
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-505 flex items-center justify-center text-4xl shadow-2xl relative border-2 border-indigo-500/30 mx-auto mt-4">
              {chat.avatar}
              <span className="absolute inset-0 rounded-2xl border-2 border-indigo-500/50 animate-ping" />
            </div>
            <h2 className="text-sm font-black text-white mt-4">{chat.name}</h2>
            <p className="text-[10px] text-zinc-400 font-mono tracking-wide">{callStatus}</p>
          </div>

          {/* WebRTC audio waveform feedback */}
          <div className="flex items-center gap-1.5 h-16 justify-center">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(idx => (
              <span
                key={idx}
                className="w-1.5 rounded-full bg-indigo-400"
                style={{
                  height: `${Math.sin(idx + Date.now()) * 40 + 50}%`,
                  animation: `bounce 1.${idx}s infinite alternate`
                }}
              />
            ))}
          </div>

          <div className="space-y-4 w-full max-w-xs mb-10">
            {showCallScreen === 'video' && (
              <div className="bg-[#1c1f26] border border-zinc-850 p-3 rounded-xl flex items-center justify-center gap-2 text-zinc-400">
                <Sparkles className="w-4 h-4 text-indigo-450 text-indigo-400 animate-spin" />
                <span className="text-[10.5px]">Front Sensor Camera Enabled (Holo Filter Option)</span>
              </div>
            )}
            
            <button
              onClick={() => setShowCallScreen(null)}
              className="w-full py-3 bg-[#e11d48] hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95 cursor-pointer"
              id="btn_decline_call"
            >
              Hang Up / Disconnect Channel
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
