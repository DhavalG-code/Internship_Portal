'use client';

import React from 'react';

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>
  </svg>
);

const LogoIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#logoGradH)" />
    <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="logoGradH" x1="2" y1="2" x2="22" y2="22">
        <stop stopColor="#8b5cf6" />
        <stop offset="1" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
  </svg>
);

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header
      id="header"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--header-height)',
        background: 'rgba(5, 5, 7, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'none',
        alignItems: 'center',
        padding: '0 var(--space-4)',
        gap: 'var(--space-3)',
        zIndex: 30,
      }}
    >
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 36,
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-secondary)',
          transition: 'all var(--duration-fast)',
        }}
      >
        <MenuIcon />
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <LogoIcon />
        <span style={{
          fontSize: 'var(--text-sm)',
          fontWeight: 700,
          color: 'var(--text-primary)',
        }}>
          Elite Intern
        </span>
      </div>

      <div style={{
        marginLeft: 'auto',
        width: 28,
        height: 28,
        borderRadius: 'var(--radius-full)',
        background: 'var(--accent-gradient)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '10px',
        fontWeight: 700,
        color: 'white',
      }}>
        BP
      </div>

      <style>{`
        @media (max-width: 768px) {
          #header { display: flex !important; }
        }
      `}</style>
    </header>
  );
}
