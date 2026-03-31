'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Job, FilterState } from '@/types';
import JobCard from '@/components/JobCard';
import ReportModal from '@/components/ReportModal';
import { Skeleton } from '@/components/ui';

const PAGE_SIZE = 12;

interface JobFeedProps {
  filters: FilterState;
}

export default function JobFeed({ filters }: JobFeedProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [reportingJobId, setReportingJobId] = useState<string | null>(null);
  const [reportedJobs, setReportedJobs] = useState<Set<string>>(new Set());

  // Build query string from filters
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', '1');
    params.set('limit', String(PAGE_SIZE));
    if (filters.sectors.length > 0) {
      params.set('sector', filters.sectors.join(','));
    }
    if (filters.sources.length > 0) {
      params.set('source', filters.sources.join(','));
    }
    if (filters.search) {
      params.set('search', filters.search);
    }
    return params.toString();
  }, [filters]);

  // Fetch jobs when filters change
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPage(1);

    (async () => {
      try {
        const res = await fetch(`/api/internships?${queryString}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = await res.json();
        setJobs(data.jobs ?? []);
        setTotal(data.total ?? 0);
        setHasMore(data.hasMore ?? false);
      } catch {
        if (!controller.signal.aborted) {
          setJobs([]);
          setTotal(0);
          setHasMore(false);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => {
      controller.abort();
    };
  }, [queryString]);

  // Load more pages
  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;

    const params = new URLSearchParams();
    params.set('page', String(nextPage));
    params.set('limit', String(PAGE_SIZE));
    if (filters.sectors.length > 0) {
      params.set('sector', filters.sectors.join(','));
    }
    if (filters.sources.length > 0) {
      params.set('source', filters.sources.join(','));
    }
    if (filters.search) {
      params.set('search', filters.search);
    }

    fetch(`/api/internships?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setJobs((prev) => [...prev, ...(data.jobs ?? [])]);
        setHasMore(data.hasMore ?? false);
        setPage(nextPage);
        setLoadingMore(false);
      })
      .catch(() => {
        setLoadingMore(false);
      });
  }, [loadingMore, hasMore, page, filters]);

  // Infinite scroll observer
  const observerRef = React.useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      if (!node || !hasMore) return;
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) loadMore();
        },
        { rootMargin: '200px' }
      );
      observerRef.current.observe(node);
    },
    [hasMore, loadMore]
  );

  const handleReport = (jobId: string) => {
    setReportingJobId(jobId);
  };

  const confirmReport = async () => {
    if (reportingJobId) {
      try {
        await fetch(`/api/jobs/${reportingJobId}/report`, { method: 'POST' });
        setReportedJobs((prev) => new Set(prev).add(reportingJobId));
      } catch {
        // Silently handle errors
      }
    }
    setReportingJobId(null);
  };

  const reportingJob = jobs.find((j) => j.id === reportingJobId);

  // Loading skeleton
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div style={{ padding: '0 var(--space-1)', marginBottom: 'var(--space-1)' }}>
          <Skeleton width="120px" height="14px" />
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            border: '1px solid var(--border-subtle)',
            animation: 'fadeIn 400ms var(--ease-out)',
            animationDelay: `${i * 80}ms`,
            animationFillMode: 'both',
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
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {/* Results count */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 var(--space-1)',
          marginBottom: 'var(--space-1)',
        }}>
          <span style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--text-tertiary)',
          }}>
            {total} {total === 1 ? 'opportunity' : 'opportunities'}
          </span>
        </div>

        {/* Job list */}
        {jobs.length > 0 ? (
          jobs.map((job, i) => (
            <JobCard
              key={job.id}
              job={job}
              index={i}
              onReport={handleReport}
            />
          ))
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-16) var(--space-6)',
            textAlign: 'center',
            animation: 'fadeIn 400ms var(--ease-out)',
          }}>
            <div style={{
              width: 64,
              height: 64,
              borderRadius: 'var(--radius-xl)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 'var(--space-4)',
              fontSize: '28px',
            }}>
              🔍
            </div>
            <h3 style={{
              fontSize: 'var(--text-lg)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: 'var(--space-2)',
            }}>
              No opportunities found
            </h3>
            <p style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-tertiary)',
              maxWidth: 320,
            }}>
              Try adjusting your filters or search query to discover more opportunities.
            </p>
          </div>
        )}

        {/* Sentinel for infinite scroll */}
        {hasMore && (
          <div ref={sentinelRef} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 'var(--space-4) 0' }}>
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
        )}
      </div>

      {/* Report modal */}
      {reportingJobId && reportingJob && (
        <ReportModal
          job={reportingJob}
          alreadyReported={reportedJobs.has(reportingJobId)}
          onConfirm={confirmReport}
          onClose={() => setReportingJobId(null)}
        />
      )}
    </>
  );
}
