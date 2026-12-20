import React, { useState } from 'react';

export default function Sidebar({
  currentUser,
  trustScore,
  pendingCount,
  onCreateUser,
  onBiometric,
  onVoiceAuth,
  onRequestLoan,
  onUssdSim,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');

  const [loanAmt, setLoanAmt] = useState('');
  const [loanTenure, setLoanTenure] = useState('');
  const [loanPurpose, setLoanPurpose] = useState('');

  const handleCreateUser = () => {
    const ok = onCreateUser({
      name: name.trim(),
      phone: phone.trim(),
      region: region.trim(),
    });
    if (ok) {
      setName('');
      setPhone('');
      setRegion('');
    }
  };

  const handleRequestLoan = () => {
    const ok = onRequestLoan({
      amount: Number(loanAmt) || 0,
      tenure: Number(loanTenure) || 0,
      purpose: loanPurpose.trim(),
    });
    if (ok) {
      setLoanAmt('');
      setLoanTenure('');
      setLoanPurpose('');
    }
  };

  return (
    <aside className="panel">
      <div className="small center">
        <div className="chip">Offline-ready</div>
        <div className="chip">ZK disputes</div>
        <div className="chip">Biometric/Voice Auth</div>
      </div>

      <h3 style={{ marginTop: 12 }}>User Onboarding</h3>
      <div className="small">
        Create user (simulate biometric/voice/USSD) keys stored locally
      </div>

      <label htmlFor="uName">Name</label>
      <input
        id="uName"
        placeholder="e.g. Vardaan"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label htmlFor="uPhone">Phone</label>
      <input
        id="uPhone"
        placeholder="e.g. 9999999999"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <label htmlFor="uRegion">Village / Region</label>
      <input
        id="uRegion"
        placeholder="e.g. Jaipur"
        value={region}
        onChange={(e) => setRegion(e.target.value)}
      />

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button className="btn" onClick={handleCreateUser}>
          Create User
        </button>
        <button className="btn secondary" onClick={onBiometric}>
          Biometric
        </button>
        <button className="btn secondary" onClick={onVoiceAuth}>
          Voice Auth
        </button>
      </div>

      {currentUser && (
        <div style={{ marginTop: 12 }}>
          <h4>User Profile</h4>
          <div className="small">{currentUser.id}</div>
          <div className="big">{currentUser.name}</div>
          <div className="small">
            {currentUser.region} · {currentUser.phone}
          </div>
          <div style={{ marginTop: 8 }}>
            <span className="chip">
              TrustScore: <b>{trustScore ?? '—'}</b>
            </span>
          </div>
        </div>
      )}

      <hr
        style={{
          margin: '12px 0',
          border: 'none',
          borderTop: '1px solid rgba(255,255,255,0.03)',
        }}
      />

      <h3>Loan Request (Borrower)</h3>
      <div className="small">
        Simulate a loan request smart contract triggers when lender approves.
      </div>

      <label htmlFor="loanAmt">Loan Amount (INR)</label>
      <input
        id="loanAmt"
        type="number"
        placeholder="5000"
        value={loanAmt}
        onChange={(e) => setLoanAmt(e.target.value)}
      />

      <label htmlFor="loanTenure">Tenure (months)</label>
      <input
        id="loanTenure"
        type="number"
        placeholder="6"
        value={loanTenure}
        onChange={(e) => setLoanTenure(e.target.value)}
      />

      <label htmlFor="loanPurpose">Purpose</label>
      <input
        id="loanPurpose"
        placeholder="Seeds / Livestock"
        value={loanPurpose}
        onChange={(e) => setLoanPurpose(e.target.value)}
      />

      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button className="btn" onClick={handleRequestLoan}>
          Request Loan
        </button>
        <button className="btn secondary" onClick={onUssdSim}>
          USSD Sim
        </button>
      </div>

      <hr
        style={{
          margin: '12px 0',
          border: 'none',
          borderTop: '1px solid rgba(255,255,255,0.03)',
        }}
      />
      <div className="small">
        Offline queue: <span>{pendingCount}</span>
      </div>
    </aside>
  );
}
