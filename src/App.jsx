import React, { useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import LedgerPanel from './components/LedgerPanel.jsx';
import AnalyticsPanel from './components/AnalyticsPanel.jsx';
import {
  LAYERS,
  LAYER_KEYS,
  analyzeNlpText,
  bootstrapLayers,
  computeTrustScore,
  genId,
  getAllReports,
  mineLayerPending,
  saveLayer,
} from './utils/ledger.js';

export default function App() {
  const [layersData, setLayersData] = useState(() => bootstrapLayers());
  const [activeLayer, setActiveLayer] = useState('public');
  const [role, setRole] = useState('borrower');
  const [currentUser, setCurrentUser] = useState(null);
  const [trustScore, setTrustScore] = useState(null);

  const allReports = useMemo(() => getAllReports(layersData), [layersData]);
  const activeLayerData = layersData[activeLayer] || { blocks: [], pending: [] };

  const addPendingTx = (layer, tx) => {
    setLayersData((prev) => {
      const current = prev[layer] || { blocks: [], pending: [] };
      const updatedLayer = {
        ...current,
        pending: [...current.pending, tx],
      };
      saveLayer(layer, updatedLayer);
      return {
        ...prev,
        [layer]: updatedLayer,
      };
    });
  };

  const handleCreateUser = ({ name, phone, region }) => {
    if (!name || !phone) {
      alert('Provide name & phone to create a user (sim).');
      return false;
    }
    const user = {
      id: genId('user'),
      name,
      phone,
      region,
      created: Date.now(),
    };
    localStorage.setItem('tc_user_' + user.id, JSON.stringify(user));
    setCurrentUser(user);
    setTrustScore(computeTrustScore(user.id, layersData));
    alert('User created (sim): ' + user.id);
    return true;
  };

  const handleBiometric = () => {
    if (!currentUser) {
      alert('Create a user first.');
      return;
    }
    alert('Biometric check (sim) succeeded for ' + currentUser.name);
  };

  const handleVoiceAuth = () => {
    if (!currentUser) {
      alert('Create a user first.');
      return;
    }
    alert('Voice authentication (sim) succeeded for ' + currentUser.name);
  };

  const handleUssdSim = () => {
    alert('USSD path simulated: *99*' + Math.floor(Math.random() * 9000 + 1000));
  };

  const handleRequestLoan = ({ amount, tenure, purpose }) => {
    if (!currentUser) {
      alert('Please create profile first.');
      return false;
    }
    if (amount <= 0 || tenure <= 0) {
      alert('Enter amount and tenure');
      return false;
    }
    const tx = {
      id: 'tx' + Date.now() + Math.random().toString(36).slice(2, 6),
      action: 'REQUEST_LOAN',
      type: 'loan',
      userId: currentUser.id,
      amount,
      tenure,
      purpose,
      desc: `Loan request ${amount} INR for ${purpose}`,
      state: 'REQUESTED',
      ts: Date.now(),
      layer: activeLayer,
    };
    addPendingTx(activeLayer, tx);
    alert('Loan request submitted to layer: ' + activeLayer);
    return true;
  };

  const handleContractAction = (txId, action, extra = {}) => {
    const tx = {
      id: 'tx' + Date.now() + Math.random().toString(36).slice(2, 6),
      orig: txId,
      action,
      data: extra,
      ts: Date.now(),
      layer: activeLayer,
    };
    addPendingTx(activeLayer, tx);
  };

  const handleProduceBlock = () => {
    const result = mineLayerPending(activeLayerData);
    if (!result) {
      alert('No pending txs to commit on this layer.');
      return;
    }
    saveLayer(activeLayer, result.updatedLayer);
    setLayersData((prev) => ({
      ...prev,
      [activeLayer]: result.updatedLayer,
    }));
    alert(`Block #${result.block.index} produced on ${activeLayer}`);
  };

  const handleSyncPending = () => {
    setLayersData((prev) => {
      const next = { ...prev };
      LAYERS.forEach((layer) => {
        const result = mineLayerPending(next[layer]);
        if (result) {
          saveLayer(layer, result.updatedLayer);
          next[layer] = result.updatedLayer;
        }
      });
      return next;
    });
    alert('All pending transactions committed (simulated).');
  };

  const handleVerifyZk = () => {
    const proofOk = Math.random() > 0.2;
    alert(
      'Zero-Knowledge Check result: ' +
        (proofOk
          ? 'Proof Verified no borrower PII disclosed'
          : 'Proof Failed escalate to dispute resolution')
    );
  };

  const ingestNlpLines = (text) => {
    const results = analyzeNlpText(text);
    if (results.length > 0) {
      setLayersData((prev) => {
        const pub = prev.public || { blocks: [], pending: [] };
        const newTxs = results.map((r, i) => ({
          id: 'soc' + Date.now() + i,
          action: 'SOCIAL_INGEST',
          desc: r.line,
          matches: r.matches,
          ts: Date.now(),
          layer: 'public',
        }));
        const updatedPublic = {
          ...pub,
          pending: [...pub.pending, ...newTxs],
        };
        saveLayer('public', updatedPublic);
        return {
          ...prev,
          public: updatedPublic,
        };
      });
    }
    return results;
  };

  const handleIngestNlp = (text) => {
    const trimmed = text.trim();
    if (!trimmed) {
      alert('Paste some social notes or posts first.');
      return;
    }
    const results = ingestNlpLines(trimmed);
    alert('Ingested ' + results.length + ' items into public layer.');
  };

  const handleAnalyzeNlp = (text) => {
    const results = ingestNlpLines(text || '');
    const risky = results.filter((r) => r.risk);
    alert('Analysis done. Risky mentions: ' + risky.length);
  };

  const handleReset = () => {
    if (!window.confirm('Reset demo storage?')) return;
    LAYERS.forEach((k) => localStorage.removeItem(LAYER_KEYS[k]));
    if (currentUser) {
      localStorage.removeItem('tc_user_' + currentUser.id);
    }
    setLayersData(bootstrapLayers());
    setCurrentUser(null);
    setTrustScore(null);
  };

  return (
    <>
      <Header
        activeLayer={activeLayer}
        onLayerChange={setActiveLayer}
        role={role}
        onRoleChange={setRole}
        onSync={handleSyncPending}
        onReset={handleReset}
      />

      <div className="layout">
        <Sidebar
          currentUser={currentUser}
          trustScore={trustScore}
          pendingCount={activeLayerData.pending.length}
          onCreateUser={handleCreateUser}
          onBiometric={handleBiometric}
          onVoiceAuth={handleVoiceAuth}
          onRequestLoan={handleRequestLoan}
          onUssdSim={handleUssdSim}
        />

        <LedgerPanel
          activeLayer={activeLayer}
          layerData={activeLayerData}
          onProduceBlock={handleProduceBlock}
          onVerifyZk={handleVerifyZk}
          onContractAction={handleContractAction}
        />

        <AnalyticsPanel
          allReports={allReports}
          onIngestNlp={handleIngestNlp}
          onAnalyzeNlp={handleAnalyzeNlp}
        />
      </div>

      <footer>Prototype by Team Wisdom Weave</footer>
    </>
  );
}
