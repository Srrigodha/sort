/**
 * ═══════════════════════════════════════════════════════════════
 *  SortLab — script.js  (v3)
 *  New features:
 *   • Quick Sort, Merge Sort (5 algorithms total)
 *   • Performance comparison bar chart (canvas)
 *   • Syntax-highlighted code viewer with step-tracking
 *   • Smart algorithm suggestion based on array size & pattern
 *   • Drag-and-drop bar rearrangement
 *   • Web Audio API sound effects (compare / swap tones)
 *   • Dark / Light theme toggle
 *   • All v2 features retained and polished
 * ═══════════════════════════════════════════════════════════════
 */

'use strict';

/* ══════════════════════════════════════════════════════════════
   MODULE 1 — ALGORITHM METADATA
   ══════════════════════════════════════════════════════════════ */

const ALGO_META = {
  bubble: {
    name: 'Bubble Sort', tag: 'Comparison · Stable',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    description: 'Bubble Sort walks the list repeatedly, swapping adjacent elements that are out of order. The largest unsorted value "bubbles" to its correct position each pass. An early-exit flag stops it immediately if a full pass produces zero swaps.',
    pro: 'Adaptive — O(n) best case on nearly-sorted data; trivial to implement.',
    con: 'O(n²) average/worst; not used in practice for large datasets.',
    codeLines: [
      'function bubbleSort(arr) {',
      '  const n = arr.length;',
      '  for (let pass = 0; pass < n-1; pass++) {',
      '    let swapped = false;',
      '    for (let j = 0; j < n-1-pass; j++) {',
      '      // Compare adjacent elements',
      '      if (arr[j] > arr[j+1]) {',
      '        [arr[j], arr[j+1]] = [arr[j+1], arr[j]];',
      '        swapped = true;',
      '      }',
      '    }',
      '    // Early exit if already sorted',
      '    if (!swapped) break;',
      '  }',
      '  return arr;',
      '}',
    ],
    // step-type → 0-based line index to highlight
    lineMap: { compare: 5, swap: 7, pass: 12, sorted: 14 },
  },

  selection: {
    name: 'Selection Sort', tag: 'In-place · Unstable',
    best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    description: 'Selection Sort finds the minimum in the unsorted region each pass, swaps it into the sorted region, then advances the boundary by one. Always O(n²) comparisons — no early exit is possible.',
    pro: 'At most O(n) swaps — ideal when writes are expensive (e.g. flash memory).',
    con: 'Always O(n²) comparisons regardless of input; not stable.',
    codeLines: [
      'function selectionSort(arr) {',
      '  const n = arr.length;',
      '  for (let i = 0; i < n-1; i++) {',
      '    let minIdx = i;',
      '    for (let j = i+1; j < n; j++) {',
      '      // Track the minimum index',
      '      if (arr[j] < arr[minIdx]) {',
      '        minIdx = j;',
      '      }',
      '    }',
      '    // Swap min into sorted position',
      '    if (minIdx !== i)',
      '      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];',
      '  }',
      '  return arr;',
      '}',
    ],
    lineMap: { compare: 5, swap: 12, pass: 13, sorted: 14 },
  },

  insertion: {
    name: 'Insertion Sort', tag: 'Adaptive · Stable',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    description: 'Insertion Sort builds a sorted prefix one element at a time — it picks the next unsorted element and shifts larger sorted elements right to make room, then drops the key in place. Analogous to sorting a hand of playing cards.',
    pro: 'O(n) best case; low constant factor; stable and in-place.',
    con: 'Quadratic worst case; many shifts on reverse-sorted input.',
    codeLines: [
      'function insertionSort(arr) {',
      '  for (let i = 1; i < arr.length; i++) {',
      '    const key = arr[i]; // element to insert',
      '    let j = i - 1;',
      '    while (j >= 0 && arr[j] > key) {',
      '      // Shift element right',
      '      arr[j+1] = arr[j];',
      '      j--;',
      '    }',
      '    // Place key in correct position',
      '    arr[j+1] = key;',
      '  }',
      '  return arr;',
      '}',
    ],
    lineMap: { compare: 4, swap: 6, pass: 10, sorted: 12 },
  },

  quick: {
    name: 'Quick Sort', tag: 'Divide & Conquer · Unstable',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)',
    description: 'Quick Sort picks a pivot element and partitions the array so every element left of the pivot is smaller and every element right is larger. It then recurses on both partitions. Pivot selection heavily influences performance — median-of-three or random pivot avoids worst-case O(n²).',
    pro: 'O(n log n) average; excellent cache locality; fastest in practice on random data.',
    con: 'O(n²) worst case (already-sorted data with naive pivot); not stable.',
    codeLines: [
      'function quickSort(arr, lo=0, hi=arr.length-1) {',
      '  if (lo >= hi) return;',
      '  // Partition and get pivot index',
      '  const pivotIdx = partition(arr, lo, hi);',
      '  quickSort(arr, lo, pivotIdx - 1);',
      '  quickSort(arr, pivotIdx + 1, hi);',
      '}',
      '',
      'function partition(arr, lo, hi) {',
      '  const pivot = arr[hi]; // last element as pivot',
      '  let i = lo - 1;',
      '  for (let j = lo; j < hi; j++) {',
      '    if (arr[j] <= pivot) {  // compare with pivot',
      '      i++;',
      '      [arr[i], arr[j]] = [arr[j], arr[i]]; // swap',
      '    }',
      '  }',
      '  [arr[i+1], arr[hi]] = [arr[hi], arr[i+1]]; // place pivot',
      '  return i + 1;',
      '}',
    ],
    lineMap: { compare: 12, swap: 14, pass: 17, sorted: 5 },
  },

  merge: {
    name: 'Merge Sort', tag: 'Divide & Conquer · Stable',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)',
    description: 'Merge Sort splits the array in half recursively until each sub-array has one element, then merges pairs of sorted sub-arrays back together. Guaranteed O(n log n) at all times and is stable — equal elements preserve their original order.',
    pro: 'Guaranteed O(n log n); stable; ideal for linked lists and external sorting.',
    con: 'Requires O(n) extra space; slower than Quick Sort in practice due to memory allocation.',
    codeLines: [
      'function mergeSort(arr, lo=0, hi=arr.length-1) {',
      '  if (lo >= hi) return;',
      '  const mid = Math.floor((lo + hi) / 2);',
      '  mergeSort(arr, lo, mid);',
      '  mergeSort(arr, mid+1, hi);',
      '  merge(arr, lo, mid, hi);',
      '}',
      '',
      'function merge(arr, lo, mid, hi) {',
      '  const left  = arr.slice(lo, mid+1);',
      '  const right = arr.slice(mid+1, hi+1);',
      '  let i=0, j=0, k=lo;',
      '  while (i<left.length && j<right.length) {',
      '    if (left[i] <= right[j])  // compare',
      '      arr[k++] = left[i++];',
      '    else',
      '      arr[k++] = right[j++]; // place smaller',
      '  }',
      '  while (i<left.length)  arr[k++] = left[i++];',
      '  while (j<right.length) arr[k++] = right[j++];',
      '}',
    ],
    lineMap: { compare: 13, swap: 16, pass: 5, sorted: 1 },
  },
};

