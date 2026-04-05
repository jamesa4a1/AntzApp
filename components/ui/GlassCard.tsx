import { ReactNode } from 'react';
import { View } from 'react-native';

type GlassCardProps = {
  children: ReactNode;
  className?: string;
};

export function GlassCard({ children, className = '' }: GlassCardProps) {
  return (
    <View
      className={`rounded-3xl border border-white/20 bg-white/10 px-4 py-4 shadow-sm shadow-cyan-300/20 ${className}`}>
      {children}
    </View>
  );
}