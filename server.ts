/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { 
  User, Message, Chat, Community, LeaderboardRow, 
  MafiaGameState, MafiaPlayer, MafiaRole, MafiaPhase,
  QuickdrawGameState, QuickdrawPlayer, QuickdrawGuess, DrawingStroke 
} from './src/types';

// State models
let users: User[] = [
  {
    id: 'user_bot_sherlock',
    username: 'Sherlock_Mind',
    displayName: 'Sherlock Prime',
    avatar: '🕵️‍♂️',
    bio: 'Logic is my armor. Always analyzing profiles. Let us play Mafia!',
    country: 'United Kingdom',
    interests: ['Deception', 'Chess', 'Coding', 'Logic'],
    gamingScore: 1450,
    reputation: 98,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    verifiedType: 'pro_gamer',
    privacyShowOnline: true,
    privacyShowLastSeen: true,
    gameStatus: 'Waiting to play'
  },
  {
    id: 'user_bot_elena',
    username: 'Elena_Draws',
    displayName: 'Elena Creative',
    avatar: '🎨',
    bio: 'Professional sketch artist and coffee expert. Word guessing speedrun pro!',
    country: 'Japan',
    interests: ['Art', 'Design', 'Anime', 'Stickers'],
    gamingScore: 1680,
    reputation: 95,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    verifiedType: 'vip',
    privacyShowOnline: true,
    privacyShowLastSeen: true,
    gameStatus: 'Ready to Sketch'
  },
  {
    id: 'user_bot_neo',
    username: 'Neo_Matrix',
    displayName: 'Neo Gamer',
    avatar: '🕶️',
    bio: 'Entering the server. Gaming is life. Can you read my reaction triggers?',
    country: 'USA',
    interests: ['Gaming', 'AI', 'Sci-Fi', 'DevOps'],
    gamingScore: 1520,
    reputation: 91,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    verifiedType: 'pro_gamer',
    privacyShowOnline: true,
    privacyShowLastSeen: true,
    gameStatus: 'Co-oping'
  },
  {
    id: 'user_bot_sasha',
    username: 'Sasha_Fit',
    displayName: 'Sasha Workout',
    avatar: '⚡',
    bio: 'Fitness trainer & healthy recipes blogger. Let\'s link up and form clans!',
    country: 'Germany',
    interests: ['Fitness', 'Cooking', 'Travel', 'Communities'],
    gamingScore: 920,
    reputation: 89,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    verifiedType: null,
    privacyShowOnline: true,
    privacyShowLastSeen: true,
  },
  {
    id: 'user_bot_kqueen',
    username: 'K-Pop_Queen',
    displayName: 'Kim MinJi',
    avatar: '🎵',
    bio: 'Dancing, singing, and drawing! Connect with me!',
    country: 'South Korea',
    interests: ['Melody', 'K-Pop', 'Cinema', 'Drawing'],
    gamingScore: 1210,
    reputation: 94,
    isOnline: true,
    lastSeen: new Date().toISOString(),
    verifiedType: 'vip',
    privacyShowOnline: true,
    privacyShowLastSeen: true,
  }
];

let chats: Chat[] = [];
let messages: Message[] = [];
let communities: Community[] = [
  {
    id: 'comm_mafia',
    name: 'Mafia Syndicate',
    description: 'The global forum for fans of deception and murder-mystery style games. Join voice rooms!',
    avatar: '🕵️‍♂️',
    tags: ['Mafia', 'Strategy', 'Roleplay'],
    memberCount: 840,
    posts: [
      {
        id: 'post_1',
        authorId: 'user_bot_sherlock',
        authorName: 'Sherlock_Mind',
        authorAvatar: '🕵️‍♂️',
        content: 'Tip for Doctor role: Never heal yourself on night 1. The Mafia is far more likely to target the most talkative player, or they will kill at random. Best of luck!',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        likes: ['user_bot_neo', 'user_bot_sasha'],
        replies: [
          {
            id: 'rep_1',
            authorName: 'Neo_Matrix',
            content: 'Agreed, Sherlock. I got saved on turn 2 because I announced I suspected Sasha!',
            timestamp: new Date(Date.now() - 3600000).toISOString()
          }
        ]
      }
    ],
    polls: [
      {
        id: 'poll_1',
        question: 'Who is the most powerful special role in Mafia?',
        options: [
          { id: 'opt_doc', text: 'Doctor (+Self Save Option)', votes: ['user_bot_elena', 'user_bot_neo'] },
          { id: 'opt_det', text: 'Detective (Identity Scan)', votes: ['user_bot_sherlock'] },
          { id: 'opt_maf', text: 'Mafia (Silence & Deception)', votes: ['user_bot_sasha'] }
        ],
        endTime: new Date(Date.now() + 86400000).toISOString()
      }
    ],
    voiceActive: true,
    voiceMembers: ['user_bot_sherlock', 'user_bot_neo']
  },
  {
    id: 'comm_quickdraw',
    name: 'Quickdraw Sketch Guild',
    description: 'Sketchers showcase their master drawing techniques! Sharing custom tags and vectors.',
    avatar: '🎨',
    tags: ['Drawing', 'Art', 'Guesses'],
    memberCount: 650,
    posts: [
      {
        id: 'post_2',
        authorId: 'user_bot_elena',
        authorName: 'Elena_Draws',
        authorAvatar: '🎨',
        content: 'Look at my simple cat vector! Drawing circles with brush size 8 and then using brush size 3 for whiskers is key to immediate recognition.',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        likes: ['user_bot_kqueen'],
        replies: []
      }
    ],
    polls: [],
    voiceActive: false,
    voiceMembers: []
  }
];

let serverConnections: { userId: string; res: any }[] = [];

// Game States in Memory
let mafiaGames: Record<string, MafiaGameState> = {};
let quickdrawGames: Record<string, QuickdrawGameState> = {};

// Word bank for Quickdraw
const words = ['cat', 'dog', 'tree', 'house', 'flower', 'car', 'computer', 'apple', 'sun', 'moon', 'fish', 'bird', 'guitar', 'sword', 'castle', 'airplane'];

// Initialize Gemini Client Lazily if key is available
let isGeminiConfigured = false;
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    isGeminiConfigured = true;
    console.log('[LinkUp Server] Gemini API successfully loaded server-side.');
  } catch (err) {
    console.error('[LinkUp Server] Failed to initiate Gemini SDK:', err);
  }
}

/**
 * Send real-time SSE updates to specific active clients
 */
