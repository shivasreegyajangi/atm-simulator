'use client';

import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, LogOut, Clock, ShieldCheck } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface ScreenHeaderProps {
  isLoggedIn: boolean;
  holderName?: string;
  onLogout?: () => void;
  sessionRemainingSeconds?: number;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  isLoggedIn,
  holderName,
  onLogout,
  sessionRemainingSeconds,
}) => {
  const [time, setTime] = useState<string>('');
  const [isMuted, setIsMuted] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSound = () => {
    sounds.isMuted = !sounds.isMuted;
    setIsMuted(sounds.isMuted);
    if (!sounds.isMuted) {
      sounds.playKeypadBeep();
    }
  };

  const formatSeconds = (sec?: number) => {
    if (sec === undefined || sec === null) return '--:--';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <header className="bg-slate-950/95 border-b border-slate-800 text-slate-200 px-3 py-2 flex items-center justify-between select-none text-xs backdrop-blur-md">
      {/* Center Status Indicators */}
      <div className="flex-1 flex items-center justify-center">
        <div className="hidden sm:flex items-center gap-3 bg-slate-900/90 px-3 py-1 rounded-full border border-slate-800">
        <div className="flex items-center gap-1 text-[11px] text-slate-300 font-mono">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          <span>{time || '23:59:00'}</span>
        </div>

        <span className="text-slate-600">|</span>

        <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>TERMINAL #7824 (ENCRYPTED)</span>
        </div>

        {isLoggedIn && sessionRemainingSeconds !== undefined && (
          <>
            <span className="text-slate-600">|</span>
            <div
              className={`flex items-center gap-1 text-[10px] font-mono font-bold ${
                sessionRemainingSeconds <= 30 ? 'text-rose-400 animate-pulse' : 'text-amber-400'
              }`}
              title="Inactivity Timeout"
            >
              <span>TIMEOUT: {formatSeconds(sessionRemainingSeconds)}</span>
            </div>
          </>
        )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        {/* Sound Toggle */}
        <button
          type="button"
          onClick={toggleSound}
          className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
          title={isMuted ? 'Unmute ATM Audio' : 'Mute ATM Audio'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>

        {/* Logout / Eject button if logged in */}
        {isLoggedIn && onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs border border-rose-400/50 shadow transition-colors"
            title="Eject Card and End Session"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Eject</span>
          </button>
        )}
      </div>
    </header>
  );
};