/* ══════════════════════════════════════════════════════════════
   MODULE 2 — CONSTANTS
   ══════════════════════════════════════════════════════════════ */

const STATE = {
  DEFAULT: 'default',
  COMPARE: 'compare',
  SWAP:    'swap',
  SORTED:  'sorted',
  PIVOT:   'pivot',
  MERGE:   'merge',
};

/* Chart colours per algorithm */
const CHART_COLORS = {
  bubble:    '#00e5ff',
  selection: '#b44dff',
  insertion: '#00ff88',
  quick:     '#ff8c42',
  merge:     '#ffe500',
};

/* ══════════════════════════════════════════════════════════════
   MODULE 3 — APPLICATION STATE
   ══════════════════════════════════════════════════════════════ */

const appState = {
  array:       [],
  steps:       [],
  currentStep: -1,
  isPlaying:   false,
  playTimer:   null,
  arraySize:   20,
  speed:       5,
  algorithm:   'bubble',
  hasArray:    false,
  soundOn:     true,
  theme:       'dark',
  // Chart: store final stats per run keyed by algo
  chartData:   {},   // { bubble: {comparisons, swaps, passes, label}, ... }
};

/* ══════════════════════════════════════════════════════════════
   MODULE 4 — DOM REFERENCES
   ══════════════════════════════════════════════════════════════ */

const dom = {
  algorithmSelect:  document.getElementById('algorithm-select'),
  sizeSlider:       document.getElementById('size-slider'),
  sizeDisplay:      document.getElementById('size-display'),
  sizeControlGroup: document.getElementById('size-control-group'),
  speedSlider:      document.getElementById('speed-slider'),
  speedDisplay:     document.getElementById('speed-display'),

  btnNewArray:    document.getElementById('btn-new-array'),
  btnCustomInput: document.getElementById('btn-custom-input'),
  btnPrev:        document.getElementById('btn-prev'),
  btnNext:        document.getElementById('btn-next'),
  btnPlay:        document.getElementById('btn-play'),
  btnReset:       document.getElementById('btn-reset'),
  btnSound:       document.getElementById('btn-sound'),
  btnTheme:       document.getElementById('btn-theme'),
  soundIcon:      document.getElementById('sound-icon'),
  themeIcon:      document.getElementById('theme-icon'),

  barsContainer: document.getElementById('bars-container'),
  stageOverlay:  document.getElementById('stage-overlay'),
  overlayMsg:    document.getElementById('overlay-msg'),

  bestCase:  document.getElementById('best-case'),
  avgCase:   document.getElementById('avg-case'),
  worstCase: document.getElementById('worst-case'),
  spaceCase: document.getElementById('space-case'),

  statComparisons: document.getElementById('stat-comparisons'),
  statPasses:      document.getElementById('stat-passes'),
  statSwaps:       document.getElementById('stat-swaps'),

  statusAlgo: document.getElementById('status-algo'),
  statusMsg:  document.getElementById('status-msg'),
  statusStep: document.getElementById('status-step'),

  algoCardName:   document.getElementById('algo-card-name'),
  algoCardTag:    document.getElementById('algo-card-tag'),
  algoCardText:   document.getElementById('algo-card-text'),
  algoFactPro:    document.getElementById('algo-fact-pro'),
  algoFactCon:    document.getElementById('algo-fact-con'),
  algoCardToggle: document.getElementById('algo-card-toggle'),
  algoCardBody:   document.getElementById('algo-card-body'),

  suggestionChip: document.getElementById('suggestion-chip'),
  suggestionText: document.getElementById('suggestion-text'),

  tabCode:      document.getElementById('tab-code'),
  tabChart:     document.getElementById('tab-chart'),
  panelCode:    document.getElementById('panel-code'),
  panelChart:   document.getElementById('panel-chart'),
  codeDisplay:  document.getElementById('code-display'),
  codeNote:     document.getElementById('code-highlight-note'),

  perfChart:     document.getElementById('perf-chart'),
  chartLegend:   document.getElementById('chart-legend'),
  btnClearChart: document.getElementById('btn-clear-chart'),

  modalBackdrop:    document.getElementById('modal-backdrop'),
  modalClose:       document.getElementById('modal-close'),
  modalCancel:      document.getElementById('modal-cancel'),
  modalApply:       document.getElementById('modal-apply'),
  customInputField: document.getElementById('custom-input-field'),
  inputError:       document.getElementById('input-error'),
};

/* ══════════════════════════════════════════════════════════════
   MODULE 5 — UTILITIES
   ══════════════════════════════════════════════════════════════ */

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const cloneArr = arr => arr.slice();
const speedToMs = speed => Math.round(1200 / Math.pow(speed, 1.1));

/* ══════════════════════════════════════════════════════════════
   MODULE 6 — WEB AUDIO (Sound Effects)
   ══════════════════════════════════════════════════════════════ */

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