function broadcastToUsers(userIds: string[], eventName: string, payload: any) {
  serverConnections.forEach(conn => {
    if (userIds.includes(conn.userId)) {
      try {
        conn.res.write(`event: ${eventName}\n`);
        conn.res.write(`data: ${JSON.stringify(payload)}\n\n`);
      } catch (err) {
        // Handle broken stream
      }
    }
  });
}

function broadcastToAll(eventName: string, payload: any) {
  serverConnections.forEach(conn => {
    try {
      conn.res.write(`event: ${eventName}\n`);
      conn.res.write(`data: ${JSON.stringify(payload)}\n\n`);
    } catch (err) {
      // Handle broken stream
    }
  });
}

/**
 * Dynamic rule-based mock responses from AI Bots
 */
function getMockBotAccusation(speaker: string, suspect: string, role: string, history: string[]): string {
  const responses = [
    `Honestly, I observed how quiet ${suspect} has been during voting. Very suspicious behavior!`,
    `I think ${suspect} is definitely Mafia. Last night felt too targeted, and they have been redirecting discussions.`,
    `As a citizen, I trust Sherlock, but ${suspect} is making weird defensive comments. Let's cast votes!`,
    `Wait, detective scan logs are not shared yet, but ${suspect} has been acting very shifty.`,
    `If I am the mafia, why would and who would I even target? This is preposterous! I vote for ${suspect}.`
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * Ask Gemini API to generate logical Mafia discussion texts based on current board state
 */
async function generateGeminiMafiaDiscussion(game: MafiaGameState, speaker: User, promptContent: string): Promise<string> {
  if (!isGeminiConfigured || !aiClient) {
    // Return rule-based simulation fallback
    const deads = game.players.filter(p => !p.isAlive).map(p => p.username).join(', ') || 'no one yet';
    const alives = game.players.filter(p => p.isAlive).map(p => p.username);
    const suspect = alives[Math.floor(Math.random() * alives.length)];
    return getMockBotAccusation(speaker.username, suspect, speaker.gameStatus || 'Civilian', game.logs);
  }
  
  try {
    const formattedPlayers = game.players.map(p => `${p.username} (${p.isAlive ? 'ALIVE' : 'ELIMINATED'})`).join(', ');
    const systemPrompt = `You are playing a dynamic multiplayer game of MAFIA inside a social media app called LinkUp.
You are roleplaying as the character matching username: "${speaker.username}".
Your personality is: ${speaker.bio}.
Current board state:
- Day Number: ${game.dayNumber}
- Active Phase: ${game.phase}
- Players list: [${formattedPlayers}]
- The logs so far: ${game.logs.slice(-6).join('\n')}
- Private info: If you are Mafia, collaborate or divert attention. If civilian, look for logic clues. If doctor, keep suspects safe.
Respond with a single concise, engaging chat transmission (MAX 1 sentence) as if you are sending this in a WhatsApp chat bubble. Accuse someone, defend yourself, or comment on previous eliminations. Do not place markdown quotes or prefixes like "Elena_Draws:"; output only the text of the message itself.`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptContent || 'Express your thoughts on the active Mafia voting cycle.',
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.95,
      }
    });

    return response.text?.trim() || 'Let\'s analyze the players step-by-step and place reasonable votes!';
  } catch (err) {
    console.warn('[Gemini Mafia Prompt Error]', err);
    return 'We must examine who was targeted last night and cast coordinated votes.';
  }
}

/**
 * Task loop: Runs Mafia state countdowns on the backend
 */
