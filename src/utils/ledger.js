export const LAYERS = ['public', 'permissioned', 'sidechain'];

export const LAYER_KEYS = {
  public: 'tc_public_v1',
  permissioned: 'tc_permissioned_v1',
  sidechain: 'tc_sidechain_v1',
};

export const RISK_KEYWORDS = [
  'default',
  'late',
  'fraud',
  'fake',
  'evade',
  'dispute',
  'overdue',
  'repay',
  'loan shark',
];

export function genId(prefix = 'u') {
  return prefix + Math.random().toString(36).slice(2, 10);
}

export function fakeHash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(16);
}

export function loadLayer(layer) {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(LAYER_KEYS[layer]) || '{"blocks":[],"pending":[]}'
    );
    if (!parsed || !Array.isArray(parsed.blocks) || !Array.isArray(parsed.pending)) {
      return { blocks: [], pending: [] };
    }
    return parsed;
  } catch (e) {
    console.error('Load layer error:', e);
    return { blocks: [], pending: [] };
  }
}

export function saveLayer(layer, data) {
  try {
    localStorage.setItem(LAYER_KEYS[layer], JSON.stringify(data));
  } catch (e) {
    console.error('Save layer error:', e);
  }
}

export function loadAllLayers() {
  return {
    public: loadLayer('public'),
    permissioned: loadLayer('permissioned'),
    sidechain: loadLayer('sidechain'),
  };
}

export function bootstrapLayers() {
  LAYERS.forEach((layer) => {
    const d = loadLayer(layer);
    saveLayer(layer, d);
  });
  return loadAllLayers();
}

export function getAllReports(layersData) {
  const all = [];
  LAYERS.forEach((layer) => {
    const d = layersData[layer] || { blocks: [], pending: [] };
    (d.blocks || []).forEach((b) => {
      (b.txs || []).forEach((tx) => all.push({ ...tx, layer }));
    });
    (d.pending || []).forEach((tx) => all.push({ ...tx, layer, pending: true }));
  });
  return all;
}

export function computeTrustScore(userId, layersData) {
  const all = getAllReports(layersData);
  const userLoans = all.filter((r) => r.userId === userId);
  if (userLoans.length === 0) return 40 + Math.floor(Math.random() * 10);
  const repaid = userLoans.filter((r) => r.state === 'CLOSED').length;
  const score = Math.round(40 + (repaid / userLoans.length) * 50 + Math.random() * 10);
  return Math.min(99, score);
}

export function analyzeNlpText(text) {
  const lines = text
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return lines.map((line) => {
    const matches = RISK_KEYWORDS.filter((k) => line.toLowerCase().includes(k));
    return { line, risk: matches.length > 0, matches };
  });
}

export function mineLayerPending(layerData) {
  if (!layerData.pending || layerData.pending.length === 0) {
    return null;
  }
  const index = (layerData.blocks.length || 0) + 1;
  const ts = Date.now();
  const txs = [...layerData.pending];
  const prev = layerData.blocks.length
    ? layerData.blocks[layerData.blocks.length - 1].hash
    : '0';
  const block = {
    index,
    ts,
    txs,
    prev,
    hash: fakeHash(JSON.stringify({ index, ts, txs })),
  };
  return {
    block,
    updatedLayer: {
      blocks: [...layerData.blocks, block],
      pending: [],
    },
  };
}
