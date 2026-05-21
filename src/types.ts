/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string; // URL or emoji-avatar representer
  bio: string;
  country: string;
  interests: string[];
  gamingScore: number;
  reputation: number;
  isOnline: boolean;
  lastSeen: string;
  verifiedType?: 'developer' | 'pro_gamer' | 'vip' | null;
  privacyShowOnline: boolean;
  privacyShowLastSeen: boolean;
  gameStatus?: string; // e.g. "Playing Mafia" or "Drawing"
}

export type MessageType = 'text' | 'audio' | 'image' | 'sticker' | 'system' | 'game_invite';

export interface Reaction {
  emoji: string;
  users: string[]; // User IDs who reacted
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string; // Decrypted text for chat (safely shown in client after decryption)
  encryptedContent: string; // E2EE cipher representation
  iv?: string; // AES IV for debugging/visualization
  timestamp: string;
  status: 'sending' | 'sent' | 'delivered' | 'read';
  type: MessageType;
  replyToId?: string;
  stickerUrl?: string;
  gameInvite?: {
    gameType: 'mafia' | 'quickdraw';
    roomId: string;
    status: 'open' | 'active' | 'expired';
  };
  reactions?: Reaction[];
}

export interface Chat {
  id: string;
  isGroup: boolean;
  name: string;
  avatar: string;
  members: string[]; // User IDs
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  isArchived: boolean;
  typingUserIds?: string[];
}

export interface ChatThread {
  id: string;
  name: string;
  description: string;
  membersCount: number;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  avatar: string;
  tags: string[];
  memberCount: number;
  posts: CommunityPost[];
  polls: CommunityPoll[];
  voiceActive: boolean;
  voiceMembers: string[];
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  likes: string[]; // User IDs
  replies: {
    id: string;
    authorName: string;
    content: string;
    timestamp: string;
  }[];
}

export interface CommunityPoll {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    votes: string[]; // User IDs
  }[];
  endTime: string;
}

// GAMES STATE MULTIPLAYER
export type MafiaRole = 'mafia' | 'doctor' | 'detective' | 'civilian';

export interface MafiaPlayer {
  id: string;
  username: string;
  avatar: string;
  role?: MafiaRole; // Nullable if private or for alive checking
  isAlive: boolean;
  isReady: boolean;
}

export type MafiaPhase =
  | 'lobby'
  | 'role_reveal'
  | 'night_mafia'
  | 'night_doctor'
  | 'night_detective'
  | 'day_discussion'
  | 'day_voting'
  | 'elimination_reveal'
  | 'game_over';

export interface MafiaGameState {
  roomId: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'ended';
  players: MafiaPlayer[];
  phase: MafiaPhase;
  phaseTimer: number; // in seconds
  logs: string[];
  dayNumber: number;
  targetOfMafia?: string; // Player ID choice of mafia
  saveOfDoctor?: string; // Player ID choice of doctor
  investigateOfDetective?: string; // Player ID choice of detective
  investigationResult?: string; // Detective text info
  votes: Record<string, string>; // Voter ID -> Selection ID
  eliminatedInPhase?: {
    id: string;
    username: string;
    role: MafiaRole;
    reason: 'killed' | 'voted_out';
  } | null;
  winner?: 'mafia' | 'civilians' | null;
}

export interface DrawingStroke {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  color: string;
  brushSize: number;
  isNewStroke: boolean;
}

export interface QuickdrawPlayer {
  id: string;
  username: string;
  avatar: string;
  score: number;
  isReady: boolean;
  hasGuessedCorrectly: boolean;
}

export interface QuickdrawGuess {
  username: string;
  text: string;
  isCorrect: boolean;
  scoreGained: number;
  timestamp: string;
}

export interface QuickdrawGameState {
  roomId: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'ended';
  players: QuickdrawPlayer[];
  currentRound: number;
  totalRounds: number;
  drawerId?: string;
  currentWord?: string;
  phaseTimer: number; // seconds remaining
  strokes: DrawingStroke[];
  guesses: QuickdrawGuess[];
  correctAnswersCount: number;
  roundWinner?: string; // username
}

export interface LeaderboardRow {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  gamingScore: number;
  reputation: number;
  mafiaWins: number;
  quickdrawWins: number;
  country: string;
  rank: number;
}