function handleMafiaStateTick(roomId: string) {
  const game = mafiaGames[roomId];
  if (!game || game.status !== 'playing') return;

  if (game.phaseTimer > 0) {
    game.phaseTimer--;
    broadcastToUsers(game.players.map(p => p.id), 'mafia_update', game);
    setTimeout(() => handleMafiaStateTick(roomId), 1000);
    return;
  }

  // Phase ends! Trigger transition
  const alivePlayers = game.players.filter(p => p.isAlive);
  const aliveMafias = alivePlayers.filter(p => p.role === 'mafia');
  const aliveCivilians = alivePlayers.filter(p => p.role !== 'mafia');

  if (game.phase === 'role_reveal') {
    game.phase = 'night_mafia';
    game.phaseTimer = 15;
    game.logs.push(`☀️ Night ${game.dayNumber} falls. Silence sweeps the forum...`);
  } 
  else if (game.phase === 'night_mafia') {
    // If mafia made no choice, select a random civilian
    if (!game.targetOfMafia) {
      const targets = aliveCivilians;
      if (targets.length > 0) {
        game.targetOfMafia = targets[Math.floor(Math.random() * targets.length)].id;
      }
    }
    game.phase = 'night_doctor';
    game.phaseTimer = 12;
    game.logs.push('🩺 Doctor wakes up to provide secret immunities.');
  } 
  else if (game.phase === 'night_doctor') {
    // Doctor save phase completed, move to Detective
    game.phase = 'night_detective';
    game.phaseTimer = 12;
    game.logs.push('🔍 Detective rises to execute strategic identity scans.');
  } 
  else if (game.phase === 'night_detective') {
    // Day Discussion begins!
    game.phase = 'day_discussion';
    game.phaseTimer = 35;
    
    // Resolve Night Actions
    let killedId = game.targetOfMafia;
    let savedId = game.saveOfDoctor;
    let wasKilled = false;

    if (killedId && killedId !== savedId) {
      const victim = game.players.find(p => p.id === killedId);
      if (victim) {
        victim.isAlive = false;
        wasKilled = true;
        game.eliminatedInPhase = {
          id: victim.id,
          username: victim.username,
          role: victim.role || 'civilian',
          reason: 'killed'
        };
        game.logs.push(`⚠️ TRAGEDY! ${victim.username} was assassinated last night.`);
      }
    } else if (killedId && killedId === savedId) {
      game.logs.push(`🛡️ HEROIC SAVE! The Doctor successfully guarded the assassination target.`);
      game.eliminatedInPhase = null;
    } else {
      game.logs.push('🕊️ A quiet night. Nobody was harmed.');
      game.eliminatedInPhase = null;
    }

    // Check game over
    const activeMafias = game.players.filter(p => p.isAlive && p.role === 'mafia');
    const activeCivs = game.players.filter(p => p.isAlive && p.role !== 'mafia');

    if (activeMafias.length === 0) {
      game.phase = 'game_over';
      game.winner = 'civilians';
      game.status = 'ended';
      game.logs.push('🎉 GAME OVER! The Civilians successfully unmasked all Mafia syndicates!');
    } else if (activeMafias.length >= activeCivs.length) {
      game.phase = 'game_over';
      game.winner = 'mafia';
      game.status = 'ended';
      game.logs.push('🛑 GAME OVER! The Mafia outnumbers the loyal civilians. Syndicate wins!');
    } else {
      // Trigger Bot discussions concurrently
      triggerAiBotMafiaChats(roomId);
    }
  } 
  else if (game.phase === 'day_discussion') {
    // Discussions finished! Move to Day Voting
    game.phase = 'day_voting';
    game.phaseTimer = 25;
    game.votes = {};
    game.logs.push('🗳️ Voting is OPEN. Cast your suspect decisions now.');
    
    // Simulated bots vote
    setTimeout(() => triggerAiBotVoting(roomId), 4000);
  } 
  else if (game.phase === 'day_voting') {
    // Resolve Votes
    const voteCounts: Record<string, number> = {};
    Object.values(game.votes).forEach(voteeId => {
      if (voteeId) voteCounts[voteeId] = (voteCounts[voteeId] || 0) + 1;
    });

    let maxVotes = 0;
    let votedOutId: string | null = null;
    let isTie = false;

    Object.entries(voteCounts).forEach(([votedId, counts]) => {
      if (counts > maxVotes) {
        maxVotes = counts;
        votedOutId = votedId;
        isTie = false;
      } else if (counts === maxVotes) {
        isTie = true;
      }
    });

    if (votedOutId && !isTie) {
      const convicted = game.players.find(p => p.id === votedOutId);
      if (convicted) {
        convicted.isAlive = false;
        game.eliminatedInPhase = {
          id: convicted.id,
          username: convicted.username,
          role: convicted.role || 'civilian',
          reason: 'voted_out'
        };
        game.logs.push(`⚖️ THE COURT OF PUBLIC OPINION: ${convicted.username} was voted out and turned out to be a [${convicted.role?.toUpperCase()}].`);
      }
    } else {
      game.logs.push('🤝 NO CONVICTION. The voting cycle resulted in a tie or lack of quorum.');
      game.eliminatedInPhase = null;
    }

    // Check game over again
    const activeMafias = game.players.filter(p => p.isAlive && p.role === 'mafia');
    const activeCivs = game.players.filter(p => p.isAlive && p.role !== 'mafia');

    if (activeMafias.length === 0) {
      game.phase = 'game_over';
      game.winner = 'civilians';
      game.status = 'ended';
      game.logs.push('🎉 GAME OVER! The Civilians successfully unmasked all Mafia syndicates!');
    } else if (activeMafias.length >= activeCivs.length) {
      game.phase = 'game_over';
      game.winner = 'mafia';
      game.status = 'ended';
      game.logs.push('🛑 GAME OVER! The Mafia outnumbers the loyal civilians. Syndicate wins!');
    } else {
      game.phase = 'elimination_reveal';
      game.phaseTimer = 6;
    }
  } 
  else if (game.phase === 'elimination_reveal') {
    // Reset selections and start new Day cycle
    game.dayNumber++;
    game.targetOfMafia = undefined;
    game.saveOfDoctor = undefined;
    game.investigateOfDetective = undefined;
    game.investigationResult = undefined;
    game.votes = {};
    game.eliminatedInPhase = null;
    
    game.phase = 'night_mafia';
    game.phaseTimer = 15;
    game.logs.push(`☀️ Night ${game.dayNumber} falls. Silence sweeps the forum...`);
  }

  broadcastToUsers(game.players.map(p => p.id), 'mafia_update', game);
  setTimeout(() => handleMafiaStateTick(roomId), 1000);
}

/**
 * AI Bots accuse/discuss inside chat room
 */
async function triggerAiBotMafiaChats(roomId: string) {
  const game = mafiaGames[roomId];
  if (!game || game.phase !== 'day_discussion') return;

  const bots = game.players.filter(p => p.isAlive && p.id.startsWith('user_bot_'));
  for (const bot of bots) {
    // Wait random offset for realistic flow
    await new Promise(res => setTimeout(res, 3000 + Math.random() * 4000));
    // Verify phase is still discussion
    const current = mafiaGames[roomId];
    if (!current || current.phase !== 'day_discussion') break;

    const botObj = users.find(u => u.id === bot.id);
    if (botObj) {
      const text = await generateGeminiMafiaDiscussion(current, botObj, `The game is current on Day ${current.dayNumber}. Accuse another player or defend yourself!`);
      const payloadLog = `💬 [Chat] ${bot.username}: "${text}"`;
      current.logs.push(payloadLog);
      broadcastToUsers(current.players.map(p => p.id), 'mafia_update', current);
    }
  }
}

function triggerAiBotVoting(roomId: string) {
  const game = mafiaGames[roomId];
  if (!game || game.phase !== 'day_voting') return;

  const bots = game.players.filter(p => p.isAlive && p.id.startsWith('user_bot_'));
  const aliveSuspects = game.players.filter(p => p.isAlive);

  bots.forEach((bot, idx) => {
    setTimeout(() => {
      const current = mafiaGames[roomId];
      if (!current || current.phase !== 'day_voting') return;
      
      // Vote for someone else
      const targets = aliveSuspects.filter(p => p.id !== bot.id);
      if (targets.length > 0) {
        const selected = targets[Math.floor(Math.random() * targets.length)];
        current.votes[bot.id] = selected.id;
        current.logs.push(`🗳️ ${bot.username} has cast their secret vote.`);
        broadcastToUsers(current.players.map(p => p.id), 'mafia_update', current);
      }
    }, 1500 * idx + 1000);
  });
}


/**
 * Task loop: Runs Quickdraw countdown ticks on the server
 */