/**
 * Play a short sine-wave beep.
 * @param {number} freq  - frequency in Hz
 * @param {number} dur   - duration in seconds
 * @param {number} gain  - volume 0–1
 * @param {string} type  - oscillator type
 */
function playTone(freq, dur = 0.07, gain = 0.18, type = 'sine') {
  if (!appState.soundOn) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    vol.gain.setValueAtTime(gain, ctx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  } catch (_) { /* AudioContext blocked — silent fail */ }
}

/**
 * Map a bar value (1–999) to a musical frequency (200–1200 Hz).
 */
function valueToFreq(value) {
  return 200 + (value / 999) * 1000;
}

function playCompare(v1, v2) {
  playTone(valueToFreq(v1), 0.06, 0.12, 'sine');
  playTone(valueToFreq(v2), 0.06, 0.12, 'sine');
}

function playSwap(v1, v2) {
  playTone(valueToFreq(Math.max(v1, v2)), 0.1, 0.22, 'triangle');
}

function playSorted() {
  playTone(880, 0.12, 0.15, 'sine');
}

/* ══════════════════════════════════════════════════════════════
   MODULE 7 — STEP RECORDER
   ══════════════════════════════════════════════════════════════ */

/**
 * @param {number[]} values
 * @param {string[]} barStates
 * @param {string}   message
 * @param {number}   comparisons
 * @param {number}   passes
 * @param {number}   swaps
 * @param {string}   stepType  — 'compare'|'swap'|'pass'|'sorted'|'merge'
 * @param {number[]} soundVals — values to use for sound (optional)
 */
function recordStep(values, barStates, message, comparisons, passes, swaps, stepType = '', soundVals = []) {
  appState.steps.push({
    values:      cloneArr(values),
    barStates:   cloneArr(barStates),
    message, comparisons, passes, swaps, stepType, soundVals,
  });
}

/* ══════════════════════════════════════════════════════════════
   MODULE 8 — STATE ARRAY BUILDER
   ══════════════════════════════════════════════════════════════ */

/**
 * Build barStates array.
 * Priority: swap > compare > merge > pivot > sorted > default
 */
function buildStateArray(n, sortedSet, highlights) {
  const s = Array(n).fill(STATE.DEFAULT);
  sortedSet.forEach(i => { s[i] = STATE.SORTED; });
  (highlights.pivot   || []).forEach(i => { if (i >= 0 && i < n) s[i] = STATE.PIVOT;   });
  (highlights.merge   || []).forEach(i => { if (i >= 0 && i < n) s[i] = STATE.MERGE;   });
  (highlights.compare || []).forEach(i => { if (i >= 0 && i < n) s[i] = STATE.COMPARE; });
  (highlights.swap    || []).forEach(i => { if (i >= 0 && i < n) s[i] = STATE.SWAP;    });
  return s;
}

function finalStep(arr, n, c, p, sw) {
  recordStep(arr, Array(n).fill(STATE.SORTED),
    `✓ Sorted! ${c} comparisons · ${p} passes · ${sw} swaps`, c, p, sw, 'sorted');
}

/* ══════════════════════════════════════════════════════════════
   MODULE 9 — SORTING ALGORITHMS
   ══════════════════════════════════════════════════════════════ */

/* ── Bubble Sort ── */
function recordBubbleSort(arr) {
  const a = cloneArr(arr), n = a.length;
  const sorted = new Set();
  let c = 0, p = 0, sw = 0;

  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - pass; j++) {
      c++;
      recordStep(a, buildStateArray(n, sorted, { compare: [j, j + 1] }),
        `Pass ${pass + 1}: Compare [${a[j]}] vs [${a[j + 1]}]`, c, p, sw, 'compare', [a[j], a[j + 1]]);
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; sw++;
        recordStep(a, buildStateArray(n, sorted, { swap: [j, j + 1] }),
          `Swap ${a[j + 1]} ↔ ${a[j]}`, c, p, sw, 'swap', [a[j], a[j + 1]]);
        swapped = true;
      }
    }
    p++; sorted.add(n - 1 - pass);
    recordStep(a, buildStateArray(n, sorted, {}),
      `Pass ${pass + 1} done — position ${n - 1 - pass} sorted`, c, p, sw, 'pass');
    if (!swapped) {
      for (let k = 0; k < n - 1 - pass; k++) sorted.add(k);
      recordStep(a, buildStateArray(n, sorted, {}), 'Early exit — already sorted!', c, p, sw, 'sorted');
      break;
    }
  }
  sorted.add(0);
  finalStep(a, n, c, p, sw);
}

/* ── Selection Sort ── */
function recordSelectionSort(arr) {
  const a = cloneArr(arr), n = a.length;
  const sorted = new Set();
  let c = 0, p = 0, sw = 0;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      c++;
      recordStep(a, buildStateArray(n, sorted, { pivot: [minIdx], compare: [j] }),
        `Pass ${i + 1}: Is [${a[j]}] < min [${a[minIdx]}]?`, c, p, sw, 'compare', [a[j], a[minIdx]]);
      if (a[j] < a[minIdx]) {
        minIdx = j;
        recordStep(a, buildStateArray(n, sorted, { pivot: [minIdx] }),
          `New min: ${a[minIdx]} @ pos ${minIdx}`, c, p, sw, 'compare', [a[minIdx]]);
      }
    }
    if (minIdx !== i) {
      recordStep(a, buildStateArray(n, sorted, { swap: [i, minIdx] }),
        `Swap min [${a[minIdx]}] → pos ${i}`, c, p, sw, 'swap', [a[i], a[minIdx]]);
      [a[i], a[minIdx]] = [a[minIdx], a[i]]; sw++;
    }
    p++; sorted.add(i);
    recordStep(a, buildStateArray(n, sorted, {}),
      `Pos ${i} sorted: ${a[i]}`, c, p, sw, 'pass');
  }
  sorted.add(n - 1);
  finalStep(a, n, c, p, sw);
}

