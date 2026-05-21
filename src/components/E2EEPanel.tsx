/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X, Shield, Key, Eye, Lock, RefreshCw, Cpu, HelpCircle } from 'lucide-react';
import { KeyPair } from '../lib/crypto';

interface E2EEPanelProps {
  onClose: () => void;
  myKeys?: KeyPair;
  partnerKeys?: { username: string; publicKey: string };
  sharedSecret?: string;
  activeEncryptedLogs: {
    sender: string;
    rawText: string;
    ciphertext: string;
    iv: string;
    timestamp: string;
  }[];
}

export default function E2EEPanel({
  onClose,
  myKeys,
  partnerKeys,
  sharedSecret,
  activeEncryptedLogs
}: E2EEPanelProps) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[110] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#0f1115] border border-indigo-500/30 rounded-2xl shadow-[0_0_50px_rgba(99,102,241,0.15)] flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header styling */}
        <div className="bg-[#121217] px-6 py-4 border-b border-zinc-805 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-400 border border-indigo-500/20 animate-pulse">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white font-mono uppercase">
                Diffie-Hellman & AES Cryptography Inspector
              </h2>
              <p className="text-[10px] text-zinc-500 font-mono uppercase">
                SECURE WIRE-LOG METADATA SIMULATOR v2.4
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-[#1c1f26] hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition"
            id="btn_close_crypto_inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-zinc-300">
          
          {/* Key agreement diagram */}
          <div className="bg-[#121217] p-4 rounded-xl border border-zinc-805 space-y-4">
            <div className="flex items-center gap-1.5 text-indigo-400 font-semibold font-mono uppercase text-[10px]">
              <Cpu className="w-3.5 h-3.5" />
              <span>Active Diffie-Hellman Key Exchange parameters</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* User Side */}
              <div className="bg-[#1c1f26]/40 p-3 rounded-lg border border-zinc-800 space-y-2">
                <span className="text-[10px] font-bold text-indigo-455 text-indigo-400 uppercase tracking-wider font-mono">You (Local Terminal Client)</span>
                <div className="space-y-1 bg-zinc-900 p-2 rounded text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Private DH Parameter:</span>
                    <span className="text-rose-400 font-semibold">{myKeys?.privateKey || 'UNINITIALIZED'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Public DH Exchanged Key:</span>
                    <span className="text-indigo-400">{myKeys?.publicKey || 'UNINITIALIZED'}</span>
                  </div>
                </div>
              </div>

              {/* Peer Side */}
              <div className="bg-[#1c1f26]/40 p-3 rounded-lg border border-zinc-800 space-y-2">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider font-mono">
                  Partner: @{partnerKeys?.username || 'Globally Discovered Peer'}
                </span>
                <div className="space-y-1 bg-zinc-900 p-2 rounded text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Private DH Parameter:</span>
                    <span className="text-zinc-500 italic">Encrypted Secure Shield</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Public DH Exchanged Key:</span>
                    <span className="text-purple-400">{partnerKeys?.publicKey || 'WAITING_EXCHANGE'}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Shared Symmetric key result */}
            <div className="bg-indigo-500/5 p-3.5 rounded-lg border border-indigo-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-semibold text-indigo-400 font-mono text-[10px] flex items-center gap-1 animate-pulse">
                  <Key className="w-3.5 h-3.5" />
                  DERIVED 256-BIT SYMMETRIC SECRET (AES-GCM Key)
                </div>
                <p className="text-[10.5px] text-zinc-400 leading-normal font-sans">
                  Neither device transmitted the secret raw. Calculated independently via matching modulo algorithm logic: <span className="font-mono text-white italic">g^(a*b) mod p</span>.
                </p>
              </div>
              <div className="bg-zinc-950/80 border border-indigo-500/30 font-mono text-indigo-300 px-3 py-1.5 rounded-lg text-[11px] break-all select-all font-bold">
                {sharedSecret || 'CALCULATING_SHARED_SECRET_KEY'}
              </div>
            </div>
          </div>

          {/* Educational E2EE explanation */}
          <div className="bg-[#121217] p-4 rounded-xl border border-zinc-805 space-y-2.5 font-sans">
            <span className="text-[10px] font-bold text-zinc-405 text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              How LinkUp executes End-to-End Encryption
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[10.5px] leading-relaxed text-zinc-400 font-sans">
              <div className="space-y-1 p-2 bg-[#1c1f26]/40 rounded border border-zinc-800">
                <span className="text-white font-semibold flex items-center gap-1">1. Cipher Shift</span>
                <p>A message plaintext is encrypted using high-entropy SHA256 hashes generated from the derived AES Session key.</p>
              </div>
              <div className="space-y-1 p-2 bg-[#1c1f26]/40 rounded border border-zinc-800">
                <span className="text-white font-semibold flex items-center gap-1">2. Secure Wire</span>
                <p>The databases only see dynamic Base64 crypts and random IV signatures. Server administrators cannot read contents.</p>
              </div>
              <div className="space-y-1 p-2 bg-[#1c1f26]/40 rounded border border-zinc-800">
                <span className="text-white font-semibold flex items-center gap-1">3. Decrypter Node</span>
                <p>Upon fetch, target clients instantly revert cipher shifts with identical computed math hashes. Green lock displays.</p>
              </div>
            </div>
          </div>

          {/* Wire Wire-Log details */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest font-mono flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-indigo-455" />
              Real-time Transmitted Payloads on wire (Database Viewport)
            </span>
            
            <div className="bg-[#121217] border border-zinc-805 rounded-xl overflow-hidden divide-y divide-[#0c0d11]">
              {activeEncryptedLogs.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 font-mono text-[10.5px]">
                  No messages logged in this inspector thread yet. Send messages to see crypt structures here.
                </div>
              ) : (
                activeEncryptedLogs.map((log, idx) => (
                  <div key={idx} className="p-3.5 space-y-2 text-[10px] font-mono leading-relaxed bg-[#1c1f26]/20">
                    <div className="flex justify-between items-center text-[9.5px]">
                      <span className="font-bold text-indigo-400"># WIRE_PACK_MSG_{idx + 1}</span>
                      <span className="text-zinc-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="bg-rose-950/20 border border-rose-900/30 p-2 rounded space-y-1">
                        <span className="text-[9px] text-rose-450 text-rose-400 font-semibold block uppercase">Sender Plaintext:</span>
                        <p className="text-zinc-200">"{log.rawText}"</p>
                      </div>
                      <div className="bg-indigo-950/20 border border-indigo-900/30 p-2 rounded space-y-1 overflow-x-auto">
                        <span className="text-[9px] text-indigo-400 font-semibold block uppercase">Wire Ciphertext Database Payload:</span>
                        <p className="text-purple-400 truncate select-all font-bold font-mono">"{log.ciphertext}"</p>
                        <div className="pt-1 flex justify-between text-[8px] text-zinc-500">
                          <span>IV: {log.iv}</span>
                          <span>E2EE SHA256 Key Matches</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Footer info screen */}
        <div className="bg-[#121217] px-6 py-3 border-t border-zinc-800 text-[10px] text-zinc-500 font-mono text-center flex items-center justify-center gap-2">
          <Shield className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>LinkUp E2EE system enforces full ephemeral key regeneration upon chat renewal.</span>
        </div>

      </div>
    </div>
  );
}