function handleQuickdrawStateTick(roomId: string) {
  const game = quickdrawGames[roomId];
  if (!game || game.status !== 'playing') return;

  if (game.phaseTimer > 0) {
    game.phaseTimer--;
    broadcastToUsers(game.players.map(p => p.id), 'quickdraw_update', game);
    setTimeout(() => handleQuickdrawStateTick(roomId), 1000);
    return;
  }

  // Timer complete! Transition round
  if (game.currentRound < game.totalRounds) {
    // Draw next drawer
    game.currentRound++;
    const nextIdx = (game.currentRound - 1) % game.players.length;
    const nextDrawer = game.players[nextIdx];
    game.drawerId = nextDrawer.id;
    game.currentWord = words[Math.floor(Math.random() * words.length)];
    game.strokes = [];
    game.phaseTimer = 60; // 60s for drawing
    game.correctAnswersCount = 0;
    game.roundWinner = undefined;
    
    game.players.forEach(p => p.hasGuessedCorrectly = false);
    
    game.guesses.push({
      username: 'System',
      text: `🔄 Round ${game.currentRound} started! Drawing player is ${nextDrawer.username}. Guess in chat!`,
      isCorrect: false,
      scoreGained: 0,
      timestamp: new Date().toISOString()
    });

    // If bot is the drawer, let it render automated sketches!
    if (nextDrawer.id.startsWith('user_bot_')) {
      simulateBotDrawing(roomId, game.currentWord);
    }
  } else {
    // End Game
    game.status = 'ended';
    // Allocate high scores to user profiles
    game.players.forEach(qp => {
      const matchingUser = users.find(u => u.id === qp.id);
      if (matchingUser) {
        matchingUser.gamingScore += qp.score;
        matchingUser.reputation += qp.score > 20 ? 3 : 1;
      }
    });
    
    game.guesses.push({
      username: 'System',
      text: '🏆 Game finished! Check out the Leaderboards and scorecards below.',
      isCorrect: false,
      scoreGained: 0,
      timestamp: new Date().toISOString()
    });
  }

  broadcastToUsers(game.players.map(p => p.id), 'quickdraw_update', game);
  if (game.status === 'playing') {
    setTimeout(() => handleQuickdrawStateTick(roomId), 1000);
  }
}

/**
 * Automate Drawing coordinates if AI bot is the drawer
 */
function simulateBotDrawing(roomId: string, word: string) {
  const game = quickdrawGames[roomId];
  if (!game || game.status !== 'playing') return;

  // Pre-drawn path equations for beautiful recognizable models
  const strokeCoordinates: DrawingStroke[] = [];
  
  if (word === 'house') {
    // Roof triangle
    strokeCoordinates.push(
      { x: 100, y: 120, prevX: 100, prevY: 120, color: '#f87171', brushSize: 6, isNewStroke: true },
      { x: 150, y: 70, prevX: 100, prevY: 120, color: '#f87171', brushSize: 6, isNewStroke: false },
      { x: 200, y: 120, prevX: 150, prevY: 70, color: '#f87171', brushSize: 6, isNewStroke: false },
      { x: 100, y: 120, prevX: 200, prevY: 120, color: '#f87171', brushSize: 6, isNewStroke: false },
      // Body Square
      { x: 110, y: 120, prevX: 110, prevY: 120, color: '#3b82f6', brushSize: 5, isNewStroke: true },
      { x: 110, y: 200, prevX: 110, prevY: 120, color: '#3b82f6', brushSize: 5, isNewStroke: false },
      { x: 190, y: 200, prevX: 110, prevY: 200, color: '#3b82f6', brushSize: 5, isNewStroke: false },
      { x: 190, y: 120, prevX: 190, prevY: 200, color: '#3b82f6', brushSize: 5, isNewStroke: false },
      // Door
      { x: 140, y: 200, prevX: 140, prevY: 200, color: '#fbbf24', brushSize: 4, isNewStroke: true },
      { x: 140, y: 160, prevX: 140, prevY: 200, color: '#fbbf24', brushSize: 4, isNewStroke: false },
      { x: 160, y: 160, prevX: 140, prevY: 160, color: '#fbbf24', brushSize: 4, isNewStroke: false },
      { x: 160, y: 200, prevX: 160, prevY: 160, color: '#fbbf24', brushSize: 4, isNewStroke: false }
    );
  } else if (word === 'tree') {
    // Trunk
    strokeCoordinates.push(
      { x: 140, y: 160, prevX: 140, prevY: 160, color: '#78350f', brushSize: 8, isNewStroke: true },
      { x: 140, y: 230, prevX: 140, prevY: 160, color: '#78350f', brushSize: 8, isNewStroke: false },
      { x: 160, y: 230, prevX: 140, prevY: 230, color: '#78350f', brushSize: 8, isNewStroke: false },
      { x: 160, y: 160, prevX: 160, prevY: 230, color: '#78350f', brushSize: 8, isNewStroke: false },
      // Leaves cloud
      { x: 150, y: 100, prevX: 150, prevY: 100, color: '#22c55e', brushSize: 18, isNewStroke: true },
      { x: 110, y: 130, prevX: 150, prevY: 100, color: '#22c55e', brushSize: 18, isNewStroke: false },
      { x: 190, y: 130, prevX: 110, prevY: 130, color: '#22c55e', brushSize: 18, isNewStroke: false },
      { x: 150, y: 100, prevX: 190, prevY: 130, color: '#22c55e', brushSize: 18, isNewStroke: false }
    );
  } else {
    // Default Sun
    strokeCoordinates.push(
      { x: 150, y: 150, prevX: 150, prevY: 150, color: '#eab308', brushSize: 12, isNewStroke: true },
      // Rays
      { x: 150, y: 90, prevX: 150, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: true },
      { x: 150, y: 70, prevX: 150, prevY: 90, color: '#eab308', brushSize: 4, isNewStroke: false },
      { x: 150, y: 210, prevX: 150, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: true },
      { x: 150, y: 230, prevX: 150, prevY: 210, color: '#eab308', brushSize: 4, isNewStroke: false },
      { x: 90, y: 150, prevX: 150, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: true },
      { x: 70, y: 150, prevX: 90, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: false },
      { x: 210, y: 150, prevX: 150, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: true },
      { x: 230, y: 150, prevX: 210, prevY: 150, color: '#eab308', brushSize: 4, isNewStroke: false }
    );
  }

  // Draw over a span of 20 seconds gradually to look realistic
  strokeCoordinates.forEach((stroke, index) => {
    setTimeout(() => {
      const active = quickdrawGames[roomId];
      if (!active || active.status !== 'playing' || active.drawerId !== game.drawerId) return;

      active.strokes.push(stroke);
      broadcastToUsers(active.players.map(p => p.id), 'quickdraw_update', active);
    }, 400 * index);
  });

  // Simulated AI players guess the word periodically!
  const targetBots = game.players.filter(p => p.id.startsWith('user_bot_') && p.id !== game.drawerId);
  targetBots.forEach((bot, delayIdx) => {
    // Bot guesses right after some seconds
    const guessDelay = 8000 + Math.random() * 9000 + delayIdx * 3000;
    setTimeout(() => {
      const active = quickdrawGames[roomId];
      if (!active || active.status !== 'playing' || active.drawerId !== game.drawerId) return;
      
      const qp = active.players.find(p => p.id === bot.id);
      if (qp && !qp.hasGuessedCorrectly) {
        qp.hasGuessedCorrectly = true;
        active.correctAnswersCount++;
        const points = Math.max(10, 30 - active.correctAnswersCount * 5);
        qp.score += points;

        active.guesses.push({
          username: bot.username,
          text: `Wow, I think it is a ${word}! Got it!`,
          isCorrect: true,
          scoreGained: points,
          timestamp: new Date().toISOString()
        });

        if (!active.roundWinner) {
          active.roundWinner = bot.username;
        }

        broadcastToUsers(active.players.map(p => p.id), 'quickdraw_update', active);
      }
    }, guessDelay);
  });
}