/* ── Insertion Sort ── */
function recordInsertionSort(arr) {
  const a = cloneArr(arr), n = a.length;
  const sorted = new Set([0]);
  let c = 0, p = 0, sw = 0;

  for (let i = 1; i < n; i++) {
    const key = a[i]; let j = i - 1;
    recordStep(a, buildStateArray(n, sorted, { pivot: [i] }),
      `Key = [${key}] from pos ${i}`, c, p, sw, 'compare', [key]);
    while (j >= 0 && a[j] > key) {
      c++;
      recordStep(a, buildStateArray(n, sorted, { compare: [j], swap: [j + 1] }),
        `Shift [${a[j]}] right (${a[j]} > ${key})`, c, p, sw, 'swap', [a[j]]);
      a[j + 1] = a[j]; sw++; j--;
    }
    if (j >= 0) c++;
    a[j + 1] = key; p++; sorted.add(i);
    recordStep(a, buildStateArray(n, sorted, { compare: [j + 1] }),
      `Inserted [${key}] at pos ${j + 1}`, c, p, sw, 'pass');
  }
  finalStep(a, n, c, p, sw);
}

/* ── Quick Sort ── */
function recordQuickSort(arr) {
  const a = cloneArr(arr), n = a.length;
  const sorted = new Set();
  let c = 0, p = 0, sw = 0;

  function partition(lo, hi) {
    const pivot = a[hi];
    recordStep(a, buildStateArray(n, sorted, { pivot: [hi] }),
      `Pivot = [${pivot}] at pos ${hi}`, c, p, sw, 'compare', [pivot]);
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      c++;
      recordStep(a, buildStateArray(n, sorted, { pivot: [hi], compare: [j] }),
        `Compare [${a[j]}] with pivot [${pivot}]`, c, p, sw, 'compare', [a[j], pivot]);
      if (a[j] <= pivot) {
        i++;
        if (i !== j) {
          recordStep(a, buildStateArray(n, sorted, { pivot: [hi], swap: [i, j] }),
            `Swap [${a[i]}] ↔ [${a[j]}]`, c, p, sw, 'swap', [a[i], a[j]]);
          [a[i], a[j]] = [a[j], a[i]]; sw++;
        }
      }
    }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]]; sw++;
    sorted.add(i + 1);
    recordStep(a, buildStateArray(n, sorted, { pivot: [i + 1] }),
      `Pivot [${pivot}] placed at pos ${i + 1}`, c, p, sw, 'swap', [pivot]);
    p++;
    return i + 1;
  }

  function qs(lo, hi) {
    if (lo >= hi) {
      if (lo === hi) sorted.add(lo);
      return;
    }
    const pi = partition(lo, hi);
    qs(lo, pi - 1);
    qs(pi + 1, hi);
  }

  qs(0, n - 1);
  // mark any remaining as sorted
  for (let i = 0; i < n; i++) sorted.add(i);
  finalStep(a, n, c, p, sw);
}

/* ── Merge Sort ── */
function recordMergeSort(arr) {
  const a = cloneArr(arr), n = a.length;
  const sorted = new Set();
  let c = 0, p = 0, sw = 0;

  function merge(lo, mid, hi) {
    const left  = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;

    // Highlight the two sub-arrays being merged
    const mergeIdxs = Array.from({ length: hi - lo + 1 }, (_, x) => lo + x);
    recordStep(a, buildStateArray(n, sorted, { merge: mergeIdxs }),
      `Merging [${lo}..${mid}] and [${mid + 1}..${hi}]`, c, p, sw, 'merge');

    while (i < left.length && j < right.length) {
      c++;
      recordStep(a, buildStateArray(n, sorted, { compare: [lo + i, mid + 1 + j] }),
        `Compare [${left[i]}] vs [${right[j]}]`, c, p, sw, 'compare', [left[i], right[j]]);
      if (left[i] <= right[j]) {
        a[k++] = left[i++];
      } else {
        a[k++] = right[j++]; sw++;
        recordStep(a, buildStateArray(n, sorted, { swap: [k - 1] }),
          `Place [${a[k - 1]}] from right sub-array`, c, p, sw, 'swap', [a[k - 1]]);
      }
    }
    while (i < left.length) a[k++] = left[i++];
    while (j < right.length) a[k++] = right[j++];

    // Mark merged region as sorted
    for (let x = lo; x <= hi; x++) sorted.add(x);
    p++;
    recordStep(a, buildStateArray(n, sorted, {}),
      `Merged segment [${lo}..${hi}]`, c, p, sw, 'pass');
  }

  function ms(lo, hi) {
    if (lo >= hi) { sorted.add(lo); return; }
    const mid = Math.floor((lo + hi) / 2);
    ms(lo, mid);
    ms(mid + 1, hi);
    merge(lo, mid, hi);
  }

  ms(0, n - 1);
  for (let i = 0; i < n; i++) sorted.add(i);
  finalStep(a, n, c, p, sw);
}

/* ══════════════════════════════════════════════════════════════
   MODULE 10 — RENDERING
   ══════════════════════════════════════════════════════════════ */

function updateLabelVisibility(count) {
  dom.barsContainer.classList.toggle('hide-labels', count > 22);
}

function renderBars(values, barStates) {
  const container = dom.barsContainer;
  const maxVal = Math.max(...values);
  const containerH = container.clientHeight || 270;
  const existing = container.querySelectorAll('.bar');
  const n = values.length;

  updateLabelVisibility(n);

  if (existing.length === n) {
    values.forEach((val, i) => {
      const bar = existing[i];
      const h = Math.max(8, Math.round((val / maxVal) * (containerH - 26)));
      bar.style.height = `${h}px`;
      bar.className = `bar state-${barStates[i]}`;
      const lbl = bar.querySelector('.bar-label');
      if (lbl) lbl.textContent = val;
    });
  } else {
    container.innerHTML = '';
    values.forEach((val, i) => {
      const h = Math.max(8, Math.round((val / maxVal) * (containerH - 26)));
      const bar = document.createElement('div');
      bar.className = `bar state-${barStates[i]}`;
      bar.style.height = `${h}px`;
      bar.setAttribute('draggable', 'true');
      bar.dataset.index = i;

      const lbl = document.createElement('span');
      lbl.className = 'bar-label';
      lbl.textContent = val;
      bar.appendChild(lbl);

      bar.style.animationDelay = `${i * 15}ms`;
      bar.classList.add('intro');
      bar.addEventListener('animationend', () => bar.classList.remove('intro'), { once: true });

      // Drag events
      bar.addEventListener('dragstart', onDragStart);
      bar.addEventListener('dragover',  onDragOver);
      bar.addEventListener('drop',      onDrop);
      bar.addEventListener('dragend',   onDragEnd);

      container.appendChild(bar);
    });
  }
}

