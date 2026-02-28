"use client"

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SOSButtonProps {
  onClick: () => void;
}

export function SOSButton({ onClick }: SOSButtonProps) {
  return (
    <div className="flex flex-col items-center py-8">
      <div className="relative w-[200px] h-[200px] flex items-center justify-center">
        {/* Ripples */}
        <div className="absolute inset-0 rounded-full border-2 border-destructive/20 animate-ripple"></div>
        <div className="absolute inset-0 rounded-full border-2 border-destructive/20 animate-ripple delay-1000 scale-110"></div>
        
        <button
          onClick={onClick}
          className={cn(
            "relative z-10 w-[148px] h-[148px] rounded-full",
            "bg-gradient-to-br from-[#e53e3e] to-[#c53030]",
            "flex flex-col items-center justify-center gap-2",
            "shadow-[0_0_40px_rgba(229,62,62,0.45),0_8px_32px_rgba(0,0,0,0.5)]",
            "active:scale-95 transition-all duration-150 group"
          )}
        >
          <ShieldAlert className="w-10 h-10 text-white group-active:scale-90 transition-transform" />
          <span className="text-white font-headline text-2xl font-extrabold tracking-widest">SOS</span>
        </button>
      </div>
      <p className="text-muted-foreground text-xs text-center max-w-[220px] mt-4 leading-relaxed">
        Press to instantly alert all trusted contacts with your live location
      </p>
    </div>
  );
}