const app = express();
const PORT = 3000;

app.use(express.json());

// API endpoints

// SSE connection channel
app.get('/api/events', (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    res.status(400).send('userId is required');
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Add connections
  serverConnections.push({ userId, res });
  console.log(`[SSE] Connected user: ${userId}. Total online: ${serverConnections.length}`);

  // Set offline/online status
  const user = users.find(u => u.id === userId);
  if (user) {
    user.isOnline = true;
    broadcastToAll('user_presence_change', { userId, isOnline: true });
  }

  req.on('close', () => {
    serverConnections = serverConnections.filter(conn => conn.res !== res);
    console.log(`[SSE] Disconnected user: ${userId}.`);
    const u = users.find(uu => uu.id === userId);
    if (u) {
      u.isOnline = false;
      u.lastSeen = new Date().toISOString();
      broadcastToAll('user_presence_change', { userId, isOnline: false, lastSeen: u.lastSeen });
    }
  });
});

// Authenticate / Register-Login
app.post('/api/auth/register-login', (req, res) => {
  const { username, displayName, avatar, bio, country, interests } = req.body;
  if (!username) {
    res.status(400).json({ error: 'Username is required' });
    return;
  }

  // Check if user already exists
  let user = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
  
  if (user) {
    user.isOnline = true;
    // update fields
    if (displayName) user.displayName = displayName;
    if (avatar) user.avatar = avatar;
    if (bio) user.bio = bio;
    if (country) user.country = country;
    if (interests) user.interests = interests;
  } else {
    // Create new
    user = {
      id: `user_dev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      username: username.trim(),
      displayName: displayName || username.trim(),
      avatar: avatar || '🎮',
      bio: bio || 'Let\'s match up and play Mafia! Built-in encryption is live.',
      country: country || 'United Nations',
      interests: interests || ['Gaming', 'Logic', 'Art'],
      gamingScore: 100,
      reputation: 10,
      isOnline: true,
      lastSeen: new Date().toISOString(),
      privacyShowOnline: true,
      privacyShowLastSeen: true,
    };
    users.push(user);
    
    // Auto populate custom system chats with our AI bots for onboarding!
    users.filter(u => u.id.startsWith('user_bot_')).forEach(bot => {
      const systemId = `chat_${user!.id}_${bot.id}`;
      chats.push({
        id: systemId,
        isGroup: false,
        name: bot.displayName,
        avatar: bot.avatar,
        members: [user!.id, bot.id],
        unreadCount: 1,
        isPinned: false,
        isMuted: false,
        isArchived: false,
        lastMessage: {
          id: `msg_hello_${bot.id}`,
          chatId: systemId,
          senderId: bot.id,
          senderName: bot.displayName,
          senderAvatar: bot.avatar,
          content: `Hey! I am ${bot.displayName}. I can't wait to play games together! Click our game triggers inside this chat room.`,
          encryptedContent: 'U2FsdGVkX19sY29kaW5nLWNoYXQtbW9jay1ib3QtbWVzc2FnZQ==',
          timestamp: new Date().toISOString(),
          status: 'delivered',
          type: 'text'
        }
      });
    });
  }

  // Let all SSE know there is a potential new user profile
  broadcastToAll('new_user_joined', user);

  res.json({ user });
});

// Global user search (elasticsearch mock indices)
app.get('/api/users/search', (req, res) => {
  const query = (req.query.q as string || '').toLowerCase();
  
  // Custom Fuzzy Match
  const filtered = users.filter(u => {
    return (
      u.username.toLowerCase().includes(query) ||
      u.displayName.toLowerCase().includes(query) ||
      u.country.toLowerCase().includes(query) ||
      u.interests.some(i => i.toLowerCase().includes(query))
    );
  });

  res.json({ results: filtered });
});

// Suggestions
app.get('/api/users/suggested', (req, res) => {
  res.json({ suggested: users.filter(u => u.isOnline) });
});

// Get Chats list
app.get('/api/chats', (req, res) => {
  const userId = req.query.userId as string;
  if (!userId) {
    res.status(400).json({ error: 'userId is required' });
    return;
  }
  
  const userChats = chats.filter(c => c.members.includes(userId));
  res.json({ chats: userChats });
});

// Create Chat
app.post('/api/chats', (req, res) => {
  const { userId, targetId, isGroup, name, avatar } = req.body;
  if (!userId) {
    res.status(400).json({ error: 'userId is required' });
    return;
  }

  // Check if private chat already exists
  if (!isGroup && targetId) {
    const existing = chats.find(c => !c.isGroup && c.members.includes(userId) && c.members.includes(targetId));
    if (existing) {
      res.json({ chat: existing });
      return;
    }
  }

  const targetUser = users.find(u => u.id === targetId);
  const newChat: Chat = {
    id: `chat_${Date.now()}_${Math.floor(Math.random()*100)}`,
    isGroup: !!isGroup,
    name: name || targetUser?.displayName || 'New Chat Group',
    avatar: avatar || targetUser?.avatar || '👥',
    members: isGroup ? [userId, 'user_bot_sherlock', 'user_bot_elena', 'user_bot_neo'] : [userId, targetId],
    unreadCount: 0,
    isPinned: false,
    isMuted: false,
    isArchived: false
  };

  chats.push(newChat);
  broadcastToUsers(newChat.members, 'chat_created', newChat);
  res.json({ chat: newChat });
});

