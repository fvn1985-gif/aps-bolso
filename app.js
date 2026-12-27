import { CONFIG, CARE_LINES, APS_CODES, INDICATORS_GUIDE, resolveSoapClinicalContext } from './data/aps-data.js';
import { initTelemetry, trackCareLineOpen, trackSoapGenerated, trackSoapCopied } from './telemetry.js';

const STORAGE_KEYS = {
  favorites: 'aps_bolso_favorites'
};

const state = {
  activeCareLineId: CARE_LINES[0].id,
  activeProfileId: CARE_LINES[0].profiles[0].id,
  checkedItems: new Set(),
  selectedFindings: new Set(),
  vitalsValues: {},
  codeFilter: 'TODOS',
  searchQuery: '',
  favorites: new Set(),
  soapStale: false,
  lastDumSummary: '',
  lastImcSummary: '',
  lastPueSummary: ''
};

let toastTimer = null;
let deferredInstallPrompt = null;

function parseLocalDate(isoStr) {
  if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setHours(0, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function formatDateBR(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

async function copyText(text, successMsg = 'Copiado!') {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(helper);
    if (ok) {
      showToast(successMsg);
      return true;
    }
  } catch {
    // ignored
  }

  showToast('Selecione o texto para copiar.');
  return false;
}

/* Persistence */
function loadState() {
  try {
    const rawFavs = localStorage.getItem(STORAGE_KEYS.favorites);
    if (rawFavs) {
      const parsed = JSON.parse(rawFavs);
      if (Array.isArray(parsed)) state.favorites = new Set(parsed);
    }
  } catch {
    // continue with defaults
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
  } catch {
    // ignore storage errors
  }
}

function getCurrentCareLine() {
  return CARE_LINES.find((c) => c.id === state.activeCareLineId) || CARE_LINES[0];
}

function getCurrentProfile(line = getCurrentCareLine()) {
  if (!Array.isArray(line.profiles) || line.profiles.length === 0) return null;
  return line.profiles.find((p) => p.id === state.activeProfileId) || line.profiles[0];
}

function getActiveCodes(line = getCurrentCareLine()) {
  const profile = getCurrentProfile(line);
  return resolveSoapClinicalContext(line, profile, state.vitalsValues, state.checkedItems).codes;
}

function setSoapStale(isStale) {
  state.soapStale = Boolean(isStale);
  const banner = document.getElementById('soap-stale-banner');
  if (!banner) return;
  const outputCard = document.getElementById('soap-output-card');
  const visible = outputCard && !outputCard.classList.contains('hidden') && state.soapStale;
  banner.classList.toggle('hidden', !visible);
}

function markSoapStale() {
  const outputCard = document.getElementById('soap-output-card');
  if (outputCard && !outputCard.classList.contains('hidden')) {
    setSoapStale(true);
  }
}

/* Navigation */
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const views = document.querySelectorAll('.view');

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.view;
      navItems.forEach((n) => {
        const active = n === btn;
        n.classList.toggle('active', active);
        if (active) n.setAttribute('aria-current', 'page');
        else n.removeAttribute('aria-current');
      });
      views.forEach((v) => v.classList.toggle('active', v.id === targetId));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* Care Lines & SOAP View */
function renderCareCarousel() {
  const container = document.getElementById('care-carousel');
  container.innerHTML = '';

  CARE_LINES.forEach((line) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `care-chip${line.id === state.activeCareLineId ? ' active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(line.id === state.activeCareLineId));
    btn.innerHTML = `<span aria-hidden="true">${line.icon}</span><span>${line.shortLabel}</span>`;
    btn.addEventListener('click', () => {
      if (state.activeCareLineId === line.id) return;
      state.activeCareLineId = line.id;
      state.activeProfileId = line.profiles && line.profiles[0] ? line.profiles[0].id : null;
      state.checkedItems.clear();
      state.selectedFindings.clear();
      state.vitalsValues = {};
      document.getElementById('soap-output-card').classList.add('hidden');
      setSoapStale(false);
      renderCareCarousel();
      renderActiveCareLine();
      trackCareLineOpen(line.id);
    });
    container.appendChild(btn);
  });
}

function renderActiveCareLine() {
  const line = getCurrentCareLine();
  if (!line.profiles.some((p) => p.id === state.activeProfileId)) {
    state.activeProfileId = line.profiles[0].id;
  }
  const complaintEl = document.getElementById('soap-complaint');
  complaintEl.value = line.defaultComplaint;
  document.getElementById('soap-notes').value = '';

  renderProfileSelector(line);
  renderChecklist(line);
  renderVitals(line);
  renderClinicalAlerts(line);
  renderQuickFindings(line);
  renderRecommendedCodes(line);
}

function renderProfileSelector(line) {
  const wrap = document.getElementById('profile-selector');
  if (!wrap) return;
  wrap.innerHTML = '';

  const activeProfile = getCurrentProfile(line);
  (line.profiles || []).forEach((profile) => {
    const isActive = activeProfile && profile.id === activeProfile.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `profile-chip${isActive ? ' active' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(isActive));
    btn.textContent = profile.label;
    btn.addEventListener('click', () => {
      if (state.activeProfileId === profile.id) return;
      state.activeProfileId = profile.id;
      renderProfileSelector(line);
      renderRecommendedCodes(line);
      markSoapStale();
    });
    wrap.appendChild(btn);
  });
}

function renderClinicalAlerts(line = getCurrentCareLine()) {
  const container = document.getElementById('clinical-alerts');
  if (!container) return;

  const profile = getCurrentProfile(line);
  const { alerts } = resolveSoapClinicalContext(line, profile, state.vitalsValues, state.checkedItems);
  container.innerHTML = '';

  if (alerts.length === 0) {
    container.classList.add('hidden');
    return;
  }

  container.classList.remove('hidden');
  alerts.forEach((alert) => {
    const div = document.createElement('div');
    div.className = `alert-banner ${alert.severity}`;
    const icon = alert.severity === 'danger' ? '⚠' : '!';
    div.innerHTML = `
      <span class="alert-title"><span aria-hidden="true">${icon}</span> ${alert.title}</span>
      <span class="alert-msg">${alert.message}</span>
    `;
    container.appendChild(div);
  });
}

function renderChecklist(line) {
  const list = document.getElementById('checklist-list');
  list.innerHTML = '';

  line.indicatorChecklist.forEach((item) => {
    const isChecked = state.checkedItems.has(item.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `check-item${isChecked ? ' checked' : ''}`;
    btn.innerHTML = `
      <span class="check-box" aria-hidden="true">${isChecked ? '✓' : ''}</span>
      <span class="check-text">
        <span class="check-label">${item.label}</span>
        <span class="check-hint">${item.hint}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      if (state.checkedItems.has(item.id)) state.checkedItems.delete(item.id);
      else state.checkedItems.add(item.id);
      renderChecklist(line);
      renderRecommendedCodes(line);
      markSoapStale();
    });
    list.appendChild(btn);
  });

  const total = line.indicatorChecklist.length;
  const done = line.indicatorChecklist.filter((i) => state.checkedItems.has(i.id)).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const card = document.getElementById('checklist-card');
  const scoreEl = document.getElementById('checklist-score');
  const fillEl = document.getElementById('checklist-progress');
  const statusEl = document.getElementById('checklist-status-text');

  scoreEl.textContent = `${done}/${total}`;
  fillEl.style.width = `${pct}%`;

  const complete = done === total && total > 0;
  card.classList.toggle('complete', complete);
  if (complete) {
    statusEl.textContent = 'Todos os itens marcados como realizados nesta consulta.';
  } else if (done === 0) {
    statusEl.textContent = 'Marque apenas o que foi realmente feito/conferido nesta consulta';
  } else {
    statusEl.textContent = `${done} realizado(s) • ${total - done} sairá(ão) como "a verificar" no Plano.`;
  }
}

function renderVitals(line) {
  const grid = document.getElementById('vitals-grid');
  grid.innerHTML = '';

  line.vitalsFields.forEach((field) => {
    const box = document.createElement('div');
    box.className = 'vital-box';
    const inputId = `vital-${line.id}-${field.key}`;
    box.innerHTML = `
      <label for="${inputId}">${field.label}</label>
      <input id="${inputId}" type="text" inputmode="${field.inputMode || 'text'}" placeholder="${field.placeholder}" value="${state.vitalsValues[field.key] || ''}" />
    `;
    box.querySelector('input').addEventListener('input', (e) => {
      state.vitalsValues[field.key] = e.target.value;
      renderClinicalAlerts(line);
      renderRecommendedCodes(line);
      markSoapStale();
    });
    grid.appendChild(box);
  });
}

function renderQuickFindings(line) {
  const wrap = document.getElementById('quick-findings');
  wrap.innerHTML = '';

  line.quickFindings.forEach((text) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `toggle-chip${state.selectedFindings.has(text) ? ' active' : ''}`;
    btn.textContent = text;
    btn.addEventListener('click', () => {
      if (state.selectedFindings.has(text)) state.selectedFindings.delete(text);
      else state.selectedFindings.add(text);
      btn.classList.toggle('active');
      markSoapStale();
    });
    wrap.appendChild(btn);
  });
}

function renderRecommendedCodes(line) {
  const wrap = document.getElementById('recommended-codes');
  const warningEl = document.getElementById('code-warning');
  wrap.innerHTML = '';

  const profile = getCurrentProfile(line);
  const { codes, codeWarning } = resolveSoapClinicalContext(line, profile, state.vitalsValues, state.checkedItems);
  codes.forEach((codeVal) => {
    const info = APS_CODES.find((c) => c.code === codeVal);
    const sys = info ? info.system : 'CÓD';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rec-code-btn';
    btn.title = info ? `${info.title} — toque para copiar` : 'Toque para copiar';
    btn.innerHTML = `
      <span class="rec-code-val">${codeVal}</span>
      <span class="rec-code-sys">${sys}</span>
    `;
    btn.addEventListener('click', () => {
      copyText(codeVal, `Código ${codeVal} copiado!`);
    });
    wrap.appendChild(btn);
  });

  if (warningEl) {
    if (codeWarning) {
      warningEl.textContent = `⚠ ${codeWarning}`;
      warningEl.classList.remove('hidden');
    } else {
      warningEl.textContent = '';
      warningEl.classList.add('hidden');
    }
  }
}

function buildSoapText() {
  const line = getCurrentCareLine();
  const profile = getCurrentProfile(line);
  const complaint = document.getElementById('soap-complaint').value.trim() || line.defaultComplaint;
  const notes = document.getElementById('soap-notes').value.trim();
  const ctx = resolveSoapClinicalContext(line, profile, state.vitalsValues, state.checkedItems);
  const { alerts, codes, assessment, codeWarning } = ctx;

  const vitalsLines = line.vitalsFields
    .map((f) => {
      const val = (state.vitalsValues[f.key] || '').trim();
      return val ? `${f.label}: ${val}` : '';
    })
    .filter(Boolean);

  const selectedList = [...state.selectedFindings];
  const checkedLabels = line.indicatorChecklist
    .filter((item) => state.checkedItems.has(item.id))
    .map((item) => item.label);
  const pendingLabels = line.indicatorChecklist
    .filter((item) => !state.checkedItems.has(item.id))
    .map((item) => item.pendingLabel || item.label);

  const objParts = [];
  if (vitalsLines.length > 0) objParts.push(vitalsLines.join(' | '));
  else objParts.push('Sinais vitais registrados em campo próprio do prontuário.');
  if (selectedList.length > 0) objParts.push(selectedList.join('. ') + '.');
  if (checkedLabels.length > 0) {
    objParts.push(`Verificado/realizado nesta consulta: ${checkedLabels.join('; ')}.`);
  }

  const codesStr = codes.join(', ');
  const assessParts = [assessment];

  if (alerts.length > 0) {
    assessParts.push('ALERTA CLÍNICO:');
    alerts.forEach((a) => assessParts.push(`- ${a.message}`));
  } else {
    assessParts.push('Sem sinais de alarme identificados nos dados registrados.');
  }
  assessParts.push(`Códigos sugeridos (${profile ? profile.label : line.label}): ${codesStr}.`);
  if (codeWarning) {
    assessParts.push(`Nota de codificação: ${codeWarning}`);
  }

  const planParts = [];
  alerts.forEach((a) => {
    if (a.plan) planParts.push(`ALERTA — ${a.plan}`);
  });
  if (notes) planParts.push(notes);
  if (planParts.length === 0) {
    planParts.push('Mantido seguimento na UBS, orientações de autocuidado e sinais de alarme.');
  }
  if (pendingLabels.length > 0) {
    planParts.push(`A verificar na próxima consulta: ${pendingLabels.join('; ')}.`);
  }

  const output = [
    `[${line.label.toUpperCase()}${profile ? ` — ${profile.label.toUpperCase()}` : ''} | APS BOLSO | ${formatDateBR(new Date())}]`,
    '',
    `S (Subjetivo):`,
    complaint,
    '',
    `O (Objetivo):`,
    objParts.join('\n'),
    '',
    `A (Avaliação):`,
    assessParts.join('\n'),
    '',
    `P (Plano):`,
    planParts.join('\n')
  ].join('\n');

  return output;
}

function setupSoapActions() {
  const genBtn = document.getElementById('generate-soap-btn');
  const copyBtn = document.getElementById('copy-soap-btn');
  const clearBtn = document.getElementById('clear-soap-btn');
  const outputCard = document.getElementById('soap-output-card');
  const outputEl = document.getElementById('soap-output');
  const complaintEl = document.getElementById('soap-complaint');
  const notesEl = document.getElementById('soap-notes');

  complaintEl.addEventListener('input', markSoapStale);
  notesEl.addEventListener('input', markSoapStale);

  genBtn.addEventListener('click', async () => {
    const line = getCurrentCareLine();
    const profile = getCurrentProfile(line);
    const text = buildSoapText();
    outputEl.value = text;
    outputCard.classList.remove('hidden');
    setSoapStale(false);
    outputCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    trackSoapGenerated(line.id, profile ? profile.id : '');
    await copyText(text, 'Evolução SOAP copiada!');
  });

  copyBtn.addEventListener('click', async () => {
    const line = getCurrentCareLine();
    if (state.soapStale) {
      showToast('Atenção: texto desatualizado — gere novamente após alterações.');
    }
    const copied = await copyText(outputEl.value.trim(), state.soapStale ? 'Texto anterior copiado (desatualizado).' : 'SOAP copiado novamente!');
    if (copied) trackSoapCopied(line.id);
  });

  clearBtn.addEventListener('click', () => {
    state.checkedItems.clear();
    state.selectedFindings.clear();
    state.vitalsValues = {};
    outputEl.value = '';
    outputCard.classList.add('hidden');
    setSoapStale(false);
    renderActiveCareLine();
    showToast('Formulário limpo.');
  });
}

/* Codes Search View */
function setupCodesView() {
  const searchInput = document.getElementById('code-search');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const filterBtns = document.querySelectorAll('#code-filters .filter-pill');

  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('visible', state.searchQuery.length > 0);
    renderCodes();
  });

  clearSearchBtn.addEventListener('click', () => {
    state.searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.classList.remove('visible');
    searchInput.focus();
    renderCodes();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.codeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderCodes();
    });
  });

  renderCodes();
}

function getFilteredCodes() {
  const q = normalizeText(state.searchQuery);
  return APS_CODES.filter((item) => {
    if (state.codeFilter === 'FAV' && !state.favorites.has(item.code)) return false;
    if (state.codeFilter !== 'TODOS' && state.codeFilter !== 'FAV' && item.system !== state.codeFilter) {
      return false;
    }
    if (!q) return true;
    const haystack = normalizeText(`${item.code} ${item.system} ${item.title} ${item.category} ${item.tip} ${item.keywords}`);
    return haystack.includes(q);
  });
}

function sysBadgeClass(system) {
  if (system === 'CIAP-2') return 'ciap';
  if (system === 'CID-10') return 'cid';
  return 'sigtap';
}

function renderCodes() {
  const list = document.getElementById('codes-list');
  const countEl = document.getElementById('codes-count');
  const favHint = document.getElementById('fav-limit-hint');
  const items = getFilteredCodes();

  countEl.textContent = `${items.length} código${items.length === 1 ? '' : 's'}`;
  favHint.textContent = `${state.favorites.size} favorito${state.favorites.size === 1 ? '' : 's'}`;

  list.innerHTML = '';

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'card empty-state';
    empty.textContent =
      state.codeFilter === 'FAV'
        ? 'Nenhum código favoritado ainda. Toque na estrela ★ dos códigos que você mais usa.'
        : 'Nenhum código encontrado para essa busca. Tente outro termo (ex.: HAS, DM, sífilis, W78).';
    list.appendChild(empty);
    return;
  }

  items.forEach((item) => {
    const isFav = state.favorites.has(item.code);
    const card = document.createElement('article');
    card.className = 'code-card';
    card.innerHTML = `
      <div class="code-card-top">
        <div class="code-badges">
          <span class="code-number">${item.code}</span>
          <span class="sys-badge ${sysBadgeClass(item.system)}">${item.system}</span>
        </div>
        <span class="cat-badge">${item.category}</span>
      </div>
      <h3 class="code-title">${item.title}</h3>
      <p class="code-tip">${item.tip}</p>
      <div class="code-actions">
        <button type="button" class="fav-btn${isFav ? ' active' : ''}" aria-label="${isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}">${isFav ? '★' : '☆'}</button>
        <button type="button" class="copy-code-btn">Copiar código</button>
      </div>
    `;

    card.querySelector('.fav-btn').addEventListener('click', () => {
      if (state.favorites.has(item.code)) {
        state.favorites.delete(item.code);
        saveFavorites();
        renderCodes();
        showToast('Removido dos favoritos.');
        return;
      }

      state.favorites.add(item.code);
      saveFavorites();
      renderCodes();
      showToast(`★ ${item.code} salvo nos favoritos!`);
    });

    card.querySelector('.copy-code-btn').addEventListener('click', () => {
      copyText(`${item.code} — ${item.title} (${item.system})`, `Código ${item.code} copiado!`);
    });

    list.appendChild(card);
  });
}

/* Calculators View */
function setupCalculators() {
  const segBtns = document.querySelectorAll('.seg-btn');
  const panels = document.querySelectorAll('.calc-panel');

  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = `calc-${btn.dataset.calc}`;
      segBtns.forEach((b) => b.classList.toggle('active', b === btn));
      panels.forEach((p) => p.classList.toggle('active', p.id === target));
    });
  });

  // 1. DUM -> IG & DPP
  document.getElementById('calc-dum-btn').addEventListener('click', () => {
    const val = document.getElementById('dum-input').value;
    const dum = parseLocalDate(val);
    if (!dum) {
      showToast('Selecione uma data de DUM válida.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - dum) / 86400000);

    if (diffDays < 0) {
      showToast('A DUM não pode estar no futuro.');
      return;
    }
    if (diffDays > 315) {
      showToast('DUM muito antiga (> 45 semanas). Confira a data.');
      return;
    }

    const weeks = Math.floor(diffDays / 7);
    const remDays = diffDays % 7;

    const dpp = new Date(dum);
    dpp.setDate(dpp.getDate() + 280);
    const remaining = Math.floor((dpp - today) / 86400000);

    let trimester = '1º trimestre';
    let conduct =
      'Captação precoce (< 12 sem): abrir pré-natal no PEC, ofertar testes rápidos (Sífilis, HIV, Hep B/C), solicitar exames de 1º trimestre e iniciar ácido fólico.';
    if (weeks >= 14 && weeks < 28) {
      trimester = '2º trimestre';
      conduct =
        'Manter consultas regulares, reforçar odontologia, checar vacina dTpa a partir da 20ª semana e solicitar TOTG 75g entre 24–28 semanas (se aplicável).';
    } else if (weeks >= 28) {
      trimester = '3º trimestre';
      conduct =
        'Repetir exames/testes rápidos do 3º trimestre, revisar plano de parto, sinais de trabalho de parto/alarme e vincular maternidade de referência.';
    }

    const resultBox = document.getElementById('dum-result');
    resultBox.classList.remove('hidden', 'warn');
    if (weeks >= 41) resultBox.classList.add('warn');

    document.getElementById('dum-ig-value').textContent = `${weeks}s ${remDays}d`;
    document.getElementById('dum-trimester').textContent = trimester;
    document.getElementById('dum-dpp-value').textContent = formatDateBR(dpp);
    document.getElementById('dum-remaining-value').textContent =
      remaining >= 0 ? `${remaining} dias` : `${Math.abs(remaining)}d pós-DPP`;
    document.getElementById('dum-conduct').textContent = conduct;

    state.lastDumSummary = `DUM: ${formatDateBR(dum)} | IG: ${weeks} semanas e ${remDays} dias (${trimester}) | DPP estimada (Naegele): ${formatDateBR(dpp)}.`;
  });

  document.getElementById('copy-dum-btn').addEventListener('click', () => {
    copyText(state.lastDumSummary, 'Resumo obstétrico copiado!');
  });

  // 2. IMC Adulto & Idoso
  document.getElementById('calc-imc-btn').addEventListener('click', () => {
    const peso = parseFloat(String(document.getElementById('imc-peso').value).replace(',', '.'));
    const alturaCm = parseFloat(String(document.getElementById('imc-altura').value).replace(',', '.'));
    const isIdoso = document.getElementById('imc-idoso').checked;

    if (!peso || peso <= 0 || peso > 350 || !alturaCm || alturaCm < 40 || alturaCm > 250) {
      showToast('Informe peso e altura válidos.');
      return;
    }

    const alturaM = alturaCm / 100;
    const imc = peso / (alturaM * alturaM);
    const imcFixed = imc.toFixed(1).replace('.', ',');

    let classification = '';
    let note = '';
    let boxTone = '';

    if (isIdoso) {
      if (imc <= 22) {
        classification = 'Baixo peso (Idoso)';
        note = 'Critério Lipschitz/MS (≥ 60 anos): ≤ 22,0. Investigar perda ponderal involuntária, ingestão proteica e funcionalidade.';
        boxTone = 'warn';
      } else if (imc < 27) {
        classification = 'Adequado / Eutrófico';
        note = 'Critério Lipschitz/MS (≥ 60 anos): 22,1 a 26,9. Manter alimentação equilibrada e estímulo à atividade física.';
      } else {
        classification = 'Sobrepeso (Idoso)';
        note = 'Critério Lipschitz/MS (≥ 60 anos): ≥ 27,0. Orientar hábitos saudáveis respeitando preservação de massa muscular.';
        boxTone = 'warn';
      }
    } else {
      if (imc < 18.5) {
        classification = 'Baixo peso';
        note = 'Classificação OMS adulto (< 18,5). Avaliar nutrição, comorbidades e suporte multiprofissional.';
        boxTone = 'warn';
      } else if (imc < 25) {
        classification = 'Eutrofia (Adequado)';
        note = 'Classificação OMS adulto (18,5 a 24,9). Estimular manutenção de hábitos saudáveis.';
      } else if (imc < 30) {
        classification = 'Sobrepeso';
        note = 'Classificação OMS adulto (25,0 a 29,9). Reforçar alimentação balanceada e atividade física regular.';
        boxTone = 'warn';
      } else if (imc < 35) {
        classification = 'Obesidade Grau I';
        note = 'Classificação OMS adulto (30,0 a 34,9). Rastrear HAS, DM e dislipidemia; ofertar cuidado longitudinal.';
        boxTone = 'danger';
      } else if (imc < 40) {
        classification = 'Obesidade Grau II';
        note = 'Classificação OMS adulto (35,0 a 39,9). Plano terapêutico intensivo com equipe multiprofissional.';
        boxTone = 'danger';
      } else {
        classification = 'Obesidade Grau III';
        note = 'Classificação OMS adulto (≥ 40,0). Avaliar risco cardiovascular e critérios de encaminhamento especializado.';
        boxTone = 'danger';
      }
    }

    const resultBox = document.getElementById('imc-result');
    resultBox.classList.remove('hidden', 'warn', 'danger');
    if (boxTone) resultBox.classList.add(boxTone);

    document.getElementById('imc-value').textContent = `${imcFixed} kg/m²`;
    document.getElementById('imc-class').textContent = classification;
    document.getElementById('imc-note').textContent = note;

    const refLabel = isIdoso ? 'Lipschitz/MS (idoso ≥60)' : 'OMS (adulto)';
    state.lastImcSummary = `Peso: ${peso} kg | Altura: ${alturaCm} cm | IMC: ${imcFixed} kg/m² — ${classification} (${refLabel}).`;
  });

  document.getElementById('copy-imc-btn').addEventListener('click', () => {
    copyText(state.lastImcSummary, 'Resumo de IMC copiado!');
  });

  // 3. Puericultura 0–24 meses
  document.getElementById('calc-pue-btn').addEventListener('click', () => {
    const val = document.getElementById('pue-dob-input').value;
    const dob = parseLocalDate(val);
    if (!dob) {
      showToast('Selecione a data de nascimento.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.floor((today - dob) / 86400000);
    if (days < 0) {
      showToast('A data de nascimento não pode estar no futuro.');
      return;
    }

    const approxMonths = Math.floor(days / 30.4375);
    const ageLabel = days < 60 ? `${days} dias` : `${approxMonths} meses (${days}d)`;

    const resultBox = document.getElementById('pue-result');
    resultBox.classList.remove('hidden', 'warn', 'danger');

    const tagEl = document.getElementById('pue-window-tag');
    const alertEl = document.getElementById('pue-alert');

    if (days <= 30) {
      resultBox.classList.add('warn');
      tagEl.textContent = 'Janela < 30 dias';
      alertEl.textContent = `ATENÇÃO: Criança na janela obrigatória da 1ª consulta presencial até 30 dias de vida. Restam ${30 - days} dia(s) para cumprir o prazo!`;
    } else if (approxMonths <= 24) {
      tagEl.textContent = 'Elegível (≤ 24m)';
      alertEl.textContent =
        'Dentro do público do indicador de Desenvolvimento Infantil (até 24 meses). Confira peso, estatura, PC, vacinas e marcos na Caderneta.';
    } else {
      tagEl.textContent = 'Acima de 24 meses';
      alertEl.textContent =
        'Criança acima de 24 meses: fora do denominador do indicador de desenvolvimento infantil (<= 24m), mas manter seguimento de saúde anual.';
    }

    const milestones = [
      { label: '1ª sem', maxDays: 10 },
      { label: '1 mês', maxDays: 30 },
      { label: '2 meses', maxDays: 60 },
      { label: '4 meses', maxDays: 122 },
      { label: '6 meses', maxDays: 183 },
      { label: '9 meses', maxDays: 274 },
      { label: '12 meses', maxDays: 365 },
      { label: '18 meses', maxDays: 548 },
      { label: '24 meses', maxDays: 730 }
    ];

    let nextMarked = false;
    const tl = document.getElementById('pue-timeline');
    tl.innerHTML = '';
    milestones.forEach((ms) => {
      const div = document.createElement('div');
      let cls = 'tl-item';
      if (days >= ms.maxDays) {
        cls += ' done';
      } else if (!nextMarked) {
        cls += ' next';
        nextMarked = true;
      }
      div.className = cls;
      div.textContent = ms.label;
      tl.appendChild(div);
    });

    document.getElementById('pue-age-value').textContent = ageLabel;
    state.lastPueSummary = `DN: ${formatDateBR(dob)} | Idade: ${ageLabel} | Status indicador APS: ${tagEl.textContent}.`;
  });

  document.getElementById('copy-pue-btn').addEventListener('click', () => {
    copyText(state.lastPueSummary, 'Resumo de puericultura copiado!');
  });
}

/* Indicators & Funnel View */
function setupIndicatorsView() {
  const accordion = document.getElementById('indicators-accordion');
  accordion.innerHTML = '';

  INDICATORS_GUIDE.forEach((item, index) => {
    const el = document.createElement('article');
    el.className = `acc-item${index === 0 ? ' open' : ''}`;
    el.innerHTML = `
      <button type="button" class="acc-trigger" aria-expanded="${index === 0}">
        <div class="acc-title-wrap">
          <span class="acc-title">${item.title}</span>
          <span class="acc-badge">${item.badge}</span>
        </div>
        <span class="acc-chevron" aria-hidden="true">▾</span>
      </button>
      <div class="acc-body">
        <p class="acc-summary">${item.summary}</p>
        <ul class="acc-rules">
          ${item.rules.map((r) => `<li>${r}</li>`).join('')}
        </ul>
      </div>
    `;

    const trigger = el.querySelector('.acc-trigger');
    trigger.addEventListener('click', () => {
      const open = el.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(open));
    });

    accordion.appendChild(el);
  });

  document.getElementById('share-app-btn').addEventListener('click', async () => {
    const url = window.location.href;
    const text = `${CONFIG.shareMessage} ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: CONFIG.appName, text: CONFIG.shareMessage, url });
        return;
      } catch {
        // user cancelled or fallback
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  });
}

/* PWA Service Worker & Install Prompt */
function setupInstallPrompt() {
  const installBtn = document.getElementById('install-pwa-btn');
  if (!installBtn) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      // ignore
    }
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // offline/local file mode ignores SW registration errors
    });
  }
}

/* Init */
function init() {
  loadState();
  setupNavigation();
  renderCareCarousel();
  renderActiveCareLine();
  setupSoapActions();
  setupCodesView();
  setupCalculators();
  setupIndicatorsView();
  setupInstallPrompt();
  initTelemetry();
  trackCareLineOpen(state.activeCareLineId);
  registerServiceWorker();
}

init();
