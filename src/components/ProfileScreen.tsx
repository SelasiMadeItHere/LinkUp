/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState } from 'react';
import { 
  User, Check, Lock, Shield, Eye, Settings, MapPin, 
  HelpCircle, ArrowLeft, RefreshCw, Smartphone, Key, Award, QrCode
} from 'lucide-react';
import { User as UserType } from '../types';

interface ProfileScreenProps {
  user: UserType;
  onBack: () => void;
  onUpdateProfile: (displayName: string, bio: string, showOnline: boolean, showLastSeen: boolean, verified: 'developer' | 'pro_gamer' | 'vip' | null) => void;
  onSwitchMode: () => void;
}

const verifiedOptions = [
  { id: 'developer', text: 'Verified Developer' },
  { id: 'pro_gamer', text: 'Pro Gamer' },
  { id: 'vip', text: 'Premium VIP Node' },
  { id: 'null', text: 'None' }
];

export default function ProfileScreen({
  user,
  onBack,
  onUpdateProfile,
  onSwitchMode
}: ProfileScreenProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [showOnline, setShowOnline] = useState(user.privacyShowOnline);
  const [showLastSeen, setShowLastSeen] = useState(user.privacyShowLastSeen);
  const [selectedVerified, setSelectedVerified] = useState<'developer' | 'pro_gamer' | 'vip' | null>(user.verifiedType || null);
  
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showQRShare, setShowQRShare] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(
      displayName.trim(),
      bio.trim(),
      showOnline,
      showLastSeen,
      selectedVerified === 'null' as any ? null : selectedVerified
    );
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-hidden relative font-sans" id="screen_profiles">
      
      {/* Top Header Navi */}
      <header className="px-4 py-3 bg-[#121217] border-b border-zinc-800 flex items-center justify-between shrink-0 font-sans">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white" id="btn_profile_back">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-tight font-sans">System Node settings</h2>
            <p className="text-[9.5px] text-zinc-500 font-mono uppercase tracking-wider">Configure profiles</p>
          </div>
        </div>

        <button
          onClick={onSwitchMode}
          className="px-2.5 py-1 text-[8px] font-bold font-mono text-indigo-400 bg-indigo-500/5 hover:bg-indigo-550/10 border border-indigo-500/20 rounded-lg tracking-widest uppercase transition shrink-0 cursor-pointer"
          id="btn_enable_wide_layout_profile"
        >
          Toggle Device UI
        </button>
      </header>

      {/* Main configuration Body Scroll Viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-h-[580px] text-zinc-300 text-xs">
        
        {/* Dynamic Display User Avatar Banner */}
        <div className="bg-[#121217] p-4 rounded-2xl border border-zinc-800 flex items-center gap-3.5 select-none relative overflow-hidden">
          <div className="w-14 h-14 bg-zinc-900 border-2 border-indigo-500/20 rounded-2xl flex items-center justify-center text-4xl shrink-0 shadow-xl">
            {user.avatar}
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-white text-sm truncate max-w-[125px]">@{user.username}</span>
              {user.verifiedType && (
                <span className="bg-indigo-600 text-white font-bold text-[7.5px] px-1.5 py-0.2 rounded font-mono uppercase tracking-widest">
                  {user.verifiedType.replace('_', ' ')}
                </span>
              )}
            </div>
            <p className="text-[10px] text-zinc-500 font-mono truncate max-w-[140px]">UUID-HASH: {user.id.slice(0, 12).toUpperCase()}...</p>
            <span className="text-[9.5px] text-indigo-400 font-mono font-bold flex items-center gap-0.5 mt-1.5">
              🏆 CO-OP POINTS: {user.gamingScore}
            </span>
          </div>

          {/* QR trigger icon */}
          <button
            onClick={() => setShowQRShare(!showQRShare)}
            className="absolute right-4.5 p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-indigo-400 hover:text-white hover:bg-zinc-800 transition shadow-md cursor-pointer"
            title="Reveal shareable QR code"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic QR Profile Box Popup */}
        {showQRShare && (
          <div className="bg-[#09090b] p-4 border border-indigo-500/30 rounded-2xl space-y-3.5 text-center animate-bounce shadow-2xl relative select-none">
            <span className="text-[8.5px] font-bold text-indigo-400 uppercase tracking-widest font-mono block animate-pulse">QR Identity Scanner Matrix</span>
            
            {/* Draw QR Vector grid visually */}
            <div className="w-32 h-32 bg-white p-2 mx-auto rounded-xl flex flex-col justify-between border border-indigo-500/30 shadow-inner">
              <div className="flex-1 grid grid-cols-4 gap-1 transform rotate-45 select-none">
                <div className="bg-black rounded-sm" />
                <div className="bg-neutral-350" />
                <div className="bg-black rounded-sm" />
                <div className="bg-black" />
                <div className="bg-neutral-350" />
                <div className="bg-black rounded-sm" />
                <div className="bg-black" />
                <div className="bg-neutral-350" />
                <div className="bg-black rounded-sm" />
                <div className="bg-black" />
                <div className="bg-neutral-100" />
                <div className="bg-black" />
                <div className="bg-black" />
                <div className="bg-neutral-100" />
                <div className="bg-black rounded-sm" />
                <div className="bg-black rounded-sm" />
              </div>
            </div>

            <p className="text-[9.5px] text-zinc-400 leading-normal max-w-xs mx-auto font-sans">
              Scan from another Android camera to instantly establish Diffie-Hellman encrypted handshakes without contact listings.
            </p>
          </div>
        )}

        {/* Configuration settings form submission */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="space-y-3.5 bg-[#121217] p-4 border border-zinc-800 rounded-2xl">
            <span className="block text-[8.5px] uppercase font-bold text-zinc-505 text-zinc-500 tracking-widest font-mono">Personal Profile Cards</span>

            <div className="space-y-3">
              <div>
                <label className="block text-[9.5px] text-zinc-400 font-mono mb-1">Display Name</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  className="w-full bg-[#1c1f26] border border-zinc-800 text-white px-3 py-2 text-xs rounded-xl outline-none focus:border-indigo-505 focus:border-indigo-500 transition font-semibold"
                  maxLength={25}
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] text-zinc-400 font-mono mb-1">Bio Description</label>
                <input
                  type="text"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full bg-[#1c1f26] border border-zinc-800 text-white px-3 py-2 text-xs rounded-xl outline-none focus:border-indigo-505 focus:border-indigo-500 transition font-semibold"
                  placeholder="Bio message"
                  maxLength={100}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-[#121217] p-4 border border-zinc-800 rounded-2xl">
            <span className="block text-[8.5px] uppercase font-bold text-zinc-500 tracking-widest font-mono flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              Node Verification Badge
            </span>

            <div className="grid grid-cols-2 gap-1.5">
              {verifiedOptions.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedVerified(opt.id as any)}
                  className={`p-2 rounded-xl text-[9.5px] border cursor-pointer select-none transition ${
                    selectedVerified === opt.id || (opt.id === 'null' && selectedVerified === null)
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300 font-bold'
                      : 'bg-[#1c1f26] border-zinc-800 text-zinc-500 hover:text-zinc-400'
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 bg-[#121217] p-4 border border-zinc-800 rounded-2xl select-none">
            <span className="block text-[8.5px] uppercase font-bold text-zinc-500 tracking-widest font-mono flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              Device Connections and Privacy Controls
            </span>

            <div className="space-y-3 text-[10.5px]">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Presence Visibility</span>
                  <span className="text-[9.5px] text-zinc-500 leading-normal font-mono uppercase">Allow peers to see your active states</span>
                </div>
                <input
                  type="checkbox"
                  checked={showOnline}
                  onChange={e => setShowOnline(e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between border-t border-zinc-850 pt-2.5">
                <div>
                  <span className="font-semibold text-white block">Last Seen Records</span>
                  <span className="text-[9.5px] text-zinc-500 leading-normal font-mono uppercase">Allow checking previous disconnect timestamps</span>
                </div>
                <input
                  type="checkbox"
                  checked={showLastSeen}
                  onChange={e => setShowLastSeen(e.target.checked)}
                  className="w-4 h-4 accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Action button triggers profile saves */}
          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg hover:bg-indigo-500 transition cursor-pointer flex items-center justify-center gap-1.5 shadow-indigo-650/15"
            id="btn_save_profile_settings"
          >
            {saveSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 font-bold" />
                <span>Node Configuration Saved!</span>
              </>
            ) : (
              <>
                <Settings className="w-4 h-4 animate-spin" />
                <span>Save Configuration Changes</span>
              </>
            )}
          </button>

        </form>

        {/* Devices and Session control monitor list */}
        <div className="space-y-2 bg-[#121217] p-4 border border-zinc-800 rounded-2xl select-none">
          <span className="block text-[8.5px] uppercase font-bold text-zinc-500 tracking-widest font-mono flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-indigo-400 animate-bounce" />
            Device & Session logs (Anti-Colusion Secure checking)
          </span>
          <div className="space-y-1.5 text-[10px] font-mono leading-relaxed text-zinc-400">
            <div className="flex justify-between items-center bg-[#1c1f26] p-2 rounded border border-zinc-805">
              <span>This Web Browser Session:</span>
              <span className="text-indigo-400 font-bold uppercase shrink-0">ACTIVE SECTOR • SSL ONLINE</span>
            </div>
            <p className="text-[8.5px] text-zinc-500">
              Only a single session token is generated per unique profile username. LinkUp automatically revokes past sockets if double matches occur.
            </p>
          </div>
        </div>

      </div>

      <footer className="px-4 py-3 border-t border-zinc-850 bg-[#121217] text-[10px] text-zinc-500 text-center font-mono select-none">
        LINKUP SECURITY MATRIX CONTROL SHARD
      </footer>

    </div>
  );
}