function renderStep(stepIdx) {
  if (stepIdx < 0 || stepIdx >= appState.steps.length) return;
  const step = appState.steps[stepIdx];
  renderBars(step.values, step.barStates);
  dom.statusMsg.textContent = step.message;
  dom.statusStep.textContent = `Step ${stepIdx + 1} / ${appState.steps.length}`;

  updateStat(dom.statComparisons, step.comparisons);
  updateStat(dom.statPasses,      step.passes);
  updateStat(dom.statSwaps,       step.swaps);

  // Sound
  if (step.stepType === 'compare' && step.soundVals.length >= 2) playCompare(step.soundVals[0], step.soundVals[1]);
  else if (step.stepType === 'swap' && step.soundVals.length >= 2) playSwap(step.soundVals[0], step.soundVals[1]);
  else if (step.stepType === 'sorted') playSorted();

  // Code highlight
  highlightCodeLine(step.stepType);

  const isFinal = stepIdx === appState.steps.length - 1;
  if (isFinal) {
    showOverlay('done', '✓ Sorting Complete!');
    dom.barsContainer.querySelectorAll('.bar').forEach(b => b.classList.add('final'));
    // Store stats for chart
    recordChartData(appState.algorithm, step.comparisons, step.passes, step.swaps);
    drawChart();
  } else {
    hideOverlay();
    dom.barsContainer.querySelectorAll('.bar').forEach(b => b.classList.remove('final'));
  }
}

function updateStat(el, value) {
  const display = (value === undefined || value === null) ? '—' : value;
  if (el.textContent !== String(display)) {
    el.textContent = display;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }
}

/* ══════════════════════════════════════════════════════════════
   MODULE 11 — CODE VIEWER
   ══════════════════════════════════════════════════════════════ */

const KEYWORDS = ['function', 'const', 'let', 'var', 'if', 'else', 'while', 'for', 'return', 'break'];
const FUNCTIONS = ['bubbleSort', 'selectionSort', 'insertionSort', 'quickSort', 'mergeSort', 'partition', 'merge', 'ms', 'qs'];

function tokenize(line) {
  // Simple token-based syntax highlighting
  let out = '';
  let i = 0;
  const safe = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  while (i < line.length) {
    // Comment
    if (line[i] === '/' && line[i + 1] === '/') {
      out += `<span class="cm">${safe(line.slice(i))}</span>`;
      break;
    }
    // String (single or double quote)
    if (line[i] === '"' || line[i] === "'") {
      const q = line[i]; let j = i + 1;
      while (j < line.length && line[j] !== q) j++;
      out += `<span class="st">${safe(line.slice(i, j + 1))}</span>`;
      i = j + 1; continue;
    }
    // Number
    if (/\d/.test(line[i])) {
      let j = i;
      while (j < line.length && /[\d.]/.test(line[j])) j++;
      out += `<span class="nm">${safe(line.slice(i, j))}</span>`;
      i = j; continue;
    }
    // Word (keyword / function / identifier)
    if (/[a-zA-Z_$]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[\w$]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (KEYWORDS.includes(word))  out += `<span class="kw">${word}</span>`;
      else if (FUNCTIONS.includes(word)) out += `<span class="fn">${word}</span>`;
      else out += safe(word);
      i = j; continue;
    }
    out += safe(line[i]); i++;
  }
  return out;
}

function renderCodeViewer(algoKey) {
  const meta = ALGO_META[algoKey];
  if (!meta || !meta.codeLines) { dom.codeDisplay.innerHTML = ''; return; }
  const html = meta.codeLines.map((line, idx) => {
    const indented = line === '' ? '&nbsp;' : tokenize(line);
    return `<span class="code-line" data-line="${idx}">${indented}</span>`;
  }).join('\n');
  dom.codeDisplay.innerHTML = html;
}

function highlightCodeLine(stepType) {
  const meta = ALGO_META[appState.algorithm];
  if (!meta || !meta.lineMap) return;

  document.querySelectorAll('.code-line').forEach(el => el.classList.remove('hl'));
  const lineIdx = meta.lineMap[stepType];
  if (lineIdx === undefined) return;

  const target = dom.codeDisplay.querySelector(`[data-line="${lineIdx}"]`);
  if (target) {
    target.classList.add('hl');
    target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    dom.codeNote.textContent = `Line ${lineIdx + 1} active`;
  }
}

/* ══════════════════════════════════════════════════════════════
   MODULE 12 — PERFORMANCE CHART
   ══════════════════════════════════════════════════════════════ */

let chartInstance = null; // canvas rendering context (manual, no lib)

function recordChartData(algo, comparisons, passes, swaps) {
  appState.chartData[algo] = { comparisons, passes, swaps, label: ALGO_META[algo].name };
}

