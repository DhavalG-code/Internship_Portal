'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { Job } from '@/types';
import JobCard from '@/components/JobCard';
import { Skeleton } from '@/components/ui';

interface StartupFeedProps {
  search: string;
}

export default function StartupFeed({ search }: StartupFeedProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const qs = useMemo(() => {
    const params = new URLSearchParams();
    params.set('limit', '30');
    if (search) params.set('search', search);
    return params.toString();
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    (async () => {
      try {
        const res = await fetch(`/api/startups?${qs}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = await res.json();
        setJobs(data.jobs ?? []);
      } catch {
        if (!controller.signal.aborted) setJobs([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [qs]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              <Skeleton width={42} height={42} borderRadius="var(--radius-md)" />
              <div style={{ flex: 1 }}>
                <Skeleton width="70%" height="16px" />
                <div style={{ height: 6 }} />
                <Skeleton width="40%" height="14px" />
              </div>
            </div>
            <Skeleton width="100%" height="12px" />
            <div style={{ height: 6 }} />
            <Skeleton width="85%" height="12px" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      {jobs.length > 0 ? (
        jobs.map((job, i) => (
          <JobCard
            key={job.id}
            job={job}
            index={i}
            onReport={() => {}}
          />
        ))
      ) : (
        <div style={{
          padding: 'var(--space-10) var(--space-5)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-surface)',
          color: 'var(--text-tertiary)',
          fontSize: 'var(--text-sm)',
          textAlign: 'center',
        }}>
          No startup matches right now. Try a different search term.
        </div>
      )}
    </div>
  );
}

