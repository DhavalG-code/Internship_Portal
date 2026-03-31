'use client';

import React, { useState } from 'react';
import { FilterState } from '@/types';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import JobFeed from '@/components/JobFeed';
import FilterBar from '@/components/FilterBar';
import StartupFeed from '@/components/StartupFeed';

export default function FeedPage() {
  const [filters, setFilters] = useState<FilterState>({
    sectors: [],
    sources: [],
    search: '',
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tab, setTab] = useState<'top' | 'startups'>('top');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-root)' }}>
      {/* Sidebar - desktop */}
      <Sidebar
        filters={filters}
        onFilterChange={setFilters}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Header - mobile */}
      <Header onMenuClick={() => setSidebarOpen(true)} />

      {/* Main content */}
      <main
        style={{
          marginLeft: 'var(--sidebar-width)',
          minHeight: '100vh',
          transition: 'margin-left var(--duration-normal) var(--ease-out)',
        }}
      >
        {/* Hero banner */}
        <div style={{
          position: 'relative',
          padding: 'var(--space-10) var(--space-6) var(--space-6)',
          borderBottom: '1px solid var(--border-subtle)',
          overflow: 'hidden',
        }}>
          {/* Subtle glow */}
          <div style={{
            position: 'absolute',
            top: '-40%',
            right: '-10%',
            width: '40vw',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
            filter: 'blur(60px)',
            pointerEvents: 'none',
          }} />

          <div style={{
            position: 'relative',
            maxWidth: 720,
            margin: '0 auto',
          }}>
            <h1 style={{
              fontSize: 'var(--text-2xl)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              marginBottom: 'var(--space-2)',
            }}>
              <span className="gradient-text">Discover elite opportunities</span>
            </h1>
            <p style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-tertiary)',
              maxWidth: 480,
            }}>
              Curated internships from top companies and high-signal startups. No spam, no noise — just the roles that matter.
            </p>

            {/* Tabs */}
            <div style={{
              marginTop: 'var(--space-4)',
              display: 'flex',
              gap: 'var(--space-2)',
              alignItems: 'center',
            }}>
              <button
                onClick={() => setTab('top')}
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: tab === 'top' ? 'var(--bg-hover)' : 'transparent',
                  color: tab === 'top' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Top companies
              </button>
              <button
                onClick={() => setTab('startups')}
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  background: tab === 'startups' ? 'var(--bg-hover)' : 'transparent',
                  color: tab === 'startups' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Startups
              </button>
              <span style={{
                marginLeft: 'auto',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-tertiary)',
              }}>
                Startups tab pulls live links from Greenhouse, Lever, Wellfound, Hacker News, and LinkedIn search.
              </span>
            </div>
          </div>
        </div>

        {/* Mobile filter bar */}
        <div className="mobile-filter-bar" style={{
          display: 'none',
          padding: 'var(--space-4) var(--space-4)',
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {/* Feed */}
        <div style={{
          maxWidth: 720,
          margin: '0 auto',
          padding: 'var(--space-4) var(--space-4) var(--space-12)',
        }}>
          {tab === 'top' ? (
            <JobFeed filters={filters} />
          ) : (
            <StartupFeed search={filters.search} />
          )}
        </div>
      </main>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          main {
            margin-left: 0 !important;
            padding-top: var(--header-height) !important;
          }
          .mobile-filter-bar {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}