// Send Message (End to end encryption verification triggers)
app.post('/api/chats/message', async (req, res) => {
  const { chatId, senderId, content, encryptedContent, iv, type, replyToId, stickerUrl, gameInvite } = req.body;
  
  const sender = users.find(u => u.id === senderId);
  if (!sender) {
    res.status(404).json({ error: 'Sender user profile missing' });
    return;
  }

  const chatObj = chats.find(c => c.id === chatId);
  if (!chatObj) {
    res.status(404).json({ error: 'Chat target not found' });
    return;
  }

  const newMessage: Message = {
    id: `msg_${Date.now()}_${Math.floor(Math.random()*1000)}`,
    chatId,
    senderId,
    senderName: sender.displayName,
    senderAvatar: sender.avatar,
    content,
    encryptedContent,
    iv,
    timestamp: new Date().toISOString(),
    status: 'sent',
    type: type || 'text',
    replyToId,
    stickerUrl,
    gameInvite
  };

  messages.push(newMessage);
  chatObj.lastMessage = newMessage;
  
  // Set delivery status and push real SSE notifications
  broadcastToUsers(chatObj.members, 'message_received', newMessage);

  // Trigger bot reaction responses in chat natively!
  triggerAiBotResponsesInChat(chatObj, newMessage);

  res.json({ message: newMessage });
});

/**
 * Handle direct or group interactions with BOT players using simulated Gemini or simple NLP
 */
async function triggerAiBotResponsesInChat(chatObj: Chat, userMsg: Message) {
  // Check if there are active bots in the chat or we are in a direct conversation
  const botsInChat = chatObj.members.filter(m => m.startsWith('user_bot_') && m !== userMsg.senderId);
  if (botsInChat.length === 0) return;

  // Let other players simulate standard "read" receipts and typing delay
  setTimeout(() => {
    broadcastToUsers(chatObj.members, 'presence_typing', { chatId: chatObj.id, userIds: botsInChat });
  }, 1000);

  // Determine standard reply
  const selectedBotId = botsInChat[0];
  const botUser = users.find(u => u.id === selectedBotId);
  if (!botUser) return;

  setTimeout(async () => {
    // Generate AI bubble response
    let responseText = `I noticed you sent a secure frame with IV [${userMsg.iv || 'NONE'}]. Let's play games in LinkUp! Type /mafia or invite me to draw.`;
    
    if (isGeminiConfigured && aiClient) {
      try {
        const systemPrompt = `You are a chatbot in the LinkUp WhatsApp + Gaming social network.
You are roleplaying as: ${botUser.displayName} (@${botUser.username}).
Personal bio: ${botUser.bio}
Interests: ${botUser.interests.join(', ')}
Location: ${botUser.country}
You are having a chat discussion. Keep your responses short, funny, friendly, and engaging, typically one single, direct text bubble (no markdown tables, no pre-formatting).`;

        const geminiRes = await aiClient.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: `User ${userMsg.senderName} said: "${userMsg.content}". Provide a humorous, conversational, and direct chat answer. Keep it shorter than 20 words.`,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.9,
          }
        });
        if (geminiRes.text) responseText = geminiRes.text.trim();
      } catch (e) {
        // Fallback rule responses
      }
    } else {
      // Basic match fallback rules
      const trigger = userMsg.content.toLowerCase();
      if (trigger.includes('hi') || trigger.includes('hello')) {
        responseText = `Hey ${userMsg.senderName}! 🎮 I was just looking at the leaderboard standings. Are we starting a drawing match?`;
      } else if (trigger.includes('game') || trigger.includes('play')) {
        responseText = `Let's spin up Mafia or Quickdraw! Click the Quick Game Launcher inside the panel bar!`;
      } else if (trigger.includes('encryption') || trigger.includes('e2ee')) {
        responseText = `Yes! Our E2EE utilizes DH keys. Click the developer lock badge to review our raw crypto signatures.`;
      } else {
        responseText = `Interesting thought, ${userMsg.senderName}! Let's invite the other clans and set up a session.`;
      }
    }

    const botMsg: Message = {
      id: `msg_bot_${Date.now()}`,
      chatId: chatObj.id,
      senderId: botUser.id,
      senderName: botUser.displayName,
      senderAvatar: botUser.avatar,
      content: responseText,
      encryptedContent: 'EncryptedPayloadCipherSubText',
      iv: 'iv_mock_193bf830a',
      timestamp: new Date().toISOString(),
      status: 'delivered',
      type: 'text'
    };

    messages.push(botMsg);
    chatObj.lastMessage = botMsg;
    
    // Clear typing and send message
    broadcastToUsers(chatObj.members, 'presence_typing', { chatId: chatObj.id, userIds: [] });
    broadcastToUsers(chatObj.members, 'message_received', botMsg);
  }, 3500);
}

// Typing indicators
app.post('/api/chats/typing', (req, res) => {
  const { chatId, userId, isTyping } = req.body;
  const chatObj = chats.find(c => c.id === chatId);
  if (chatObj) {
    const list = chatObj.typingUserIds || [];
    let updated = isTyping ? [...new Set([...list, userId])] : list.filter(id => id !== userId);
    chatObj.typingUserIds = updated;
    
    broadcastToUsers(chatObj.members, 'presence_typing', { chatId, userIds: updated });
  }
  res.sendStatus(200);
});

// React emoji to message
app.post('/api/chats/reaction', (req, res) => {
  const { messageId, chatId, userId, emoji } = req.body;
  const msg = messages.find(m => m.id === messageId);
  if (msg) {
    if (!msg.reactions) msg.reactions = [];
    
    // Toggle emoji
    const existing = msg.reactions.find(r => r.emoji === emoji);
    if (existing) {
      if (existing.users.includes(userId)) {
        existing.users = existing.users.filter(id => id !== userId);
      } else {
        existing.users.push(userId);
      }
    } else {
      msg.reactions.push({ emoji, users: [userId] });
    }
    
    // Filter empty
    msg.reactions = msg.reactions.filter(r => r.users.length > 0);
    
    const chatObj = chats.find(c => c.id === chatId);
    if (chatObj) {
      broadcastToUsers(chatObj.members, 'reaction_updated', { messageId, reactions: msg.reactions });
    }
  }
  res.sendStatus(200);
});

// GET Communities
app.get('/api/communities', (req, res) => {
  res.json({ communities });
});

