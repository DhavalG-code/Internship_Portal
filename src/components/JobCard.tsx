'use client';

import React, { useState } from 'react';
import { Job, SECTOR_LABELS, SECTOR_COLORS, SOURCE_LABELS, SOURCE_COLORS } from '@/types';
import { Badge, Button } from '@/components/ui';
import { timeAgo } from '@/utils/time';

/* ---- SVG Icons ---- */
const MapPinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);

const ExternalLinkIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);

const FlagIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>
  </svg>
);

const WifiIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>
  </svg>
);

interface JobCardProps {
  job: Job;
  index: number;
  onReport: (jobId: string) => void;
}

export default function JobCard({ job, index, onReport }: JobCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const initials = job.company
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sectorColor = SECTOR_COLORS[job.sector];

  return (
    <article
      id={`job-card-${job.id}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? 'var(--bg-hover)' : 'var(--bg-surface)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: `1px solid ${isHovered ? 'var(--border-strong)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)',
        transition: 'all var(--duration-normal) var(--ease-out)',
        animation: `fadeInUp ${300 + index * 50}ms var(--ease-out) both`,
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: isHovered ? 'var(--shadow-glow)' : 'none',
      }}
    >
      {/* Accent top border */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: sectorColor,
        opacity: isHovered ? 0.8 : 0.3,
        transition: 'opacity var(--duration-normal) var(--ease-out)',
      }} />

      {/* Header: Avatar + Company + Meta */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
        {/* Company Avatar */}
        <div style={{
          width: 42,
          height: 42,
          borderRadius: 'var(--radius-md)',
          background: `linear-gradient(135deg, ${sectorColor}30, ${sectorColor}10)`,
          border: `1px solid ${sectorColor}30`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 'var(--text-xs)',
          fontWeight: 700,
          color: sectorColor,
          flexShrink: 0,
          letterSpacing: '0.5px',
        }}>
          {initials}
        </div>

        {/* Title + Company */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: 'var(--text-base)',
            fontWeight: 600,
            lineHeight: 1.3,
            color: 'var(--text-primary)',
            marginBottom: '2px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical' as const,
          }}>
            {job.title}
          </h3>
          <p style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            fontWeight: 500,
          }}>
            {job.company}
          </p>
        </div>

        {/* Time */}
        <span style={{
          fontSize: 'var(--text-xs)',
          color: 'var(--text-tertiary)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          flexShrink: 0,
          marginTop: '2px',
        }}>
          <ClockIcon />
          {timeAgo(job.posted_at)}
        </span>
      </div>

      {/* Description */}
      {job.description && (
        <p style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-tertiary)',
          lineHeight: 1.5,
          marginBottom: 'var(--space-3)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical' as const,
        }}>
          {job.description}
        </p>
      )}

      {/* Tags Row */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-2)',
        marginBottom: 'var(--space-4)',
        alignItems: 'center',
      }}>
        <Badge color={sectorColor}>
          {SECTOR_LABELS[job.sector]}
        </Badge>

        <Badge color={SOURCE_COLORS[job.source]} variant="outline">
          {SOURCE_LABELS[job.source]}
        </Badge>

        {job.is_remote && (
          <Badge color="#10b981">
            <WifiIcon /> Remote
          </Badge>
        )}

        {job.tags.includes('yc') && (
          <Badge color="#ff6600" variant="solid" size="sm">
            YC
          </Badge>
        )}

        {job.stipend && (
          <span style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--success)',
            fontWeight: 600,
            marginLeft: 'auto',
          }}>
            {job.stipend}
          </span>
        )}
      </div>

      {/* Footer: Location + Actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--space-3)',
      }}>
        {/* Location */}
        {job.location && (
          <span style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--text-tertiary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}>
            <MapPinIcon />
            {job.location}
          </span>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginLeft: 'auto' }}>
          <button
            onClick={() => onReport(job.id)}
            title="Report dead link"
            aria-label="Report dead link"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-tertiary)',
              transition: 'all var(--duration-fast) var(--ease-out)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
              e.currentTarget.style.color = 'var(--error)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-tertiary)';
            }}
          >
            <FlagIcon />
          </button>

          {job.source === 'linkedin' && job.source_url && (
            <a
              href={job.source_url}
              target="_blank"
              rel="noopener noreferrer"
              id={`linkedin-btn-${job.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'transparent',
                color: 'var(--text-secondary)',
                transition: 'all var(--duration-fast) var(--ease-out)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                border: '1px solid var(--border-subtle)',
              }}
              title="View on LinkedIn"
              aria-label="View on LinkedIn"
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.background = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              LinkedIn <ExternalLinkIcon />
            </a>
          )}

          <a
            href={job.apply_url}
            target="_blank"
            rel="noopener noreferrer"
            id={`apply-btn-${job.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              background: isHovered ? 'var(--accent-primary)' : 'var(--bg-active)',
              color: isHovered ? 'white' : 'var(--text-secondary)',
              transition: 'all var(--duration-fast) var(--ease-out)',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            Apply Now <ExternalLinkIcon />
          </a>
        </div>
      </div>
    </article>
  );
}
