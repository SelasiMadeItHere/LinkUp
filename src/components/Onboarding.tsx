/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState } from 'react';
import { User, Shield, Gamepad, Compass, Globe, Sparkles } from 'lucide-react';

interface OnboardingProps {
  onOnboardComplete: (username: string, displayName: string, avatar: string, bio: string, country: string, interests: string[]) => void;
  isLoading: boolean;
}

const avatars = ['🎮', '🕵️‍♂️', '🎨', '🎵', '🕶️', '⚡', '🚀', '👾', '🔥', '🌸', '🍕', '🐱'];
const availableInterests = ['Gaming', 'Deception', 'Art', 'Melody', 'Logic', 'Chess', 'Anime', 'Cooking', 'Travel', 'Sci-Fi', 'Stickers'];
const countries = ['United Kingdom', 'USA', 'Japan', 'Germany', 'South Korea', 'Singapore', 'Canada', 'Australia'];

export default function Onboarding({ onOnboardComplete, isLoading }: OnboardingProps) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🎮');
  const [bio, setBio] = useState('Hey guys! Active gamer and drawing fan. Ready to play games!');
  const [country, setCountry] = useState('USA');
  const [interests, setInterests] = useState<string[]>(['Gaming', 'Logic']);

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    onOnboardComplete(
      username.trim(),
      displayName.trim() || username.trim(),
      selectedAvatar,
      bio,
      country,
      interests
    );
  };

  return (
    <div className="flex-1 bg-[#0f1115] flex flex-col justify-between overflow-y-auto" id="screen_onboarding">
      
      {/* Decorative Brand Top Banner Header */}
      <div className="px-6 pt-10 pb-6 text-center space-y-2 select-none">
        <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl shadow-[0_0_20px_rgba(99,102,241,0.25)] text-white font-black animate-pulse">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white mt-1 font-sans">
          Link<span className="text-indigo-400">Up</span>
        </h1>
        <p className="text-xs text-zinc-400 max-w-xs mx-auto font-sans">
          Secure E2EE Messaging, Global Connections Selector, and Built-In Real-time Social Party Games.
        </p>
      </div>

      {/* Main Registration Form container */}
      <form onSubmit={handleRegister} className="flex-1 px-6 space-y-5 pb-10 max-w-sm mx-auto w-full">
        
        {/* Username & display name input row */}
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono">
              Unique Username
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-indigo-400 font-mono">@</span>
              <input
                type="text"
                placeholder="super_gamer_99"
                value={username}
                onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                className="w-full bg-[#1c1f26] border border-zinc-800 focus:border-indigo-500 text-zinc-100 placeholder-zinc-650 pl-8 pr-4 py-2.5 rounded-xl text-xs outline-none transition font-semibold"
                required
                maxLength={20}
              />
            </div>
            <p className="text-[9px] text-zinc-500 mt-1">Supports only letters, numbers, and underscores.</p>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono">
              Public Display Name
            </label>
            <input
              type="text"
              placeholder="Neon Player"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full bg-[#1c1f26] border border-zinc-805 focus:border-indigo-500 text-zinc-100 placeholder-zinc-650 px-4 py-2.5 rounded-xl text-xs outline-none transition font-semibold"
              maxLength={25}
            />
          </div>
        </div>

        {/* Dynamic Avatar Picker */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono">
            Choose Your Avatar Emoji
          </label>
          <div className="grid grid-cols-6 gap-2 bg-[#1c1f26]/40 p-3 rounded-xl border border-zinc-800">
            {avatars.map(av => (
              <button
                key={av}
                type="button"
                onClick={() => setSelectedAvatar(av)}
                className={`py-2 text-xl rounded-lg hover:bg-zinc-800 transition cursor-pointer ${
                  selectedAvatar === av ? 'bg-indigo-500/20 shadow-md border border-indigo-500/50 scale-110' : 'border border-transparent'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Country and Bio */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono flex items-center gap-1">
              <Globe className="w-3 h-3 text-indigo-450" />
              Country
            </label>
            <select
              value={country}
              onChange={e => setCountry(e.target.value)}
              className="w-full bg-[#1c1f26] border border-zinc-800 text-zinc-100 p-2 py-2.5 rounded-xl text-xs outline-none cursor-pointer font-semibold"
            >
              {countries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-450" />
              Preset Bio
            </label>
            <input
              type="text"
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="w-full bg-[#1c1f26] border border-zinc-800 text-zinc-100 px-3 py-2.5 rounded-xl text-xs outline-none font-semibold"
              placeholder="Available to chat"
            />
          </div>
        </div>

        {/* Select Interest tags */}
        <div>
          <label className="block text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-1.5 font-mono flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-indigo-455 text-indigo-400" />
            Gaming & Social Interests
          </label>
          <div className="flex flex-wrap gap-1.5 bg-[#1c1f26]/40 p-3 rounded-xl border border-zinc-800 max-h-24 overflow-y-auto">
            {availableInterests.map(interest => (
              <button
                key={interest}
                type="button"
                onClick={() => toggleInterest(interest)}
                className={`px-2 py-1 rounded-full text-[10px] font-semibold tracking-tight transition cursor-pointer ${
                  interests.includes(interest)
                    ? 'bg-indigo-600 text-white shadow-lg font-bold'
                    : 'bg-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="w-full bg-indigo-650 bg-indigo-600 text-white font-bold text-xs py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer mt-2 hover:bg-indigo-500 shadow-indigo-600/10"
          disabled={isLoading}
          id="btn_submit_onboarding"
        >
          <Gamepad className="w-4 h-4" />
          {isLoading ? 'SECURE_LOGIN_INIT...' : 'Connect to LinkUp Global Network'}
        </button>

      </form>

      {/* Subtle brand agreement text */}
      <div className="px-6 py-4 border-t border-zinc-850 text-center text-[10px] text-zinc-600 font-mono">
        SECURE INTEGRATION VERIFIED • END-TO-END DH AES READY
      </div>

    </div>
  );
}
