import { ReactNode } from 'react';
import { View } from 'react-native';

type GlassCardProps = {
  children: ReactNode;
  className?: string;
};

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <View
      className={`rounded-3xl border border-slate-200 bg-white/90 px-4 py-4 shadow-sm shadow-sky-200/60 ${className}`}>
      {children}
    </View>
  );
}