function drawChart() {
  const canvas = dom.perfChart;
  const data = appState.chartData;
  const algos = Object.keys(data);
  if (algos.length === 0) return;

  // Size canvas to container
  const parent = canvas.parentElement;
  canvas.width  = parent.clientWidth  || 280;
  canvas.height = Math.min(parent.clientHeight || 200, 200);

  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const padding = { top: 18, right: 10, bottom: 30, left: 40 };
  const chartW = W - padding.left - padding.right;
  const chartH = H - padding.top - padding.bottom;

  // Theme colours
  const isDark = appState.theme === 'dark';
  const textCol  = isDark ? '#8890aa' : '#4a5278';
  const gridCol  = isDark ? '#2a2e42' : '#d0d4e8';
  const bgCol    = isDark ? '#0d0f16' : '#f8f9fc';

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bgCol;
  ctx.fillRect(0, 0, W, H);

  const metrics = ['comparisons', 'swaps', 'passes'];
  const metricLabels = ['Cmp', 'Swp', 'Pass'];
  const numAlgos = algos.length;
  const numMetrics = metrics.length;
  const groupWidth = chartW / numAlgos;
  const barPad = 4;
  const barW = (groupWidth - barPad * (numMetrics + 1)) / numMetrics;

  // Find max value
  let maxVal = 1;
  algos.forEach(a => metrics.forEach(m => { maxVal = Math.max(maxVal, data[a][m] || 0); }));

  // Grid lines
  ctx.strokeStyle = gridCol;
  ctx.lineWidth = 1;
  const gridLines = 4;
  for (let g = 0; g <= gridLines; g++) {
    const y = padding.top + chartH - (g / gridLines) * chartH;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + chartW, y);
    ctx.stroke();
    ctx.fillStyle = textCol;
    ctx.font = `${Math.round(W * 0.03 + 6)}px Space Mono, monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round((g / gridLines) * maxVal), padding.left - 4, y + 3);
  }

  // Bars
  algos.forEach((algo, ai) => {
    const groupX = padding.left + ai * groupWidth;
    metrics.forEach((metric, mi) => {
      const val = data[algo][metric] || 0;
      const barH = (val / maxVal) * chartH;
      const x = groupX + barPad + mi * (barW + barPad);
      const y = padding.top + chartH - barH;

      const baseColor = CHART_COLORS[algo] || '#00e5ff';
      // Slightly desaturate for non-primary metric
      ctx.globalAlpha = mi === 0 ? 1 : mi === 1 ? 0.7 : 0.45;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, [2, 2, 0, 0]);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Metric label inside bar (if tall enough)
      if (barH > 16) {
        ctx.fillStyle = isDark ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.85)';
        ctx.font = `bold ${Math.max(7, Math.round(barW * 0.45))}px Space Mono, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(metricLabels[mi], x + barW / 2, y + barH - 4);
      }
    });

    // Algo name below group
    ctx.fillStyle = textCol;
    ctx.font = `${Math.round(W * 0.025 + 7)}px Syne, sans-serif`;
    ctx.textAlign = 'center';
    const shortName = ALGO_META[algo].name.split(' ')[0];
    ctx.fillText(shortName, groupX + groupWidth / 2, H - 6);
  });

  // Legend dots
  renderChartLegend(algos);
}

function renderChartLegend(algos) {
  dom.chartLegend.innerHTML = algos.map(a =>
    `<div class="chart-legend-item">
      <span class="chart-legend-dot" style="background:${CHART_COLORS[a]}"></span>
      ${ALGO_META[a].name.split(' ')[0]}
    </div>`
  ).join('');
}

/* ══════════════════════════════════════════════════════════════
   MODULE 13 — SMART SUGGESTION
   ══════════════════════════════════════════════════════════════ */

function updateSuggestion(arr) {
  const n = arr.length;
  const sorted = [...arr].sort((a, b) => a - b);
  const inversions = countInversions(arr);
  const totalPairs = (n * (n - 1)) / 2;
  const sortedness = 1 - inversions / totalPairs; // 0 = reversed, 1 = sorted

  let algo, reason;

  if (n <= 10) {
    algo = 'insertion'; reason = 'Small array — Insertion Sort has lowest overhead.';
  } else if (sortedness > 0.85) {
    algo = 'insertion'; reason = 'Nearly sorted — Insertion Sort is O(n) here.';
  } else if (sortedness < 0.15) {
    algo = 'merge'; reason = 'Reversed data — Merge Sort guarantees O(n log n).';
  } else if (n <= 20) {
    algo = 'insertion'; reason = 'Medium size — Insertion Sort is efficient.';
  } else {
    algo = 'quick'; reason = 'Large random data — Quick Sort is fastest in practice.';
  }

  const chip = dom.suggestionChip;
  const isCurrent = algo === appState.algorithm;
  chip.classList.toggle('highlight', isCurrent);
  dom.suggestionText.textContent = isCurrent
    ? `✓ ${ALGO_META[algo].name} — great choice! ${reason}`
    : `Try ${ALGO_META[algo].name} — ${reason}`;
}

function countInversions(arr) {
  // Approximation via random sampling for speed
  const n = arr.length;
  let inv = 0;
  const samples = Math.min(200, (n * (n - 1)) / 2);
  for (let s = 0; s < samples; s++) {
    const i = randInt(0, n - 2);
    const j = randInt(i + 1, n - 1);
    if (arr[i] > arr[j]) inv++;
  }
  return Math.round((inv / samples) * (n * (n - 1)) / 2);
}

/* ══════════════════════════════════════════════════════════════
   MODULE 14 — DRAG AND DROP
   ══════════════════════════════════════════════════════════════ */

let dragSrcIdx = null;

