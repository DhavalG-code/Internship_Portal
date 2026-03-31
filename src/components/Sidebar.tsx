'use client';

import React from 'react';
import Link from 'next/link';
import { FilterState } from '@/types';
import FilterBar from '@/components/FilterBar';

const LogoIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#logoGrad)" />
    <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="logoGrad" x1="2" y1="2" x2="22" y2="22">
        <stop stopColor="#8b5cf6" />
        <stop offset="1" stopColor="#06b6d4" />
      </linearGradient>
    </defs>
  </svg>
);

const BriefcaseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
  </svg>
);

const LogOutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

interface SidebarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ filters, onFilterChange, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 40,
            display: 'none',
          }}
          className="sidebar-overlay"
        />
      )}

      <aside
        id="sidebar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: 'var(--sidebar-width)',
          background: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          transition: 'transform var(--duration-normal) var(--ease-out)',
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        {/* Logo */}
        <div style={{
          padding: 'var(--space-5) var(--space-5)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          borderBottom: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}>
          <LogoIcon />
          <div>
            <h1 style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1.2,
            }}>
              Elite Intern
            </h1>
            <span style={{
              fontSize: '10px',
              color: 'var(--text-tertiary)',
              fontWeight: 500,
              letterSpacing: '0.05em',
            }}>
              BITS PILANI · BETA
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: 'var(--space-3) var(--space-3)', flexShrink: 0 }}>
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-sm)',
              fontWeight: 500,
              color: 'var(--text-primary)',
              background: 'var(--bg-hover)',
              transition: 'all var(--duration-fast) var(--ease-out)',
            }}
          >
            <BriefcaseIcon />
            Opportunities
          </Link>
        </nav>

        {/* Divider */}
        <div style={{
          height: 1,
          background: 'var(--border-subtle)',
          margin: '0 var(--space-4)',
          flexShrink: 0,
        }} />

        {/* Filters */}
        <div style={{
          padding: 'var(--space-4) var(--space-4)',
          flex: 1,
          overflowY: 'auto',
        }}>
          <FilterBar filters={filters} onChange={onFilterChange} />
        </div>

        {/* User section */}
        <div style={{
          padding: 'var(--space-4)',
          borderTop: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-full)',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 'var(--text-xs)',
              fontWeight: 700,
              color: 'white',
              flexShrink: 0,
            }}>
              BP
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                Beta User
              </p>
              <p style={{
                fontSize: '10px',
                color: 'var(--text-tertiary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                @pilani.bits-pilani.ac.in
              </p>
            </div>
            <button
              title="Sign out"
              aria-label="Sign Out"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-tertiary)',
                transition: 'all var(--duration-fast)',
              }}
            >
              <LogOutIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar styles */}
      <style>{`
        @media (max-width: 768px) {
          #sidebar {
            transform: ${isOpen ? 'translateX(0)' : 'translateX(-100%)'};
            width: 280px;
          }
          .sidebar-overlay {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
}