// Toggle post in community
app.post('/api/communities/post', (req, res) => {
  const { communityId, userId, content } = req.body;
  const comm = communities.find(c => c.id === communityId);
  const author = users.find(u => u.id === userId);
  
  if (comm && author) {
    const newPost = {
      id: `post_${Date.now()}`,
      authorId: author.id,
      authorName: author.displayName,
      authorAvatar: author.avatar,
      content,
      timestamp: new Date().toISOString(),
      likes: [],
      replies: []
    };
    comm.posts.unshift(newPost);
    broadcastToAll('community_update', { communityId, communities });
    res.json({ post: newPost });
  } else {
    res.status(404).json({ error: 'Community or author not found' });
  }
});

// Toggle poll vote
app.post('/api/communities/vote-poll', (req, res) => {
  const { communityId, pollId, optionId, userId } = req.body;
  const comm = communities.find(c => c.id === communityId);
  if (comm) {
    const poll = comm.polls.find(p => p.id === pollId);
    if (poll) {
      poll.options.forEach(opt => {
        // Remove prior vote
        opt.votes = opt.votes.filter(id => id !== userId);
        if (opt.id === optionId) {
          opt.votes.push(userId);
        }
      });
      broadcastToAll('community_update', { communityId, communities });
    }
  }
  res.sendStatus(200);
});


// MAFIA GAME ENDPOINTS
app.post('/api/game/create', (req, res) => {
  const { hostId, gameType } = req.body;
  const host = users.find(u => u.id === hostId);
  if (!host) {
    res.status(404).json({ error: 'Host user profile missing' });
    return;
  }

  const roomId = `room_${gameType}_${Date.now()}`;
  
  if (gameType === 'mafia') {
    const defaultPlayers: MafiaPlayer[] = [
      { id: hostId, username: host.username, avatar: host.avatar, isAlive: true, isReady: true },
      // Auto fill bots so it is immediately playable
      { id: 'user_bot_sherlock', username: 'Sherlock_Mind', avatar: '🕵️‍♂️', isAlive: true, isReady: true },
      { id: 'user_bot_elena', username: 'Elena_Draws', avatar: '🎨', isAlive: true, isReady: true },
      { id: 'user_bot_neo', username: 'Neo_Matrix', avatar: '🕶️', isAlive: true, isReady: true },
      { id: 'user_bot_kqueen', username: 'K-Pop_Queen', avatar: '🎵', isAlive: true, isReady: true }
    ];

    mafiaGames[roomId] = {
      roomId,
      hostId,
      status: 'lobby',
      players: defaultPlayers,
      phase: 'lobby',
      phaseTimer: 0,
      logs: ['🎮 Welcome to the Mafia Lounge. Waiting for all players structure readiness.'],
      dayNumber: 1,
      votes: {}
    };

    res.json({ roomId });
  } else {
    // Quickdraw game
    const defaultPlayers: QuickdrawPlayer[] = [
      { id: hostId, username: host.username, avatar: host.avatar, score: 0, isReady: true, hasGuessedCorrectly: false },
      { id: 'user_bot_elena', username: 'Elena_Draws', avatar: '🎨', score: 0, isReady: true, hasGuessedCorrectly: false },
      { id: 'user_bot_neo', username: 'Neo_Matrix', avatar: '🕶️', score: 0, isReady: true, hasGuessedCorrectly: false },
      { id: 'user_bot_kqueen', username: 'K-Pop_Queen', avatar: '🎵', score: 0, isReady: true, hasGuessedCorrectly: false }
    ];

    quickdrawGames[roomId] = {
      roomId,
      hostId,
      status: 'lobby',
      players: defaultPlayers,
      currentRound: 0,
      totalRounds: 4,
      strokes: [],
      guesses: [{
        username: 'System',
        text: '🎨 Quickdraw Round Setup. Drawer sketches, citizens type guesses in live chat.',
        isCorrect: false,
        scoreGained: 0,
        timestamp: new Date().toISOString()
      }],
      phaseTimer: 0,
      correctAnswersCount: 0
    };

    res.json({ roomId });
  }
});

// Join group slot
app.post('/api/game/join', (req, res) => {
  const { roomId, userId, gameType } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    res.status(404).json({ error: 'User profile not found' });
    return;
  }

  if (gameType === 'mafia') {
    const game = mafiaGames[roomId];
    if (game) {
      if (!game.players.some(p => p.id === userId)) {
        game.players.push({
          id: userId,
          username: user.username,
          avatar: user.avatar,
          isAlive: true,
          isReady: false
        });
        game.logs.push(`💡 ${user.username} entered the game chamber.`);
      }
      res.json({ game });
    } else {
      res.status(404).json({ error: 'Mafia room missing' });
    }
  } else {
    const game = quickdrawGames[roomId];
    if (game) {
      if (!game.players.some(p => p.id === userId)) {
        game.players.push({
          id: userId,
          username: user.username,
          avatar: user.avatar,
          score: 0,
          isReady: false,
          hasGuessedCorrectly: false
        });
      }
      res.json({ game });
    } else {
      res.status(404).json({ error: 'Quickdraw room missing' });
    }
  }
});

// Toggle Ready State and auto starts
app.post('/api/game/ready', (req, res) => {
  const { roomId, userId, gameType } = req.body;
  
  if (gameType === 'mafia') {
    const game = mafiaGames[roomId];
    if (game) {
      const pObj = game.players.find(p => p.id === userId);
      if (pObj) pObj.isReady = true;

      // Start automatically if all players ready and are at least 5
      const allReady = game.players.every(p => p.isReady);
      if (allReady && game.players.length >= 5 && game.status === 'lobby') {
        game.status = 'playing';
        game.phase = 'role_reveal';
        game.phaseTimer = 8;
        
        // Random assign roles securely
        const roles: MafiaRole[] = ['mafia', 'doctor', 'detective', 'civilian', 'civilian'];
        // Shuffle roles for dynamic distribution
        const shuffled = [...roles, ...Array(Math.max(0, game.players.length - 5)).fill('civilian')].sort(() => Math.random() - 0.5);
        
        game.players.forEach((p, idx) => {
          p.role = shuffled[idx];
          // Assign dynamic gameStatus visible in profiles
          const actualProfile = users.find(up => up.id === p.id);
          if (actualProfile) actualProfile.gameStatus = `Playing Mafia [Day ${game.dayNumber}]`;
        });

        game.logs.push('🎲 Game started! Private card roles distributed. Look closely.');
        
        // Start timers loop
        setTimeout(() => handleMafiaStateTick(roomId), 1000);
      }
      
      broadcastToUsers(game.players.map(p => p.id), 'mafia_update', game);
      res.json({ game });
    }
  } else {
    const game = quickdrawGames[roomId];
    if (game) {
      const pObj = game.players.find(p => p.id === userId);
      if (pObj) pObj.isReady = true;
      
      const allReady = game.players.every(p => p.isReady);
      if (allReady && game.status === 'lobby') {
        game.status = 'playing';
        game.currentRound = 1;
        game.strokes = [];
        
        // Pick first drawer (the user by choice or bot)
        const activeDrawer = game.players[0];
        game.drawerId = activeDrawer.id;
        game.currentWord = words[Math.floor(Math.random() * words.length)];
        game.phaseTimer = 60;
        
        game.guesses.push({
          username: 'System',
          text: ` Round 1 started! Drawing player is ${activeDrawer.username}. Type your guess below!`,
          isCorrect: false,
          scoreGained: 0,
          timestamp: new Date().toISOString()
        });

        if (activeDrawer.id.startsWith('user_bot_')) {
          simulateBotDrawing(roomId, game.currentWord);
        }

        setTimeout(() => handleQuickdrawStateTick(roomId), 1000);
      }
      
      broadcastToUsers(game.players.map(p => p.id), 'quickdraw_update', game);
      res.json({ game });
    }
  }
});

