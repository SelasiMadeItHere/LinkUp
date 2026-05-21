/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  generateKeyPair, computeSharedSecret, encryptMessage, decryptMessage, KeyPair 
} from './lib/crypto';
import PhoneFrame from './components/PhoneFrame';
import Onboarding from './components/Onboarding';
import ChatList from './components/ChatList';
import ChatScreen from './components/ChatScreen';
import MafiaScreen from './components/MafiaScreen';
import QuickdrawScreen from './components/QuickdrawScreen';
import CommunityScreen from './components/CommunityScreen';
import LeaderboardScreen from './components/LeaderboardScreen';
import ProfileScreen from './components/ProfileScreen';
import E2EEPanel from './components/E2EEPanel';

import { User, Chat, Message, Community, LeaderboardRow, MafiaGameState, QuickdrawGameState, DrawingStroke } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionKeys, setSessionKeys] = useState<KeyPair | null>(null);
  
  // Navigation & View Mode State
  const [activeScreen, setActiveScreen] = useState<'chats' | 'discovery' | 'communities' | 'leaderboards' | 'profile' | 'chats_detail' | 'mafia' | 'quickdraw'>('chats');
  const [isWideLayout, setIsWideLayout] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Core Data Lists
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [globalOnlineUsers, setGlobalOnlineUsers] = useState<User[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [activeMafiaGame, setActiveMafiaGame] = useState<MafiaGameState | null>(null);
  const [activeQuickdrawGame, setActiveQuickdrawGame] = useState<QuickdrawGameState | null>(null);

  // Cryptographic inspector logs
  const [showCryptoInspector, setShowCryptoInspector] = useState(false);
  const [wireLogs, setWireLogs] = useState<{
    sender: string;
    rawText: string;
    ciphertext: string;
    iv: string;
    timestamp: string;
  }[]>([]);

  // Initial loading state
  const [isLoading, setIsLoading] = useState(false);

  // Initialize SSE event listeners when a user is authenticated
  useEffect(() => {
    if (!currentUser) return;

    const sse = new EventSource('/api/events');

    sse.addEventListener('online_users', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.users) {
          setGlobalOnlineUsers(data.users);
        }
      } catch (err) {
        console.error('Failed to parse online users payload', err);
      }
    });

    sse.addEventListener('chat_created', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.chat) {
          setChats(prev => {
            if (prev.some(c => c.id === data.chat.id)) return prev;
            return [...prev, data.chat];
          });
        }
      } catch (err) {
        console.error('Failed to parse chat created payload', err);
      }
    });

    sse.addEventListener('chat_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.chats) {
          setChats(data.chats);
        }
      } catch (err) {
        console.error('Failed to parse chat update payload', err);
      }
    });

    sse.addEventListener('message_new', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (!data || !data.message) return;

        const rawMsg = data.message;
        const msgChatId = rawMsg.chatId;

        // Perform Decryption if E2EE
        let decryptedBody = rawMsg.content;
        const partnerPubKey = rawMsg.senderPublicKey;

        if (sessionKeys && partnerPubKey && rawMsg.type === 'text') {
          const secret = computeSharedSecret(sessionKeys.privateKey, partnerPubKey);
          decryptedBody = decryptMessage(rawMsg.content, rawMsg.iv || '', secret);

          // Append to decrypt wire logs visually
          setWireLogs(prev => [
            ...prev,
            {
              sender: rawMsg.senderName,
              rawText: decryptedBody,
              ciphertext: rawMsg.content,
              iv: rawMsg.iv || 'NONE',
              timestamp: rawMsg.timestamp
            }
          ]);
        }

        const formattedMsg: Message = {
          ...rawMsg,
          content: decryptedBody
        };

        setMessages(prev => {
          const thread = prev[msgChatId] || [];
          if (thread.some(m => m.id === formattedMsg.id)) return prev;
          return {
            ...prev,
            [msgChatId]: [...thread, formattedMsg]
          };
        });

        // Trigger typing auto dismissal helper
        setChats(prev => prev.map(c => {
          if (c.id === msgChatId) {
            return {
              ...c,
              lastMessage: formattedMsg,
              unreadCount: activeChatId === msgChatId ? 0 : c.unreadCount + 1
            };
          }
          return c;
        }));

      } catch (err) {
        console.error('Failed to parse push message', err);
      }
    });

    sse.addEventListener('typing_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (!data) return;
        setChats(prev => prev.map(c => {
          if (c.id === data.chatId) {
            const currentTypers = c.typingUserIds || [];
            let nextTypers = currentTypers;
            if (data.isTyping) {
              if (!currentTypers.includes(data.userId)) {
                nextTypers = [...currentTypers, data.userId];
              }
            } else {
              nextTypers = currentTypers.filter(id => id !== data.userId);
            }
            return { ...c, typingUserIds: nextTypers };
          }
          return c;
        }));
      } catch (err) {
        console.error('Failed to update typing indicator status', err);
      }
    });

    sse.addEventListener('mafia_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.game) {
          setActiveMafiaGame(data.game);
          // Auto route to mafia board if active playing
          if (data.game.status === 'playing' || data.game.phase === 'game_over') {
            setActiveScreen('mafia');
          }
        }
      } catch (err) {
        console.error('Failed to process Mafia state packet', err);
      }
    });

    sse.addEventListener('quickdraw_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.game) {
          setActiveQuickdrawGame(data.game);
          if (data.game.status === 'playing' || data.game.status === 'ended') {
            setActiveScreen('quickdraw');
          }
        }
      } catch (err) {
        console.error('Failed to process Quickdraw state packet', err);
      }
    });

    sse.addEventListener('stroke_new', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.stroke) {
          setActiveQuickdrawGame(prev => {
            if (!prev) return null;
            return {
              ...prev,
              strokes: [...prev.strokes, data.stroke]
            };
          });
        }
      } catch (err) {
        console.error('Failed to append vector point strokes', err);
      }
    });

    sse.addEventListener('community_post_new', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.post && data.communityId) {
          setCommunities(prev => prev.map(c => {
            if (c.id === data.communityId) {
              return {
                ...c,
                posts: [data.post, ...c.posts]
              };
            }
            return c;
          }));
        }
      } catch (err) {
        console.error('Failed to append clan thread post', err);
      }
    });

    sse.addEventListener('community_poll_update', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data && data.polls && data.communityId) {
          setCommunities(prev => prev.map(c => {
            if (c.id === data.communityId) {
              return {
                ...c,
                polls: data.polls
              };
            }
            return c;
          }));
        }
      } catch (err) {
        console.error('Failed to update active poll percentages', err);
      }
    });

    return () => {
      sse.close();
    };
  }, [currentUser, sessionKeys, activeChatId]);

  // Sync initial configuration categories
  useEffect(() => {
    if (!currentUser) return;

    const loadMetaData = async () => {
      try {
        const [commRes, leadRes] = await Promise.all([
          fetch('/api/communities'),
          fetch('/api/leaderboard')
        ]);
        const comms = await commRes.json();
        const leads = await leadRes.json();
        
        setCommunities(comms.communities || []);
        setLeaderboard(leads.leaderboard || []);
      } catch (err) {
        console.error('Failed to load initial shards info', err);
      }
    };

    loadMetaData();
  }, [currentUser]);

  // Auth completes and keys registration
  const handleOnboardComplete = async (
    username: string,
    displayName: string,
    avatar: string,
    bio: string,
    country: string,
    interests: string[]
  ) => {
    setIsLoading(true);
    try {
      // 1. Generate core ephemeral DH encryption keys
      const keys = generateKeyPair();
      setSessionKeys(keys);

      // 2. HTTP session register
      const response = await fetch('/api/auth/register-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          displayName,
          avatar,
          bio,
          country,
          interests,
          publicKey: keys.publicKey
        })
      });

      const data = await response.json();
      if (data.success) {
        setCurrentUser(data.user);
        setActiveScreen('chats');
      } else {
        alert(data.error || 'Authentication handshake missing.');
      }
    } catch (err) {
      console.error('handshake failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Profile modifications
  const handleUpdateProfile = async (
    displayName: string,
    bio: string,
    showOnline: boolean,
    showLastSeen: boolean,
    verifiedType: 'developer' | 'pro_gamer' | 'vip' | null
  ) => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          displayName,
          bio,
          showOnline,
          showLastSeen,
          verifiedType
        })
      });
      const data = await response.json();
      if (data.success) {
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error('Failed to modify user profile details', err);
    }
  };

  // E2EE Messaging payload encapsulation
  const handleSendMessage = async (
    text: string,
    type: 'text' | 'audio' | 'sticker' | 'game_invite' = 'text',
    metadata?: any
  ) => {
    if (!currentUser || !activeChatId || !sessionKeys) return;

    const chatObj = chats.find(c => c.id === activeChatId);
    if (!chatObj) return;

    let encryptedBody = text;
    let ivStr = '';

    // If chat is E2EE private message, encrypt standard payload
    if (!chatObj.isGroup && type === 'text') {
      const targetUserId = chatObj.members.find(m => m !== currentUser.id);
      const peerObj = globalOnlineUsers.find(u => u.id === targetUserId);
      
      if (peerObj && peerObj.publicKey) {
        const secret = computeSharedSecret(sessionKeys.privateKey, peerObj.publicKey);
        const crypt = encryptMessage(text, secret);
        encryptedBody = crypt.ciphertext;
        ivStr = crypt.iv;

        // Trace send logging inside client inspector immediately
        setWireLogs(prev => [
          ...prev,
          {
            sender: currentUser.displayName,
            rawText: text,
            ciphertext: encryptedBody,
            iv: ivStr,
            timestamp: new Date().toISOString()
          }
        ]);
      }
    }

    try {
      await fetch('/api/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: activeChatId,
          senderId: currentUser.id,
          content: encryptedBody,
          type,
          iv: ivStr,
          metadata
        })
      });
    } catch (err) {
      console.error('Failed to transmit message payload over secure network', err);
    }
  };

  // Send real-time typing indicators
  const handleSetTyping = async (isTyping: boolean) => {
    if (!currentUser || !activeChatId) return;
    try {
      await fetch('/api/chat/typing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: activeChatId,
          userId: currentUser.id,
          isTyping
        })
      });
    } catch (err) {
      console.error('Failed to push typing state', err);
    }
  };

  // Fast direct E2EE connections with listed peers
  const handleFastConnectWithUser = async (user: User) => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/chat/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: currentUser.id,
          targetId: user.id
        })
      });
      const data = await response.json();
      if (data.success && data.chat) {
        setChats(prev => {
          if (prev.some(c => c.id === data.chat.id)) return prev;
          return [...prev, data.chat];
        });
        setActiveChatId(data.chat.id);
        setActiveScreen('chats_detail');
      }
    } catch (err) {
      console.error('Failed starting fast E2EE connection chat', err);
    }
  };

  const handleCreateGroupChat = async (title: string) => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/chat/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: currentUser.id,
          title,
          isGroup: true
        })
      });
      const data = await response.json();
      if (data.success && data.chat) {
        setChats(prev => [...prev, data.chat]);
        setActiveChatId(data.chat.id);
        setActiveScreen('chats_detail');
      }
    } catch (err) {
      console.error('Failed to create multi-chat party space', err);
    }
  };

  // Launch Interactive Game Rooms from target chat
  const handleLaunchGame = async (gameType: 'mafia' | 'quickdraw') => {
    if (!currentUser || !activeChatId) return;
    try {
      const response = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameType,
          hostId: currentUser.id,
          chatId: activeChatId
        })
      });
      const data = await response.json();
      if (data.success) {
        // Broadcasts game invite directly inside chat
        await handleSendMessage(
          `Click to launch game: ${gameType.toUpperCase()}`,
          'game_invite',
          { gameType, gameRoomId: data.roomId }
        );
      }
    } catch (err) {
      console.error('Failed initiating game lobby on server', err);
    }
  };

  // Game action submissions
  const handleMafiaReadyState = async () => {
    if (!currentUser || !activeMafiaGame) return;
    try {
      await fetch(`/api/game/mafia/ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: activeMafiaGame.roomId, userId: currentUser.id })
      });
    } catch (err) {
      console.error('Failed signaling ready state', err);
    }
  };

  const handleMafiaNightAction = async (targetId: string, actionType: 'kill' | 'heal' | 'investigate') => {
    if (!currentUser || !activeMafiaGame) return;
    try {
      await fetch(`/api/game/mafia/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeMafiaGame.roomId,
          userId: currentUser.id,
          targetId,
          actionType
        })
      });
    } catch (err) {
      console.error('Failed to lock night targets in mafia', err);
    }
  };

  const handleMafiaCastVote = async (targetId: string) => {
    if (!currentUser || !activeMafiaGame) return;
    try {
      await fetch(`/api/game/mafia/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeMafiaGame.roomId,
          voterId: currentUser.id,
          targetId
        })
      });
    } catch (err) {
      console.error('Failed to cast ballot in mafia', err);
    }
  };

  // Drawing and Sketch Syncs
  const handleQuickdrawReadyState = async () => {
    if (!currentUser || !activeQuickdrawGame) return;
    try {
      await fetch('/api/game/quickdraw/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: activeQuickdrawGame.roomId, userId: currentUser.id })
      });
    } catch (err) {
      console.error('Failed signaling quickdraw ready state', err);
    }
  };

  const handleQuickdrawSendStroke = async (stroke: DrawingStroke) => {
    if (!currentUser || !activeQuickdrawGame) return;
    
    // Optimistic append locally
    setActiveQuickdrawGame(prev => {
      if (!prev) return null;
      return {
        ...prev,
        strokes: [...prev.strokes, stroke]
      };
    });

    try {
      await fetch('/api/game/quickdraw/stroke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeQuickdrawGame.roomId,
          stroke
        })
      });
    } catch (err) {
      console.error('Failed to sync mouse coordinates', err);
    }
  };

  const handleQuickdrawGuessWord = async (text: string) => {
    if (!currentUser || !activeQuickdrawGame) return;
    try {
      await fetch('/api/game/quickdraw/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeQuickdrawGame.roomId,
          userId: currentUser.id,
          username: currentUser.username,
          text
        })
      });
    } catch (err) {
      console.error('Failed to submit sketching guess', err);
    }
  };

  // Communities Post/Vote activities
  const handleCommentCommunity = async (communityId: string, content: string) => {
    if (!currentUser) return;
    try {
      await fetch('/api/community/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          communityId,
          authorId: currentUser.id,
          authorName: currentUser.displayName,
          authorAvatar: currentUser.avatar,
          content
        })
      });
    } catch (err) {
      console.error('Failed voting posts', err);
    }
  };

  const handleVotePollOption = async (communityId: string, pollId: string, optionId: string) => {
    if (!currentUser) return;
    try {
      await fetch('/api/community/poll/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          communityId,
          pollId,
          optionId,
          userId: currentUser.id
        })
      });
    } catch (err) {
      console.error('Failed voting options on poll', err);
    }
  };

  const handleToggleReaction = async (messageId: string, emoji: string) => {
    if (!currentUser || !activeChatId) return;
    try {
      await fetch('/api/message/reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: activeChatId,
          messageId,
          userId: currentUser.id,
          emoji
        })
      });
    } catch (err) {
      console.error('Failed toggling reaction', err);
    }
  };

  // Render Screens routers dynamically
  const renderInteractiveAppScreen = () => {
    switch (activeScreen) {
      case 'chats':
        return (
          <ChatList
            myId={currentUser?.id || ''}
            chats={chats}
            onSelectChat={(id) => {
              setActiveChatId(id);
              setActiveScreen('chats_detail');
              // Clear local unreads count
              setChats(prev => prev.map(c => c.id === id ? { ...c, unreadCount: 0 } : c));
            }}
            onNavigateToDiscovery={() => setActiveScreen('discovery')}
            onNavigateToCommunities={() => setActiveScreen('communities')}
            onNavigateToLeaderboard={() => setActiveScreen('leaderboards')}
            onNavigateToProfile={() => setActiveScreen('profile')}
            createNewChatGroup={handleCreateGroupChat}
            globalOnlineUsers={globalOnlineUsers}
            onFastConnectWithUser={handleFastConnectWithUser}
          />
        );

      case 'discovery':
        // Reuse global sliders discovery built-in filter
        return (
          <ChatList
            myId={currentUser?.id || ''}
            chats={chats}
            onSelectChat={(id) => {
              setActiveChatId(id);
              setActiveScreen('chats_detail');
            }}
            onNavigateToDiscovery={() => setActiveScreen('discovery')}
            onNavigateToCommunities={() => setActiveScreen('communities')}
            onNavigateToLeaderboard={() => setActiveScreen('leaderboards')}
            onNavigateToProfile={() => setActiveScreen('profile')}
            createNewChatGroup={handleCreateGroupChat}
            globalOnlineUsers={globalOnlineUsers}
            onFastConnectWithUser={handleFastConnectWithUser}
          />
        );

      case 'chats_detail':
        const currentChatObj = chats.find(c => c.id === activeChatId);
        if (!currentChatObj) return null;
        
        const myActiveChatMsgs = messages[activeChatId || ''] || [];
        const partnerUserId = currentChatObj.members.find(m => m !== currentUser?.id);
        const matchedPartnerUserObj = globalOnlineUsers.find(u => u.id === partnerUserId);

        return (
          <ChatScreen
            myId={currentUser?.id || ''}
            chat={currentChatObj}
            messages={myActiveChatMsgs}
            onBack={() => {
              setActiveChatId(null);
              setActiveScreen('chats');
            }}
            onSendMessage={handleSendMessage}
            onSetTyping={handleSetTyping}
            onToggleReaction={handleToggleReaction}
            onOpenCryptoInspector={() => setShowCryptoInspector(true)}
            onLaunchGame={handleLaunchGame}
            peerUser={matchedPartnerUserObj}
          />
        );

      case 'mafia':
        if (!activeMafiaGame) return null;
        return (
          <MafiaScreen
            myId={currentUser?.id || ''}
            myUsername={currentUser?.username || ''}
            game={activeMafiaGame}
            onBack={() => {
              setActiveScreen(activeChatId ? 'chats_detail' : 'chats');
            }}
            onReady={handleMafiaReadyState}
            onNightAction={handleMafiaNightAction}
            onVote={handleMafiaCastVote}
          />
        );

      case 'quickdraw':
        if (!activeQuickdrawGame) return null;
        return (
          <QuickdrawScreen
            myId={currentUser?.id || ''}
            game={activeQuickdrawGame}
            onBack={() => {
              setActiveScreen(activeChatId ? 'chats_detail' : 'chats');
            }}
            onReady={handleQuickdrawReadyState}
            onSendStroke={handleQuickdrawSendStroke}
            onSubmitGuess={handleQuickdrawGuessWord}
          />
        );

      case 'communities':
        return (
          <CommunityScreen
            myId={currentUser?.id || ''}
            myUsername={currentUser?.username || ''}
            myAvatar={currentUser?.avatar || '🎮'}
            communities={communities}
            onBack={() => setActiveScreen('chats')}
            onPostToCommunity={handleCommentCommunity}
            onVotePoll={handleVotePollOption}
          />
        );

      case 'leaderboards':
        return (
          <LeaderboardScreen
            myId={currentUser?.id || ''}
            leaderboard={leaderboard}
            onBack={() => setActiveScreen('chats')}
          />
        );

      case 'profile':
        if (!currentUser) return null;
        return (
          <ProfileScreen
            user={currentUser}
            onBack={() => setActiveScreen('chats')}
            onUpdateProfile={handleUpdateProfile}
            onSwitchMode={() => setIsWideLayout(!isWideLayout)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4">
      
      {/* Absolute Outer Phone Sim Frame wrapping active layouts */}
      <PhoneFrame 
        toggleBezel={!isWideLayout}
        setToggleBezel={(v) => setIsWideLayout(!v)}
        openE2EEDevPanel={() => setShowCryptoInspector(true)}
        unresolvedNotificationCount={0}
      >
        {currentUser ? (
          renderInteractiveAppScreen()
        ) : (
          <Onboarding onOnboardComplete={handleOnboardComplete} isLoading={isLoading} />
        )}
      </PhoneFrame>

      {/* Crypto Inspector drawer overlay */}
      {showCryptoInspector && (
        <E2EEPanel
          onClose={() => setShowCryptoInspector(false)}
          myKeys={sessionKeys || undefined}
          partnerKeys={
            (() => {
              if (!currentUser || !activeChatId) return undefined;
              const chatObj = chats.find(c => c.id === activeChatId);
              if (!chatObj || chatObj.isGroup) return undefined;
              const partnerId = chatObj.members.find(m => m !== currentUser.id);
              const partnerUser = globalOnlineUsers.find(u => u.id === partnerId);
              if (!partnerUser) return undefined;
              return {
                username: partnerUser.username,
                publicKey: partnerUser.publicKey
              };
            })()
          }
          sharedSecret={
            (() => {
              if (!currentUser || !activeChatId || !sessionKeys) return undefined;
              const chatObj = chats.find(c => c.id === activeChatId);
              if (!chatObj || chatObj.isGroup) return undefined;
              const partnerId = chatObj.members.find(m => m !== currentUser.id);
              const partnerUser = globalOnlineUsers.find(u => u.id === partnerId);
              if (!partnerUser || !partnerUser.publicKey) return undefined;
              return computeSharedSecret(sessionKeys.privateKey, partnerUser.publicKey);
            })()
          }
          activeEncryptedLogs={wireLogs}
        />
      )}

    </div>
  );
}
