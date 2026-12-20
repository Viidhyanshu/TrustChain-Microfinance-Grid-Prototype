import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';

export default function AnalyticsPanel({
  allReports,
  onIngestNlp,
  onAnalyzeNlp,
}) {
  const [nlpInput, setNlpInput] = useState('');
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  const loansCount = allReports.filter(
    (r) =>
      r.action === 'REQUEST_LOAN' ||
      r.type === 'loan' ||
      (r.action && r.action.includes('LOAN')) ||
      r.amount
  ).length;

  const borrowersCount = new Set(allReports.map((r) => r.userId || r.user)).size;

  const counts = { public: 0, permissioned: 0, sidechain: 0 };
  allReports.forEach((r) => {
    if (r.layer in counts) {
      counts[r.layer] += 1;
    }
  });

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) {
      chartRef.current.destroy();
    }
    chartRef.current = new Chart(canvasRef.current.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Public', 'Permissioned', 'Sidechain'],
        datasets: [
          {
            label: 'Tx Count',
            data: [counts.public, counts.permissioned, counts.sidechain],
            backgroundColor: ['#1fb6ff', '#24c58b', '#ffcc00'],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
      },
    });
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [counts.public, counts.permissioned, counts.sidechain]);

  const sortedFeed = [...allReports]
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .slice(0, 100);

  return (
    <section className="panel">
      <h3>Unified Feed & Analytics</h3>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <div className="stat" style={{ flex: 1 }}>
          <div className="small">Total Loans</div>
          <div className="big">{loansCount}</div>
        </div>
        <div className="stat" style={{ flex: 1 }}>
          <div className="small">Active Borrowers</div>
          <div className="big">{borrowersCount}</div>
        </div>
      </div>

      <div style={{ height: 220 }}>
        <canvas ref={canvasRef} />
      </div>

      <h4 style={{ marginTop: 12 }}>Unified Feed</h4>
      <div
        id="feed"
        style={{
          maxHeight: 260,
          overflow: 'auto',
          padding: 6,
          background: 'rgba(0,0,0,0.06)',
          borderRadius: 8,
        }}
      >
        {sortedFeed.length === 0 ? (
          <div className="small" style={{ padding: 6 }}>
            No transactions yet. Create a user and submit a loan request or
            ingest NLP notes.
          </div>
        ) : (
          sortedFeed.map((r, idx) => (
            <div
              className="panel"
              key={`${r.id || idx}-${r.ts || idx}`}
              style={{ padding: 8, marginBottom: 8 }}
            >
              <div className="small">
                <b>{r.type || r.action}</b> • {r.userId || r.user || r.from || '—'}{' '}
                • <span className="small">{new Date(r.ts || Date.now()).toLocaleString()}</span>{' '}
                • <span className="chip">{r.layer}</span>
              </div>
              <div style={{ marginTop: 6 }}>
                {r.desc || r.note || JSON.stringify(r.data || '')}
              </div>
              {r.media && r.media.length > 0 && (
                <div className="feed-media">
                  {r.media.map((m, mIdx) => {
                    if (m.type.startsWith('image')) {
                      return <img key={mIdx} src={m.url} alt="" />;
                    }
                    if (m.type.startsWith('video')) {
                      return <video key={mIdx} src={m.url} controls />;
                    }
                    return null;
                  })}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <h4 style={{ marginTop: 12 }}>NLP: Detect Risk Keywords</h4>
      <textarea
        rows={4}
        placeholder="Paste example social/field notes one per line"
        value={nlpInput}
        onChange={(e) => setNlpInput(e.target.value)}
        style={{
          width: '100%',
          background: 'transparent',
          color: 'var(--text)',
          border: '1px solid rgba(255,255,255,0.03)',
          borderRadius: 8,
          padding: 8,
        }}
      />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button
          className="btn secondary"
          onClick={() => onIngestNlp(nlpInput)}
        >
          Ingest
        </button>
        <button className="btn" onClick={() => onAnalyzeNlp(nlpInput)}>
          Analyze
        </button>
      </div>
    </section>
  );
}
