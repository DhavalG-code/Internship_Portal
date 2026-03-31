'use client';

import React from 'react';
import { cn } from '@/utils/cn';

/* ---- Badge ---- */
interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, color, variant = 'ghost', size = 'sm', className }: BadgeProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontWeight: 500,
    borderRadius: 'var(--radius-full)',
    whiteSpace: 'nowrap' as const,
    transition: 'all var(--duration-fast) var(--ease-out)',
    lineHeight: 1,
    ...(size === 'sm'
      ? { fontSize: 'var(--text-xs)', padding: '3px 8px' }
      : { fontSize: 'var(--text-sm)', padding: '4px 12px' }),
    ...(variant === 'solid'
      ? {
          backgroundColor: color || 'var(--accent-primary)',
          color: 'white',
        }
      : variant === 'outline'
      ? {
          backgroundColor: 'transparent',
          border: `1px solid ${color || 'var(--border-default)'}`,
          color: color || 'var(--text-secondary)',
        }
      : {
          backgroundColor: color ? `${color}15` : 'var(--bg-hover)',
          color: color || 'var(--text-secondary)',
        }),
  };

  return (
    <span style={baseStyle} className={className}>
      {children}
    </span>
  );
}

/* ---- Button ---- */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  className,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: 500,
    borderRadius: 'var(--radius-md)',
    transition: 'all var(--duration-fast) var(--ease-out)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.5 : 1,
    whiteSpace: 'nowrap' as const,
    position: 'relative' as const,
    overflow: 'hidden' as const,
    ...(size === 'sm'
      ? { fontSize: 'var(--text-xs)', padding: '6px 12px', height: '32px' }
      : size === 'lg'
      ? { fontSize: 'var(--text-base)', padding: '10px 24px', height: '44px' }
      : { fontSize: 'var(--text-sm)', padding: '8px 16px', height: '36px' }),
    ...(variant === 'primary'
      ? {
          background: 'var(--accent-primary)',
          color: 'white',
          boxShadow: '0 1px 2px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        }
      : variant === 'secondary'
      ? {
          background: 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-default)',
        }
      : variant === 'danger'
      ? {
          background: 'rgba(239, 68, 68, 0.1)',
          color: 'var(--error)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
        }
      : {
          background: 'transparent',
          color: 'var(--text-secondary)',
        }),
    ...style,
  };

  return (
    <button style={baseStyle} className={cn('btn', className)} disabled={disabled || loading} {...props}>
      {loading ? (
        <span style={{ width: 14, height: 14, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} />
      ) : icon ? (
        icon
      ) : null}
      {children}
    </button>
  );
}

/* ---- Input ---- */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export function Input({ icon, className, style, ...props }: InputProps) {
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: '36px',
    padding: icon ? '0 12px 0 36px' : '0 12px',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: 'var(--text-sm)',
    transition: 'all var(--duration-fast) var(--ease-out)',
    outline: 'none',
    ...style,
  };

  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: '10px',
    color: 'var(--text-tertiary)',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
  };

  return (
    <div style={containerStyle} className={className}>
      {icon && <span style={iconStyle}>{icon}</span>}
      <input style={inputStyle} {...props} />
    </div>
  );
}

/* ---- Skeleton ---- */
interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  className?: string;
}

export function Skeleton({ width = '100%', height = '16px', borderRadius, className }: SkeletonProps) {
  return (
    <div
      className={cn('skeleton', className)}
      style={{
        width,
        height,
        borderRadius: borderRadius || 'var(--radius-sm)',
      }}
    />
  );
}
