'use client';

import React from 'react';
import { Job } from '@/types';
import { Button } from '@/components/ui';

interface ReportModalProps {
  job: Job;
  alreadyReported: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ReportModal({ job, alreadyReported, onConfirm, onClose }: ReportModalProps) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        animation: 'fadeIn 200ms var(--ease-out)',
        padding: 'var(--space-4)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
          maxWidth: 400,
          width: '100%',
          animation: 'scaleIn 250ms var(--ease-out)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Icon */}
        <div style={{
          width: 48,
          height: 48,
          borderRadius: 'var(--radius-lg)',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 'var(--space-4)',
          fontSize: '20px',
        }}>
          🚩
        </div>

        <h3 style={{
          fontSize: 'var(--text-lg)',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: 'var(--space-2)',
        }}>
          Report Dead Link
        </h3>

        {alreadyReported ? (
          <p style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: 'var(--space-6)',
          }}>
            You&apos;ve already reported this listing. Thanks for helping keep the feed clean!
          </p>
        ) : (
          <p style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: 'var(--space-6)',
          }}>
            Report <strong style={{ color: 'var(--text-primary)' }}>{job.title}</strong> at{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{job.company}</strong> as a dead or broken link?
            Listings with 3+ reports are automatically hidden.
          </p>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          {!alreadyReported && (
            <Button variant="danger" onClick={onConfirm}>
              Report Link
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