function onDragStart(e) {
  dragSrcIdx = parseInt(this.dataset.index, 10);
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  // Highlight target
  dom.barsContainer.querySelectorAll('.bar').forEach(b => b.classList.remove('drag-over'));
  this.classList.add('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  const targetIdx = parseInt(this.dataset.index, 10);
  if (dragSrcIdx === null || dragSrcIdx === targetIdx) return;

  // Swap values in appState.array
  [appState.array[dragSrcIdx], appState.array[targetIdx]] =
  [appState.array[targetIdx], appState.array[dragSrcIdx]];

  // Rebuild steps with rearranged array
  stopPlayback();
  buildSteps();
  appState.currentStep = 0;
  renderStep(0);
  hideOverlay();
  updateButtonStates();
  updateSuggestion(appState.array);

  dom.statusMsg.textContent = `Manually swapped positions ${dragSrcIdx} and ${targetIdx} — steps rebuilt.`;
}

function onDragEnd() {
  this.classList.remove('dragging');
  dom.barsContainer.querySelectorAll('.bar').forEach(b => b.classList.remove('drag-over'));
  dragSrcIdx = null;
}

/* ══════════════════════════════════════════════════════════════
   MODULE 15 — OVERLAY
   ══════════════════════════════════════════════════════════════ */

function showOverlay(type, message) {
  dom.stageOverlay.className = `stage-overlay ${type}`;
  dom.overlayMsg.innerHTML = message;
}
function hideOverlay() {
  dom.stageOverlay.classList.add('hidden');
}

/* ══════════════════════════════════════════════════════════════
   MODULE 16 — BUTTON STATE
   ══════════════════════════════════════════════════════════════ */

function updateButtonStates() {
  const { currentStep, steps, isPlaying, hasArray } = appState;
  const hasSteps = steps.length > 0;
  const atStart  = currentStep <= 0;
  const atEnd    = currentStep >= steps.length - 1;

  dom.btnPrev.disabled = !hasArray || !hasSteps || atStart;
  dom.btnNext.disabled = !hasArray || !hasSteps || atEnd;
  dom.btnPlay.disabled = !hasArray || !hasSteps || atEnd;

  dom.btnPlay.innerHTML = isPlaying
    ? '<span class="btn-icon">⏸</span> Pause'
    : '<span class="btn-icon">▶</span> Play';
}

/* ══════════════════════════════════════════════════════════════
   MODULE 17 — ALGO CARD
   ══════════════════════════════════════════════════════════════ */

function updateAlgoCard(key) {
  const m = ALGO_META[key];
  dom.algoCardName.textContent = m.name;
  dom.algoCardTag.textContent  = m.tag;
  dom.algoCardText.textContent = m.description;
  dom.algoFactPro.textContent  = m.pro;
  dom.algoFactCon.textContent  = m.con;
  dom.bestCase.textContent     = m.best;
  dom.avgCase.textContent      = m.average;
  dom.worstCase.textContent    = m.worst;
  dom.spaceCase.textContent    = m.space;
  dom.statusAlgo.textContent   = m.name;
  renderCodeViewer(key);
}

function toggleAlgoCard() {
  const collapsed = dom.algoCardBody.classList.toggle('collapsed');
  dom.algoCardToggle.textContent = collapsed ? '▾ Show' : '▴ Hide';
  dom.algoCardToggle.setAttribute('aria-expanded', String(!collapsed));
}

/* ══════════════════════════════════════════════════════════════
   MODULE 18 — ARRAY GENERATION & BUILD
   ══════════════════════════════════════════════════════════════ */

function generateNewArray() {
  stopPlayback();
  dom.sizeControlGroup.style.opacity = '';
  dom.sizeControlGroup.style.pointerEvents = '';
  const arr = Array.from({ length: appState.arraySize }, () => randInt(10, 99));
  loadArray(arr);
}

function loadArray(arr) {
  stopPlayback();
  appState.array = arr;
  appState.steps = [];
  appState.currentStep = -1;
  appState.hasArray = true;
  buildSteps();
  appState.currentStep = 0;
  renderStep(0);
  hideOverlay();
  updateButtonStates();
  updateAlgoCard(appState.algorithm);
  updateSuggestion(arr);
}

function buildSteps() {
  appState.steps = [];
  const arr = cloneArr(appState.array);
  const initStates = Array(arr.length).fill(STATE.DEFAULT);
  recordStep(arr, initStates, 'Initial array — ready to sort', 0, 0, 0, '');

  switch (appState.algorithm) {
    case 'bubble':    recordBubbleSort(arr);    break;
    case 'selection': recordSelectionSort(arr); break;
    case 'insertion': recordInsertionSort(arr); break;
    case 'quick':     recordQuickSort(arr);     break;
    case 'merge':     recordMergeSort(arr);     break;
  }
}

/* ══════════════════════════════════════════════════════════════
   MODULE 19 — NAVIGATION & PLAYBACK
   ══════════════════════════════════════════════════════════════ */

function goToStep(index) {
  const clamped = Math.max(0, Math.min(index, appState.steps.length - 1));
  appState.currentStep = clamped;
  renderStep(clamped);
  updateButtonStates();
}

const nextStep = () => goToStep(appState.currentStep + 1);
const prevStep = () => goToStep(appState.currentStep - 1);

function resetToStart() {
  stopPlayback();
  if (appState.hasArray) goToStep(0);
}

function startPlayback() {
  if (appState.isPlaying) return;
  if (appState.currentStep >= appState.steps.length - 1) goToStep(0);
  appState.isPlaying = true;
  updateButtonStates();
  appState.playTimer = setInterval(() => {
    if (appState.currentStep >= appState.steps.length - 1) { stopPlayback(); return; }
    goToStep(appState.currentStep + 1);
  }, speedToMs(appState.speed));
}

function stopPlayback() {
  if (appState.playTimer) { clearInterval(appState.playTimer); appState.playTimer = null; }
  appState.isPlaying = false;
  updateButtonStates();
}

function togglePlayback() {
  appState.isPlaying ? stopPlayback() : startPlayback();
}

function restartPlaybackWithNewSpeed() {
  if (appState.isPlaying) { stopPlayback(); startPlayback(); }
}

/* ══════════════════════════════════════════════════════════════
   MODULE 20 — THEME
   ══════════════════════════════════════════════════════════════ */

function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', appState.theme);
  dom.themeIcon.textContent = appState.theme === 'dark' ? '☀️' : '🌙';
  // Redraw chart in new theme
  if (Object.keys(appState.chartData).length > 0) drawChart();
}

/* ══════════════════════════════════════════════════════════════
   MODULE 21 — SOUND TOGGLE
   ══════════════════════════════════════════════════════════════ */

function toggleSound() {
  appState.soundOn = !appState.soundOn;
  dom.soundIcon.textContent = appState.soundOn ? '🔊' : '🔇';
  dom.btnSound.title = appState.soundOn ? 'Mute sound' : 'Enable sound';
}

