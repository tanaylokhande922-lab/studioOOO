"use client"

import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FakeCallOverlayProps {
  onClose: () => void;
}

export function FakeCallOverlay({ onClose }: FakeCallOverlayProps) {
  const [status, setStatus] = useState<'incoming' | 'connected'>('incoming');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'connected') {
      timer = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60).toString().padStart(2, '0');
    const secs = (s % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-[#1a0030] to-[#0a0018] flex flex-col items-center justify-between py-20 px-10 animate-in fade-in slide-in-from-bottom-10">
      <div className="text-center space-y-4">
        <div className={cn(
          "w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl shadow-2xl mx-auto",
          status === 'incoming' && "animate-bounce"
        )}>
          👩
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-bold font-headline">Mom</h2>
          <p className="text-muted-foreground">
            {status === 'incoming' ? 'Incoming call...' : `Connected • ${formatTime(seconds)}`}
          </p>
          <p className="text-sm text-muted-foreground">+91 98765 43210</p>
        </div>
      </div>

      <div className="flex gap-12 items-center w-full justify-center">
        <button
          onClick={onClose}
          className="w-16 h-16 rounded-full bg-destructive flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform"
        >
          <PhoneOff size={28} />
        </button>
        {status === 'incoming' && (
          <button
            onClick={() => setStatus('connected')}
            className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform"
          >
            <Phone size={28} />
          </button>
        )}
      </div>
    </div>
  );
}
