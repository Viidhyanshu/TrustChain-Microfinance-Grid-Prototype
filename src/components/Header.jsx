import React from 'react';

export default function Header({
  activeLayer,
  onLayerChange,
  role,
  onRoleChange,
  onSync,
  onReset,
}) {
  return (
    <header>
      <div className="brand">
        <div className="logo">T</div>
        <div>
          <h1>TrustChain Microfinance Grid</h1>
          <div className="small">
            Prototype · multi-layer ledger · smart-contract simulation
          </div>
        </div>
      </div>

      <div className="top-actions">
        <div className="small">Layer</div>
        <select
          id="layerSelect"
          value={activeLayer}
          onChange={(e) => onLayerChange(e.target.value)}
        >
          <option value="public">Public</option>
          <option value="permissioned">Permissioned</option>
          <option value="sidechain">Sidechain</option>
        </select>

        <div className="small">Role</div>
        <select
          id="roleSelect"
          value={role}
          onChange={(e) => onRoleChange(e.target.value)}
        >
          <option value="borrower">Borrower</option>
          <option value="lender">Lender</option>
          <option value="regulator">Regulator</option>
          <option value="analyst">Analyst</option>
        </select>

        <button className="btn secondary" onClick={onSync}>
          Sync Pending
        </button>
        <button className="btn" onClick={onReset}>
          Reset
        </button>
      </div>
    </header>
  );
}