/* ══════════════════════════════════════════════════════════════
   MODULE 22 — SIDE PANEL TABS
   ══════════════════════════════════════════════════════════════ */

function switchTab(tab) {
  const isCode = tab === 'code';
  dom.tabCode.classList.toggle('active', isCode);
  dom.tabChart.classList.toggle('active', !isCode);
  dom.tabCode.setAttribute('aria-selected', String(isCode));
  dom.tabChart.setAttribute('aria-selected', String(!isCode));
  dom.panelCode.classList.toggle('active', isCode);
  dom.panelChart.classList.toggle('active', !isCode);
  if (!isCode && Object.keys(appState.chartData).length > 0) drawChart();
}

/* ══════════════════════════════════════════════════════════════
   MODULE 23 — CUSTOM INPUT MODAL
   ══════════════════════════════════════════════════════════════ */

function openModal() {
  dom.modalBackdrop.classList.add('open');
  dom.modalBackdrop.setAttribute('aria-hidden', 'false');
  dom.customInputField.focus();
  dom.inputError.textContent = '';
}

function closeModal() {
  dom.modalBackdrop.classList.remove('open');
  dom.modalBackdrop.setAttribute('aria-hidden', 'true');
}

function parseCustomInput(raw) {
  if (!raw.trim()) return { ok: false, error: 'Please enter some numbers.' };
  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length < 2)  return { ok: false, error: 'Enter at least 2 numbers.' };
  if (tokens.length > 40) return { ok: false, error: `Too many values (${tokens.length}). Maximum is 40.` };
  const values = [];
  for (const t of tokens) {
    const n = Number(t);
    if (!Number.isInteger(n) || n < 1 || n > 999)
      return { ok: false, error: `"${t}" is not a valid integer (1–999).` };
    values.push(n);
  }
  return { ok: true, values };
}

function applyCustomInput() {
  const result = parseCustomInput(dom.customInputField.value);
  if (!result.ok) { dom.inputError.textContent = result.error; return; }

  dom.sizeControlGroup.style.opacity = '0.4';
  dom.sizeControlGroup.style.pointerEvents = 'none';
  dom.sizeSlider.value = result.values.length;
  dom.sizeDisplay.textContent = result.values.length;

  closeModal();
  loadArray(result.values);
}

/* ══════════════════════════════════════════════════════════════
   MODULE 24 — EVENT LISTENERS
   ══════════════════════════════════════════════════════════════ */

dom.algorithmSelect.addEventListener('change', e => {
  stopPlayback();
  appState.algorithm = e.target.value;
  updateAlgoCard(e.target.value);
  if (appState.hasArray) {
    buildSteps();
    appState.currentStep = 0;
    renderStep(0);
    hideOverlay();
    updateButtonStates();
    updateSuggestion(appState.array);
  }
});

dom.sizeSlider.addEventListener('input', e => {
  appState.arraySize = parseInt(e.target.value, 10);
  dom.sizeDisplay.textContent = appState.arraySize;
  dom.sizeControlGroup.style.opacity = '';
  dom.sizeControlGroup.style.pointerEvents = '';
});

dom.speedSlider.addEventListener('input', e => {
  appState.speed = parseInt(e.target.value, 10);
  dom.speedDisplay.textContent = appState.speed;
  restartPlaybackWithNewSpeed();
});

dom.btnNewArray.addEventListener('click', generateNewArray);
dom.btnCustomInput.addEventListener('click', openModal);
dom.btnPrev.addEventListener('click',  () => { stopPlayback(); prevStep(); });
dom.btnNext.addEventListener('click',  () => { stopPlayback(); nextStep(); });
dom.btnPlay.addEventListener('click',  togglePlayback);
dom.btnReset.addEventListener('click', resetToStart);
dom.btnSound.addEventListener('click', toggleSound);
dom.btnTheme.addEventListener('click', toggleTheme);
dom.algoCardToggle.addEventListener('click', toggleAlgoCard);

dom.tabCode.addEventListener('click',  () => switchTab('code'));
dom.tabChart.addEventListener('click', () => switchTab('chart'));
dom.btnClearChart.addEventListener('click', () => {
  appState.chartData = {};
  const ctx = dom.perfChart.getContext('2d');
  ctx.clearRect(0, 0, dom.perfChart.width, dom.perfChart.height);
  dom.chartLegend.innerHTML = '';
});

dom.modalClose.addEventListener('click',  closeModal);
dom.modalCancel.addEventListener('click', closeModal);
dom.modalApply.addEventListener('click',  applyCustomInput);
dom.modalBackdrop.addEventListener('click', e => { if (e.target === dom.modalBackdrop) closeModal(); });
dom.customInputField.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); applyCustomInput(); }
});

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (dom.modalBackdrop.classList.contains('open')) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

  switch (e.key) {
    case 'ArrowRight': stopPlayback(); nextStep(); break;
    case 'ArrowLeft':  stopPlayback(); prevStep(); break;
    case ' ':  e.preventDefault(); togglePlayback(); break;
    case 'r': case 'R': resetToStart(); break;
    case 's': case 'S': toggleSound();  break;
    case 't': case 'T': toggleTheme();  break;
  }
});

// Resize: redraw chart when window resizes
window.addEventListener('resize', () => {
  if (Object.keys(appState.chartData).length > 0) drawChart();
});

/* ══════════════════════════════════════════════════════════════
   MODULE 25 — INIT
   ══════════════════════════════════════════════════════════════ */

function init() {
  updateAlgoCard(appState.algorithm);
  dom.sizeDisplay.textContent  = dom.sizeSlider.value;
  dom.speedDisplay.textContent = dom.speedSlider.value;
  showOverlay('', 'Press <strong>New Array</strong> to begin');
  dom.stageOverlay.classList.remove('hidden');
  dom.statComparisons.textContent = '—';
  dom.statPasses.textContent      = '—';
  dom.statSwaps.textContent       = '—';
  updateButtonStates();
}

init();
