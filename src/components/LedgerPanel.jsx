import React from 'react';

export default function LedgerPanel({
  activeLayer,
  layerData,
  onProduceBlock,
  onVerifyZk,
  onContractAction,
}) {
  const blocks = [...(layerData.blocks || [])].reverse().slice(0, 10);
  const lastBlockIndex =
    layerData.blocks && layerData.blocks.length > 0
      ? layerData.blocks[layerData.blocks.length - 1].index
      : '—';

  const allTxs = (layerData.blocks || [])
    .flatMap((b) => b.txs || [])
    .concat(layerData.pending || []);

  const loanRequests = allTxs
    .filter((t) => t.action === 'REQUEST_LOAN' || t.type === 'loan' || t.amount)
    .slice(-6)
    .reverse();

  return (
    <main className="panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h3>Layer Ledger & Smart Contract</h3>
        <div className="small">
          Active Layer: <b>{activeLayer}</b> · Last Block: <b>{lastBlockIndex}</b>
        </div>
      </div>

      <div id="ledger" className="panel" style={{ marginTop: 8 }}>
        {blocks.length === 0 ? (
          <div className="small">
            No blocks yet on {activeLayer} layer. Mine a block to commit pending
            transactions.
          </div>
        ) : (
          blocks.map((b) => (
            <div className="row" key={`${activeLayer}-block-${b.index}`}>
              <div>
                <div style={{ fontWeight: 700 }}>Block #{b.index}</div>
                <div className="small">{new Date(b.ts).toLocaleString()}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="small">{b.txs.length} tx</div>
                <div className="small">hash:{String(b.hash).slice(0, 8)}…</div>
              </div>
            </div>
          ))
        )}
      </div>

      <div
        style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}
      >
        <button className="btn" onClick={onProduceBlock}>
          Produce Block
        </button>
        <button className="btn secondary" onClick={onVerifyZk}>
          Verify
        </button>
      </div>

      <h3 style={{ marginTop: 18 }}>Smart Contract (Loan)</h3>
      <div className="small">
        Contract state machine: REQUEST → APPROVED → DISBURSED → REPAY → CLOSED
      </div>

      <div style={{ marginTop: 8 }}>
        {loanRequests.length === 0 ? (
          <div className="small">No contracts yet on this layer.</div>
        ) : (
          loanRequests.map((l) => {
            const loanKey = l.id || l.txId || l.userId;
            return (
              <div
                className="panel"
                key={`${loanKey}-${l.ts}`}
                style={{ padding: 8, marginBottom: 8 }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <div>
                    <b>Loan {l.id || l.userId}</b> • {l.userId || '—'}
                  </div>
                  <div className="small">
                    {l.state || l.action || 'REQUESTED'}
                  </div>
                </div>
                <div className="small">
                  {l.amount ? `₹${l.amount} • ${l.tenure || ''} months` : ''}
                </div>
                <div className="small">{l.purpose || l.desc || ''}</div>
                <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                  <button
                    className="btn secondary"
                    onClick={() => onContractAction(loanKey, 'APPROVE')}
                  >
                    Approve
                  </button>
                  <button
                    className="btn secondary"
                    onClick={() => onContractAction(loanKey, 'DISBURSE')}
                  >
                    Disburse
                  </button>
                  <button
                    className="btn secondary"
                    onClick={() =>
                      onContractAction(loanKey, 'REPAY', {
                        amount: Math.round((l.amount || 1000) / 4),
                      })
                    }
                  >
                    Mark Repay
                  </button>
                  <button
                    className="btn"
                    onClick={() => onContractAction(loanKey, 'CLOSE')}
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </main>
  );
}
