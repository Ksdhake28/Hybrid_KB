// Simple heuristic routing based on file size, density, and table presence

function hasTableLikeContent(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return false;

  // Count lines that look like table rows (3+ commas OR pipe-delimited)
  const tableLines = lines.filter((l) => l.split(',').length > 3 || (l.match(/\|/g) || []).length >= 2);

  // Require at least 30% of non-empty lines to be table-like
  // This prevents false positives from a single comma-heavy line in prose
  const ratio = tableLines.length / lines.length;
  return ratio >= 0.3;
}

function isDense(text) {
  // density proxy: average line length and presence of modal verbs/policy terms
  const lines = text.split(/\r?\n/).filter(Boolean);
  const avgLen = lines.reduce((a, b) => a + b.length, 0) / Math.max(lines.length, 1);
  const policyTerms = /(must|shall|required|prohibited|always|never)/i.test(text);
  return avgLen > 80 || policyTerms;
}

function decideRoute(meta, text, config = {}) {
  const sizeKB = meta.size / 1024;
  const dense = isDense(text);
  const tabley = hasTableLikeContent(text);

  // Use config thresholds or defaults
  const injectThresholdKB = (config.promptThreshold || 8000) / 1000 * 4; // approx tokens to KB conversion (very rough) or just use char limit?
  // Actually config.promptThreshold is in Tokens. 1 token ~= 4 chars. 
  // Let's use characters for simpler math if promptThreshold is provided, or just map it.
  // The original code had "const injectThresholdKB = 300;".

  // Let's use the promptThreshold (tokens) -> chars -> KB approximation
  // config.promptThreshold is e.g. 8000 tokens. ~= 32000 chars. ~= 32KB.
  // The previous hardcoded 300KB is quite large (approx 75k tokens).

  // Usage of explicit logic:
  const promptLimitChars = config.promptThreshold ? config.promptThreshold * 4 : 60000;

  // Strategy overrides
  if (config.storageStrategy === 'native') {
    return { injectToPrompt: false, storeNative: true, storeCustom: false, reason: 'forced-native' };
  }
  if (config.storageStrategy === 'custom') {
    return { injectToPrompt: false, storeNative: false, storeCustom: true, reason: 'forced-custom' };
  }
  if (config.storageStrategy === 'prompt') {
    return { injectToPrompt: true, storeNative: false, storeCustom: false, reason: 'forced-prompt' };
  }

  // Hybrid Logic
  const injectCandidate = text.length <= promptLimitChars && dense;
  const storeNativeCandidate = !tabley;
  const storeCustomCandidate = tabley || text.length > promptLimitChars;

  return {
    injectToPrompt: injectCandidate,
    storeNative: storeNativeCandidate,
    storeCustom: storeCustomCandidate,
    reason: {
      sizeKB,
      dense,
      tabley,
      withinLimit: text.length <= promptLimitChars,
    },
  };
}

module.exports = { decideRoute };