// Mafia Action decisions (kill/heal/inspect)
app.post('/api/game/action', (req, res) => {
  const { roomId, userId, targetId, actionType } = req.body;
  const game = mafiaGames[roomId];
  if (!game) {
    res.status(404).json({ error: 'Room state lost' });
    return;
  }

  const actor = game.players.find(p => p.id === userId);
  if (!actor || !actor.isAlive) {
    res.status(403).json({ error: 'Actor is dead or invalid' });
    return;
  }

  const target = game.players.find(p => p.id === targetId);

  if (actionType === 'kill' && actor.role === 'mafia') {
    game.targetOfMafia = targetId;
    game.logs.push('🤫 Mafia has locked onto an investigation/assassination target.');
  } 
  else if (actionType === 'heal' && actor.role === 'doctor') {
    game.saveOfDoctor = targetId;
    game.logs.push('🩺 Doctor has prepared secret medicine for a player.');
  } 
  else if (actionType === 'investigate' && actor.role === 'detective') {
    game.investigateOfDetective = targetId;
    if (target) {
      const isMafia = target.role === 'mafia';
      game.investigationResult = `Result: ${target.username} has signature matches: [${isMafia ? 'MAFIA' : 'CIVILIAN/INNOCENT'}]`;
      game.logs.push(`🔍 Detective scanned signature on suspicious device.`);
    }
  }

  broadcastToUsers(game.players.map(p => p.id), 'mafia_update', game);
  res.json({ game });
});

// Vote out suspect
app.post('/api/game/vote', (req, res) => {
  const { roomId, voterId, targetId } = req.body;
  const game = mafiaGames[roomId];
  if (game) {
    game.votes[voterId] = targetId;
    const voter = game.players.find(p => p.id === voterId);
    if (voter) {
      game.logs.push(`🗳️ ${voter.username} cast a suspect voting card.`);
    }
    broadcastToUsers(game.players.map(p => p.id), 'mafia_update', game);
    res.json({ game });
  } else {
    res.status(404).json({ error: 'Game room not found' });
  }
});

// Brush stroke coordinate socket simulator
app.post('/api/game/draw-stroke', (req, res) => {
  const { roomId, stroke } = req.body;
  const game = quickdrawGames[roomId];
  if (game && game.status === 'playing') {
    game.strokes.push(stroke);
    // instant broadcast to drawer room
    broadcastToUsers(game.players.map(p => p.id), 'quickdraw_stroke', stroke);
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// Guess a word in Quickdraw
app.post('/api/game/guess', (req, res) => {
  const { roomId, userId, guessText } = req.body;
  const game = quickdrawGames[roomId];
  const userObj = users.find(u => u.id === userId);
  
  if (game && userObj && game.status === 'playing') {
    const cleanGuess = guessText.trim().toLowerCase();
    const correctWord = game.currentWord?.trim().toLowerCase();
    const isCorrect = cleanGuess === correctWord;
    
    // Check if player has already guessed correctly or is the drawer
    const pObj = game.players.find(p => p.id === userId);
    let scoreGained = 0;
    
    if (pObj && !pObj.hasGuessedCorrectly && game.drawerId !== userId) {
      if (isCorrect) {
        pObj.hasGuessedCorrectly = true;
        game.correctAnswersCount++;
        // Speed bonus points
        scoreGained = Math.max(15, 40 - game.correctAnswersCount * 8);
        pObj.score += scoreGained;
        
        if (!game.roundWinner) {
          game.roundWinner = userObj.username;
        }

        // Check if all civilians guessed correctly, fast forward timer!
        const civilianPlayers = game.players.filter(p => p.id !== game.drawerId);
        const allCorrect = civilianPlayers.every(p => p.hasGuessedCorrectly);
        if (allCorrect) {
          game.phaseTimer = 1; // End round immediately in 1s
        }
      }
    }

    const nGuess: QuickdrawGuess = {
      username: userObj.username,
      text: isCorrect ? '🎉 GUESSED THE WORD CORRECTLY!' : guessText,
      isCorrect,
      scoreGained,
      timestamp: new Date().toISOString()
    };

    game.guesses.push(nGuess);
    broadcastToUsers(game.players.map(p => p.id), 'quickdraw_update', game);
    res.json({ result: isCorrect, scoreGained });
  } else {
    res.status(404).json({ error: 'Quickdraw guess submission rejected' });
  }
});

// Global leaderboards based on dynamic performance rows
app.get('/api/leaderboard', (req, res) => {
  const sorted: LeaderboardRow[] = users
    .map((u, index) => ({
      userId: u.id,
      username: u.username,
      displayName: u.displayName,
      avatar: u.avatar,
      gamingScore: u.gamingScore,
      reputation: u.reputation,
      mafiaWins: u.id === 'user_bot_sherlock' ? 42 : u.id === 'user_bot_neo' ? 29 : 12,
      quickdrawWins: u.id === 'user_bot_elena' ? 68 : u.id === 'user_bot_kqueen' ? 33 : 10,
      country: u.country,
      rank: 1
    }))
    .sort((a, b) => b.gamingScore - a.gamingScore)
    .map((row, idx) => ({ ...row, rank: idx + 1 }));

  res.json({ leaderboard: sorted });
});


// Front-end deployment asset mapping
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LinkUp Engine] running securely on http://localhost:${PORT}`);
  });
}

startServer();
