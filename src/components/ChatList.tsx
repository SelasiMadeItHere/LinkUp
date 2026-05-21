/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  Search, MessageSquare, Plus, Pin, VolumeX, ShieldCheck, 
  MapPin, Trophy, Sparkles, UserCheck, Gamepad2, Users 
} from 'lucide-react';
import { Chat, User } from '../types';

interface ChatListProps {
  myId: string;
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
  onNavigateToDiscovery: () => void;
  onNavigateToCommunities: () => void;
  onNavigateToLeaderboard: () => void;
  onNavigateToProfile: () => void;
  createNewChatGroup: (title: string) => void;
  globalOnlineUsers: User[];
  onFastConnectWithUser: (user: User) => void;
}

export default function ChatList({
  myId,
  chats,
  onSelectChat,
  onNavigateToDiscovery,
  onNavigateToCommunities,
  onNavigateToLeaderboard,
  onNavigateToProfile,
  createNewChatGroup,
  globalOnlineUsers,
  onFastConnectWithUser
}: ChatListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [interestSuggestions] = useState(['Gaming', 'Art', 'Deception', 'Chess', 'Anime']);
  const [isSearching, setIsSearching] = useState(false);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  const [groupTitle, setGroupTitle] = useState('');

  // Handle immediate search triggers on query change
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await response.json();
        // filter out yourself
        const filtered = (data.results || []).filter((u: User) => u.id !== myId);
        setSearchResults(filtered);
      } catch (err) {
        console.error('Failed to query global search index', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, myId]);

  const handleGroupCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupTitle.trim()) return;
    createNewChatGroup(groupTitle.trim());
    setGroupTitle('');
    setShowGroupCreator(false);
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative">
      
      {/* Search Header Row */}
      <div className="pt-4 pb-2 px-4 space-y-3 bg-[#121217] border-b border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-white select-none">
              Link<span className="text-indigo-400">Up</span>
            </span>
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <button
               onClick={() => setShowGroupCreator(!showGroupCreator)}
               className="p-1.5 bg-[#1c1f26] hover:bg-zinc-800 text-zinc-350 hover:text-white rounded-lg border border-zinc-800 transition"
               title="Create Party Group"
               id="btn_open_group_creator"
            >
              <Users className="w-4 h-4 text-indigo-400" />
            </button>
            <button
              onClick={onNavigateToProfile}
              className="px-2.5 py-1 text-xs font-semibold tracking-tight text-indigo-400 bg-indigo-550/10 hover:bg-indigo-550/20 rounded-lg border border-indigo-500/20 transition flex items-center gap-1.5"
              id="btn_chatlist_profile"
            >
              <Sparkles className="w-3.5 h-3.5 animate-spin text-purple-400" />
              Settings
            </button>
          </div>
        </div>

        {/* Global search launcher input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 text-zinc-500 w-3.5 h-3.5" />
          <input
            type="text"
            placeholder="Search Global Profiles, Interests, Countries..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#1c1f26] focus:bg-[#07080a] border border-zinc-800 focus:border-indigo-500 text-zinc-200 placeholder-zinc-500 pl-9 pr-4 py-2 rounded-xl text-xs outline-none transition font-sans"
          />
        </div>
      </div>

      {/* Main chat scrolls viewport */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#0c0d11]">
        
        {/* Dynamic group creator dropdown */}
        {showGroupCreator && (
          <form onSubmit={handleGroupCreateSubmit} className="p-3.5 bg-[#09090b] border-b border-indigo-500/30 space-y-2 animate-fade-in text-xs">
            <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Create New Multi-Chat Group</div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Clan Team, Mafia room, etc."
                value={groupTitle}
                onChange={e => setGroupTitle(e.target.value)}
                className="flex-1 bg-[#1c1f26] border border-zinc-800 text-zinc-100 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500"
                required
              />
              <button type="submit" className="bg-indigo-600 text-white px-4.5 py-1.5 rounded-lg font-bold hover:bg-indigo-500 cursor-pointer">
                Create
              </button>
            </div>
            <p className="text-[9.5px] text-zinc-500">Includes system AI Bot players as default lobby members.</p>
          </form>
        )}

        {/* Search Results overlay container */}
        {searchQuery.trim().length > 0 ? (
          <div className="bg-[#09090b] min-h-full">
            <div className="p-3 text-[10px] uppercase font-bold text-zinc-500 font-mono flex items-center justify-between">
              <span>Global Index Suggestion Results ({searchResults.length})</span>
              <button onClick={() => setSearchQuery('')} className="text-indigo-400 hover:underline hover:text-indigo-300">Clear</button>
            </div>

            {isSearching ? (
              <div className="p-8 text-center text-xs text-zinc-500 font-mono animate-pulse">
                🔍 MATCHING ELASTICSEARCH IN-MEMORY SHARD LOGS...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500">
                <p className="font-semibold text-zinc-400">No global profiles match.</p>
                <p className="text-[10px] text-zinc-500 mt-1">Try searching keywords like "Japanese", "Chess", or @Sherlock_Mind.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#0c0d11] max-h-96 overflow-y-auto">
                {searchResults.map(user => (
                  <div
                    key={user.id}
                    onClick={() => {
                      setSearchQuery('');
                      onFastConnectWithUser(user);
                    }}
                    className="p-3.5 flex items-center justify-between hover:bg-[#121217] transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#1c1f26] rounded-xl flex items-center justify-center border border-zinc-800 relative text-xl">
                        {user.avatar}
                        <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-neutral-950 ${user.isOnline ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-neutral-600'}`} />
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs text-white">@{user.username}</span>
                          <span className="text-[10px] text-zinc-400">({user.displayName})</span>
                        </div>
                        <p className="text-[10px] text-zinc-400 max-w-[180px] truncate">{user.bio}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {user.interests.slice(0, 2).map((tag, idx) => (
                            <span key={idx} className="bg-[#121217] text-[8.5px] text-indigo-400 px-1.5 py-0.2 rounded font-mono uppercase">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-right space-y-1 shrink-0 font-mono">
                      <div className="text-[9.5px] text-yellow-500 font-bold flex items-center gap-0.5 justify-end">
                        <Trophy className="w-3 h-3 text-yellow-500" />
                        <span>{user.gamingScore} pts</span>
                      </div>
                      <div className="text-[9px] text-zinc-500 flex items-center gap-0.5 justify-end">
                        <MapPin className="w-2.5 h-2.5" />
                        <span>{user.country}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Normal List of Chats */
          <>
            {/* Quick launch slider box */}
            <div className="p-3 bg-[#0c0d11]">
              <div className="text-[9.5px] font-bold text-zinc-500 uppercase tracking-widest font-mono mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400 animate-spin" />
                <span>Suggested Online Game Players</span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrolled-none">
                {globalOnlineUsers.filter(u => u.id !== myId).map(user => (
                  <div
                    key={user.id}
                    onClick={() => onFastConnectWithUser(user)}
                    className="flex flex-col items-center shrink-0 w-16 bg-[#121217] border border-zinc-800 p-2 rounded-xl hover:border-indigo-505 hover:border-indigo-500/30 cursor-pointer transition"
                  >
                    <div className="w-9 h-9 bg-zinc-900 rounded-lg flex items-center justify-center text-lg relative border border-zinc-805">
                      {user.avatar}
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-neutral-900 shadow-[0_1px_4px_rgba(16,185,129,0.3)]" />
                    </div>
                    <span className="text-[10px] font-bold mt-1 text-zinc-350 truncate w-full text-center">@{user.username}</span>
                    <span className="text-[7.5px] text-zinc-500 capitalize">{user.country.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* List items */}
            {chats.length === 0 ? (
              <div className="py-16 text-center space-y-3.5 px-6">
                <div className="w-12 h-12 bg-[#0c0d11] border border-zinc-800 rounded-2xl flex items-center justify-center mx-auto text-zinc-500 animate-pulse">
                  <MessageSquare className="w-6 h-6 text-indigo-450" />
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-white">No active message threads</h3>
                  <p className="text-[10px] text-zinc-400 max-w-xs mx-auto mt-1 leading-normal font-sans">
                    Search above or use the quick suggestion launcher to create private encrypted messages with global users.
                  </p>
                </div>
                <button
                  onClick={onNavigateToDiscovery}
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-tight bg-indigo-600 text-white hover:bg-indigo-550 px-3.5 py-1.5 rounded-lg transition mt-2 cursor-pointer shadow-lg shadow-indigo-650/10"
                  id="btn_chatlist_discover"
                >
                  <Search className="w-3 h-3" />
                  Explore Global Network
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#0c0d11]">
                {chats.map(chat => {
                  const typingUsernames = (chat.typingUserIds || [])
                    .map(tid => globalOnlineUsers.find(u => u.id === tid)?.username)
                    .filter(Boolean);

                  return (
                    <div
                      key={chat.id}
                      onClick={() => onSelectChat(chat.id)}
                      className={`p-4 flex items-center justify-between hover:bg-[#121217] cursor-pointer transition border-l-2 ${
                        chat.unreadCount ? 'border-indigo-500 bg-indigo-500/5' : 'border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {/* Avatar representation with offline/online state */}
                        <div className="w-11 h-11 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center text-2xl relative shrink-0">
                          {chat.avatar}
                          {!chat.isGroup && (
                            <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-neutral-950 ${
                              globalOnlineUsers.find(u => u.id === chat.members.find(m => m !== myId))?.isOnline 
                                ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' 
                                : 'bg-[#1c1f26]'
                            }`} />
                          )}
                        </div>

                        {/* Middle textual area */}
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-xs text-white truncate max-w-[140px]">{chat.name}</h4>
                            {chat.isPinned && <Pin className="w-3 h-3 text-indigo-400 shrink-0 transform rotate-45" />}
                            {chat.isMuted && <VolumeX className="w-3 h-3 text-zinc-550 shrink-0" />}
                          </div>

                          {/* Dynamic messaging bubble or typing indicator */}
                          {typingUsernames.length > 0 ? (
                            <p className="text-[10px] text-indigo-400 font-medium font-mono animate-pulse">
                              ✍ {typingUsernames.join(', ')} is typing...
                            </p>
                          ) : (
                            <p className="text-[10.5px] text-zinc-400 truncate max-w-[170px]">
                              {chat.lastMessage?.type === 'game_invite' ? (
                                <span className="text-yellow-400 font-medium flex items-center gap-1">
                                  <Gamepad2 className="w-3 h-3" />
                                  🎮 Invite: {chat.lastMessage.gameInvite?.gameType.toUpperCase()}
                                </span>
                              ) : (
                                chat.lastMessage?.content || 'No messages securely transmitted yet.'
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right metadata checks column */}
                      <div className="text-right space-y-1.5 shrink-0 select-none">
                        <span className="text-[9px] text-zinc-500 block font-mono">
                          {chat.lastMessage ? new Date(chat.lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </span>
                        
                        <div className="flex items-center justify-end gap-1.5">
                          {chat.unreadCount > 0 && (
                            <span className="bg-indigo-600 text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded-full animate-pulse">
                              {chat.unreadCount}
                            </span>
                          )}
                          {!chat.isGroup && chat.lastMessage && chat.lastMessage.senderId === myId && (
                            <span className="text-indigo-400 font-mono text-[9px]">
                              {chat.lastMessage.status === 'read' ? '✓✓' : '✓'}
                            </span>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Modern Platform Tab Navigation Footer */}
      <footer className="h-14 shrink-0 bg-[#121217] border-t border-zinc-800 grid grid-cols-4 select-none">
        <button
          className="flex flex-col items-center justify-center text-indigo-400 text-[10px] font-semibold tracking-tight transition"
          id="tab_chats"
        >
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <span className="mt-1">Messages</span>
        </button>
        <button
          onClick={onNavigateToDiscovery}
          className="flex flex-col items-center justify-center text-zinc-400 hover:text-white text-[10px] font-semibold tracking-tight transition"
          id="tab_discover"
        >
          <Search className="w-4 h-4 text-zinc-400" />
          <span className="mt-1">Discovery</span>
        </button>
        <button
          onClick={onNavigateToCommunities}
          className="flex flex-col items-center justify-center text-zinc-400 hover:text-white text-[10px] font-semibold tracking-tight transition"
          id="tab_communities"
        >
          <Users className="w-4 h-4 text-zinc-400" />
          <span className="mt-1">Clans</span>
        </button>
        <button
          onClick={onNavigateToLeaderboard}
          className="flex flex-col items-center justify-center text-zinc-400 hover:text-white text-[10px] font-semibold tracking-tight transition"
          id="tab_leaderboards"
        >
          <Trophy className="w-4 h-4 text-zinc-400" />
          <span className="mt-1">Playground</span>
        </button>
      </footer>

    </div>
  );
}
