"use client"

import React, { useState, useEffect } from 'react';
import { getPersonalizedSafetyTips } from '@/ai/flows/personalized-safety-tips-flow';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function SafetyTips({ situation = "walking home late at night" }: { situation?: string }) {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTips = async () => {
    setLoading(true);
    try {
      const result = await getPersonalizedSafetyTips({
        situation,
        preferences: "General safety for women in urban areas"
      });
      setTips(result.tips);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  return (
    <Card className="glass mt-6">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-primary">
          <Sparkles className="w-4 h-4" />
          AI Safety Assistant
        </CardTitle>
        <button 
          onClick={fetchTips} 
          disabled={loading}
          className="text-[10px] uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
        >
          Refresh
        </button>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[95%]" />
          </div>
        ) : (
          tips.map((tip, i) => (
            <div key={i} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
              <span className="text-primary font-bold">{i + 1}.</span>
              <p>{tip}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
