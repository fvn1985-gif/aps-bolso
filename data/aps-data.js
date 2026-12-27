export const CONFIG = {
  appName: 'APS Bolso',
  brandSubtitle: 'Atenção Primária • Processamento local',
  telemetry: {
    enabled: true,
    endpoint: '',
    goatcounterUrl: ''
  },
  shareMessage:
    'Conheci o APS Bolso — ferramenta gratuita de celular para quem trabalha em UBS: monta evolução SOAP com alertas clínicos, busca códigos CIAP-2/CID-10/SIGTAP e funciona offline. Processamento local: dado clínico não sai do aparelho.'
};

export const CARE_LINES = [
  {
    id: 'prenatal',
    label: 'Pré-Natal',
    shortLabel: 'Pré-Natal',
    icon: '🤰',
    defaultComplaint: 'Comparece para consulta de acompanhamento de pré-natal de risco habitual.',
    defaultAssessment: 'Gestação de risco habitual em acompanhamento na APS.',
    profiles: [
      {
        id: 'primigesta',
        label: 'Primigesta',
        codes: ['W78', 'Z34.0', '03.01.01.011-0'],
        assessment: 'Gestação de risco habitual (primigesta) em acompanhamento na APS.'
      },
      {
        id: 'multigesta',
        label: 'Multigesta',
        codes: ['W78', 'Z34.8', '03.01.01.011-0'],
        assessment: 'Gestação de risco habitual (multigesta) em acompanhamento na APS.'
      },
      {
        id: 'alto_risco',
        label: 'Alto Risco',
        codes: ['W84', 'Z35.9', '03.01.01.011-0'],
        assessment: 'Gestação de alto risco em acompanhamento compartilhado na APS.'
      }
    ],
    conditionalCodes: {
      pn_tr: ['02.14.01.007-4', '02.14.01.004-0']
    },
    vitalsFields: [
      { key: 'pa', label: 'PA (mmHg)', placeholder: '110/70', inputMode: 'text' },
      { key: 'peso', label: 'Peso (kg)', placeholder: '68,5', inputMode: 'decimal' },
      { key: 'ig', label: 'IG (sem)', placeholder: '22s 3d', inputMode: 'text' },
      { key: 'au', label: 'AU (cm)', placeholder: '22', inputMode: 'decimal' },
      { key: 'bcf', label: 'BCF (bpm)', placeholder: '142', inputMode: 'numeric' }
    ],
    quickFindings: [
      'Nega sangramento ou perda de líquido',
      'Refere movimentos fetais presentes',
      'Nega cefaleia, escotomas ou epigastralgia',
      'Suplementação de ferro e ácido fólico mantida',
      'Carteira da gestante atualizada',
      'Testes rápidos realizados/conferidos',
      'Orientações sobre sinais de alarme',
      'Solicitado exames do trimestre',
      'Agendado retorno de pré-natal'
    ],
    indicatorChecklist: [
      { id: 'pn_cap', label: 'Captação até 12 semanas', pendingLabel: 'Verificar captação precoce e registrar DUM/IG no PEC', hint: 'Registrar DUM e IG no PEC' },
      { id: 'pn_pa', label: 'PA, peso e altura uterina aferidos', pendingLabel: 'Aferir e registrar PA, peso e altura uterina', hint: 'Lançar em Medições do PEC' },
      { id: 'pn_tr', label: 'Testes rápidos (Sífilis, HIV, Hep B/C)', pendingLabel: 'Ofertar/conferir testes rápidos (Sífilis, HIV, Hep B/C)', hint: 'Registrar resultado e SIGTAP' },
      { id: 'pn_odonto', label: 'Encaminhamento odontológico feito', pendingLabel: 'Avaliar/realizar encaminhamento odontológico', hint: 'Fortalece o cuidado compartilhado' },
      { id: 'pn_vac', label: 'Situação vacinal (dTpa, Hep B, Influenza)', pendingLabel: 'Conferir situação vacinal (dTpa, Hep B, Influenza)', hint: 'Conferir a partir da 20ª semana' }
    ],
    recommendedCodes: ['W78', 'Z34.0', '03.01.01.011-0']
  },
  {
    id: 'puericultura',
    label: 'Puericultura',
    shortLabel: 'Puericultura',
    icon: '👶',
    defaultComplaint: 'Comparece para consulta programada de puericultura e avaliação do crescimento e desenvolvimento.',
    defaultAssessment: 'Criança em acompanhamento de puericultura na APS, desenvolvimento compatível com a faixa etária.',
    profiles: [
      {
        id: 'rotina',
        label: 'Rotina 0–24m',
        codes: ['A98', 'Z00.1', '03.01.01.003-0', '01.01.04.002-4'],
        assessment: 'Criança em acompanhamento de puericultura na APS, desenvolvimento compatível com a faixa etária.'
      },
      {
        id: 'atraso',
        label: 'Alerta crescimento',
        codes: ['T10', 'Z00.1', '03.01.01.003-0', '01.01.04.002-4'],
        assessment: 'Criança em puericultura com alerta na curva de crescimento para investigação e seguimento próximo.'
      }
    ],
    vitalsFields: [
      { key: 'idade', label: 'Idade', placeholder: '4m 12d', inputMode: 'text' },
      { key: 'peso', label: 'Peso (kg)', placeholder: '6,8', inputMode: 'decimal' },
      { key: 'estatura', label: 'Estatura (cm)', placeholder: '64', inputMode: 'decimal' },
      { key: 'pc', label: 'PC (cm)', placeholder: '41,5', inputMode: 'decimal' },
      { key: 'temp', label: 'Temp (°C)', placeholder: '36,5', inputMode: 'decimal' }
    ],
    quickFindings: [
      'Em aleitamento materno exclusivo',
      'Alimentação complementar orientada',
      'Marcos do desenvolvimento preservados',
      'Curvas de crescimento na Caderneta atualizadas',
      'Carteira de vacinação conferida/em dia',
      'Sem sinais de desidratação ou esforço respiratório',
      'Higiene oral e prevenção de acidentes orientadas',
      'Suplementação de ferro/vitamina A orientada',
      'Agendado retorno de puericultura'
    ],
    indicatorChecklist: [
      { id: 'pue_30d', label: '1ª consulta presencial até 30 dias', pendingLabel: 'Verificar realização da 1ª consulta presencial até 30 dias', hint: 'Obrigatória na janela < 30 dias' },
      { id: 'pue_antro', label: 'Peso, estatura e perímetro cefálico', pendingLabel: 'Aferir e registrar peso, estatura e perímetro cefálico', hint: 'Registrar no campo Antropometria' },
      { id: 'pue_vac', label: 'Caderneta de vacinação conferida', pendingLabel: 'Conferir caderneta de vacinação', hint: 'Registrar doses em atraso se houver' },
      { id: 'pue_marcos', label: 'Marcos do desenvolvimento avaliados', pendingLabel: 'Avaliar marcos do desenvolvimento na Caderneta', hint: 'Anotar na Caderneta da Criança' },
      { id: 'pue_ret', label: 'Próximo retorno agendado', pendingLabel: 'Agendar próximo retorno de puericultura', hint: 'Manter mínimo de 9 consultas até 24m' }
    ],
    recommendedCodes: ['A98', 'Z00.1', '03.01.01.003-0', '01.01.04.002-4']
  },
  {
    id: 'hipertensao',
    label: 'Hipertensão',
    shortLabel: 'Hipertensão',
    icon: '💓',
    defaultComplaint: 'Comparece para acompanhamento de hipertensão arterial sistêmica e renovação de receita.',
    defaultAssessment: 'Hipertensão arterial sistêmica sem complicações em acompanhamento na APS.',
    profiles: [
      {
        id: 'has_simples',
        label: 'Sem complicações',
        codes: ['K86', 'I10', '03.01.01.003-0', '03.01.10.003-9'],
        assessment: 'Hipertensão arterial sistêmica sem complicações em acompanhamento na APS.'
      },
      {
        id: 'has_comp',
        label: 'Com complicações',
        codes: ['K87', '03.01.01.003-0', '03.01.10.003-9'],
        assessment:
          'Hipertensão arterial sistêmica com complicações em acompanhamento na APS (especificar CID-10 conforme órgão-alvo: I11 cardíaca, I12 renal, I13 cardiorrenal).'
      }
    ],
    vitalsFields: [
      { key: 'pa', label: 'PA (mmHg)', placeholder: '130/80', inputMode: 'text' },
      { key: 'fc', label: 'FC (bpm)', placeholder: '74', inputMode: 'numeric' },
      { key: 'peso', label: 'Peso (kg)', placeholder: '78', inputMode: 'decimal' },
      { key: 'altura', label: 'Altura (cm)', placeholder: '170', inputMode: 'numeric' },
      { key: 'imc', label: 'IMC', placeholder: '27,0', inputMode: 'decimal' }
    ],
    quickFindings: [
      'Boa adesão ao tratamento medicamentoso',
      'Nega cefaleia, dor torácica ou dispneia',
      'Sem edema em membros inferiores',
      'Reforçadas orientações de redução de sódio',
      'Orientada prática regular de atividade física',
      'Receita de uso contínuo renovada',
      'Solicitados exames laboratoriais anuais',
      'Agendado retorno semestral'
    ],
    indicatorChecklist: [
      { id: 'has_pa', label: 'PA aferida e registrada no PEC', pendingLabel: 'Aferir e registrar PA no PEC', hint: 'Lançar valor numérico em Medições' },
      { id: 'has_antro', label: 'Peso e altura atualizados', pendingLabel: 'Atualizar peso e altura', hint: 'Permite cálculo automático de IMC' },
      { id: 'has_cons', label: 'Consulta médica/enfermagem no semestre', pendingLabel: 'Garantir consulta médica/enfermagem no semestre', hint: 'Garante vínculo e continuidade' },
      { id: 'has_adesao', label: 'Adesão medicamentosa checada', pendingLabel: 'Checar adesão medicamentosa', hint: 'Verificar uso regular da prescrição' },
      { id: 'has_vd', label: 'Visitas ACS e educação em saúde', pendingLabel: 'Reforçar visita do ACS e educação em saúde', hint: 'Apoia o controle pressórico' }
    ],
    recommendedCodes: ['K86', 'I10', '03.01.01.003-0', '03.01.10.003-9']
  },
  {
    id: 'diabetes',
    label: 'Diabetes',
    shortLabel: 'Diabetes',
    icon: '🩸',
    defaultComplaint: 'Comparece para consulta de acompanhamento de diabetes mellitus e avaliação de controle glicêmico.',
    defaultAssessment: 'Diabetes mellitus tipo 2 em acompanhamento na APS.',
    profiles: [
      {
        id: 'dm2',
        label: 'DM Tipo 2',
        codes: ['T90', 'E11', '02.02.01.050-3', '02.14.01.001-5'],
        assessment: 'Diabetes mellitus tipo 2 em acompanhamento na APS.'
      },
      {
        id: 'dm1',
        label: 'DM Tipo 1',
        codes: ['T89', 'E10', '02.02.01.050-3', '02.14.01.001-5'],
        assessment: 'Diabetes mellitus tipo 1 em acompanhamento na APS.'
      }
    ],
    vitalsFields: [
      { key: 'hgt', label: 'HGT (mg/dL)', placeholder: '126', inputMode: 'numeric' },
      { key: 'hba1c', label: 'HbA1c (%)', placeholder: '7,1', inputMode: 'decimal' },
      { key: 'pa', label: 'PA (mmHg)', placeholder: '128/78', inputMode: 'text' },
      { key: 'peso', label: 'Peso (kg)', placeholder: '82', inputMode: 'decimal' },
      { key: 'altura', label: 'Altura (cm)', placeholder: '172', inputMode: 'numeric' }
    ],
    quickFindings: [
      'Nega episódios de hipoglicemia ou poliúria',
      'Boa adesão à medicação prescrita',
      'Pés inspecionados sem lesões ou fissuras',
      'Sensibilidade protetora preservada',
      'Solicitada hemoglobina glicada (HbA1c)',
      'Reforçadas orientações nutricionais',
      'Orientado cuidado diário com os pés',
      'Agendado retorno no semestre'
    ],
    indicatorChecklist: [
      { id: 'dm_hba1c', label: 'HbA1c solicitada/avaliada no semestre', pendingLabel: 'Solicitar/avaliar HbA1c no semestre', hint: 'Não esquecer de lançar o resultado' },
      { id: 'dm_pa', label: 'PA aferida e lançada no PEC', pendingLabel: 'Aferir e registrar PA no PEC', hint: 'Meta geral < 130/80 mmHg' },
      { id: 'dm_pes', label: 'Exame físico dos pés realizado', pendingLabel: 'Realizar exame físico dos pés', hint: 'Inspeção + sensibilidade/pulsos' },
      { id: 'dm_antro', label: 'Peso e altura atualizados', pendingLabel: 'Atualizar peso e altura', hint: 'Apoia meta nutricional e risco CV' },
      { id: 'dm_adesao', label: 'Adesão e hipoglicemias revisadas', pendingLabel: 'Revisar adesão e episódios de hipoglicemia', hint: 'Ajustar plano se houver alertas' }
    ],
    recommendedCodes: ['T90', 'E11', '02.02.01.050-3', '02.14.01.001-5']
  },
  {
    id: 'preventivo',
    label: 'Preventivo',
    shortLabel: 'Preventivo',
    icon: '🩺',
    defaultComplaint: 'Comparece para coleta de exame citopatológico do colo do útero (preventivo) e rastreamento.',
    defaultAssessment: 'Rastreamento de câncer do colo do útero conforme faixa etária preconizada.',
    profiles: [
      {
        id: 'rotina_prev',
        label: 'Rastreamento rotina',
        codes: ['Z12.4', '02.01.02.003-3'],
        assessment: 'Rastreamento de câncer do colo do útero conforme faixa etária preconizada.'
      },
      {
        id: 'alt_prev',
        label: 'Citologia alterada',
        codes: ['X86', '02.01.02.003-3'],
        assessment: 'Seguimento de alteração citológica do colo do útero na APS.'
      }
    ],
    vitalsFields: [
      { key: 'dum', label: 'DUM', placeholder: '10/12/2026', inputMode: 'text' },
      { key: 'pa', label: 'PA (mmHg)', placeholder: '118/76', inputMode: 'text' },
      { key: 'peso', label: 'Peso (kg)', placeholder: '63', inputMode: 'decimal' },
      { key: 'altura', label: 'Altura (cm)', placeholder: '162', inputMode: 'numeric' }
    ],
    quickFindings: [
      'Sem uso de duchas/cremes vaginais nas últimas 48h',
      'Abstinência sexual orientada cumprida',
      'Especular: colo epitelizado, sem lesões macroscópicas',
      'Coleta ectocervical e endocervical realizada sem intercorrências',
      'Lâmina identificada e acondicionada corretamente',
      'Orientada sobre retorno para buscar resultado',
      'Avaliada indicação de mamografia / rastreamento',
      'Testes rápidos ofertados'
    ],
    indicatorChecklist: [
      { id: 'prev_faixa', label: 'Faixa etária alvo (25 a 64 anos)', pendingLabel: 'Conferir periodicidade do rastreamento (25 a 64 anos)', hint: 'Conferir periodicidade no PEC' },
      { id: 'prev_sigtap', label: 'SIGTAP de coleta lançado', pendingLabel: 'Lançar SIGTAP de coleta (02.01.02.003-3)', hint: '02.01.02.003-3 obrigatório' },
      { id: 'prev_ciap', label: 'CIAP-2 / CID-10 de rastreamento', pendingLabel: 'Lançar CIAP-2/CID-10 de rastreamento', hint: 'Z12.4 (rotina) ou X86 (alterada)' },
      { id: 'prev_ret', label: 'Data prevista para resultado informada', pendingLabel: 'Informar data prevista para retirada do resultado', hint: 'Registrar no plano de cuidado' },
      { id: 'prev_mama', label: 'Saúde das mamas / vacina HPV checadas', pendingLabel: 'Checar saúde das mamas e vacina HPV conforme idade', hint: 'Conforme idade da usuária' }
    ],
    recommendedCodes: ['Z12.4', '02.01.02.003-3']
  },
  {
    id: 'demanda',
    label: 'Demanda',
    shortLabel: 'Demanda',
    icon: '⚡',
    defaultComplaint: 'Comparece por demanda espontânea com queixa aguda para avaliação clínica.',
    defaultAssessment: 'Quadro respiratório alto agudo avaliado na APS.',
    profiles: [
      {
        id: 'ivas',
        label: 'IVAS / Gripal',
        codes: ['R74', 'J00'],
        assessment: 'Quadro respiratório alto agudo avaliado na APS.'
      },
      {
        id: 'dengue',
        label: 'Suspeita Dengue',
        codes: ['A77', 'A90'],
        assessment: 'Quadro febril/viral suspeito de arbovirose em avaliação na APS (notificar e estadiar).'
      },
      {
        id: 'cefaleia',
        label: 'Cefaleia',
        codes: ['N01', 'R51'],
        assessment: 'Cefaleia em avaliação clínica na APS.'
      },
      {
        id: 'itu',
        label: 'ITU / Cistite',
        codes: ['U71'],
        assessment: 'Sintomas urinários baixos em avaliação na APS.'
      },
      {
        id: 'lombalgia',
        label: 'Lombalgia',
        codes: ['L03'],
        assessment: 'Lombalgia em avaliação clínica na APS.'
      },
      {
        id: 'geca',
        label: 'Gastroenterite',
        codes: ['D73'],
        assessment: 'Quadro gastrointestinal agudo em avaliação na APS.'
      }
    ],
    vitalsFields: [
      { key: 'pa', label: 'PA (mmHg)', placeholder: '120/80', inputMode: 'text' },
      { key: 'fc', label: 'FC (bpm)', placeholder: '80', inputMode: 'numeric' },
      { key: 'temp', label: 'Temp (°C)', placeholder: '36,7', inputMode: 'decimal' },
      { key: 'spo2', label: 'SpO2 (%)', placeholder: '98', inputMode: 'numeric' },
      { key: 'fr', label: 'FR (irpm)', placeholder: '16', inputMode: 'numeric' }
    ],
    quickFindings: [
      'Bom estado geral, corada, hidratada, afebril',
      'Nega dispneia, dor torácica ou síncope',
      'Ausculta pulmonar limpa bilateralmente',
      'Orientada hidratação e medidas sintomáticas',
      'Prescrição orientada conforme protocolo municipal',
      'Orientados sinais de alarme para retorno imediato',
      'Fornecido atestado/declaração de comparecimento'
    ],
    indicatorChecklist: [
      { id: 'dem_ssvv', label: 'Sinais vitais completos registrados', pendingLabel: 'Registrar sinais vitais completos no PEC', hint: 'PA, FC, Temp e SpO2 no PEC' },
      { id: 'dem_alarme', label: 'Sinais de alarme pesquisados', pendingLabel: 'Pesquisar e documentar sinais de alarme', hint: 'Documentar negativas pertinentes' },
      { id: 'dem_ciap', label: 'CIAP-2/CID-10 coerente com queixa', pendingLabel: 'Selecionar CIAP-2/CID-10 coerente com a queixa', hint: 'Evitar códigos genéricos sem motivo' },
      { id: 'dem_plano', label: 'Conduta e retorno orientados', pendingLabel: 'Orientar conduta e sinais de retorno', hint: 'Clareza protege usuário e equipe' }
    ],
    recommendedCodes: ['R74', 'J00']
  }
];

function parseDecimal(raw) {
  if (raw === null || raw === undefined) return NaN;
  const match = String(raw).trim().replace(',', '.').match(/-?\d+(?:\.\d+)?/);
  return match ? parseFloat(match[0]) : NaN;
}

function parseIgWeeks(raw) {
  if (!raw) return NaN;
  const str = String(raw).trim().toLowerCase().replace(',', '.');
  const fullMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:s|sem|semanas?)?(?:\s*(?:e|\+)?\s*(\d+)\s*(?:d|dias?))?/);
  if (!fullMatch) return NaN;
  const weeks = parseFloat(fullMatch[1]);
  const days = fullMatch[2] ? parseInt(fullMatch[2], 10) : 0;
  if (!Number.isFinite(weeks)) return NaN;
  return weeks + (Number.isFinite(days) && days > 0 && days < 7 ? days / 7 : 0);
}

function parsePa(raw) {
  if (!raw) return null;
  const str = String(raw).trim().toLowerCase();
  const match = str.match(/(\d{1,3})\s*(?:\/|x|por|-|\s)\s*(\d{1,3})/);
  if (!match) return null;
  let sys = parseInt(match[1], 10);
  let dia = parseInt(match[2], 10);
  if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys <= 0 || dia <= 0) return null;
  if (sys < 30 && dia < 20) {
    sys *= 10;
    dia *= 10;
  }
  return { sys, dia };
}

export function evaluateClinicalAlerts(careLineId, vitalsValues = {}) {
  const alerts = [];

  // 1. Pré-Natal: AU × IG
  if (careLineId === 'prenatal') {
    const igRaw = parseIgWeeks(vitalsValues.ig);
    const auCm = parseDecimal(vitalsValues.au);
    if (Number.isFinite(igRaw) && igRaw >= 20 && igRaw <= 36 && Number.isFinite(auCm) && auCm > 0) {
      const igWeeks = Math.round(igRaw);
      const min = Math.max(16, Math.round(igRaw - 2));
      const max = Math.round(igRaw + 2);
      if (auCm > igRaw + 3) {
        alerts.push({
          id: 'prenatal_au_ig',
          severity: 'danger',
          title: `AU × IG incompatível (${auCm} cm para ${igWeeks} sem)`,
          message: `AU (${auCm} cm) acima do esperado para IG de ${igWeeks} sem (esperado ~${min}–${max} cm). Revisar medida/IG e investigar polidrâmnio, gemelaridade, macrossomia ou diabetes gestacional.`,
          plan: 'Reavaliar medida de AU e IG; solicitar ultrassonografia/rastreamento glicêmico conforme protocolo e antecipar retorno.'
        });
      } else if (auCm < igRaw - 3) {
        alerts.push({
          id: 'prenatal_au_ig',
          severity: 'danger',
          title: `AU × IG incompatível (${auCm} cm para ${igWeeks} sem)`,
          message: `AU (${auCm} cm) abaixo do esperado para IG de ${igWeeks} sem (esperado ~${min}–${max} cm). Revisar medida/IG e investigar restrição de crescimento intrauterino (RCIU) ou oligodrâmnio.`,
          plan: 'Reavaliar AU/IG; solicitar ultrassonografia obstétrica com avaliação de líquido amniótico e antecipar retorno.'
        });
      }
    }

    // 2. Pré-Natal: BCF
    const bcf = parseDecimal(vitalsValues.bcf);
    if (Number.isFinite(bcf) && bcf > 0 && (bcf < 110 || bcf > 160)) {
      alerts.push({
        id: 'prenatal_bcf',
        severity: 'danger',
        title: `BCF alterado (${bcf} bpm)`,
        message: 'BCF fora da faixa de normalidade (110–160 bpm) — reavaliar imediatamente e considerar referência obstétrica.',
        plan: 'Reavaliar BCF imediatamente em repouso e acionar referência obstétrica/urgência conforme protocolo.'
      });
    }
  }

  // 3. Pressão Arterial (todas as linhas com campo PA)
  const pa = parsePa(vitalsValues.pa);
  if (pa && (pa.sys >= 140 || pa.dia >= 90)) {
    if (careLineId === 'prenatal') {
      alerts.push({
        id: 'prenatal_pa',
        severity: 'danger',
        title: `PA elevada na gestação (${pa.sys}/${pa.dia} mmHg)`,
        message: `PA elevada (${pa.sys}/${pa.dia} mmHg) na gestação — repetir aferição após repouso (15–30 min) e checar sintomas (cefaleia, escotomas, epigastralgia, edema) antes de definir conduta.`,
        plan: 'Repetir aferição de PA após repouso, checar sintomas (cefaleia, escotomas, epigastralgia, edema) e, se persistir ≥ 140/90 mmHg, conduzir investigação de pré-eclâmpsia conforme protocolo obstétrico.'
      });
    } else {
      alerts.push({
        id: 'pa',
        severity: 'warn',
        title: `PA elevada (${pa.sys}/${pa.dia} mmHg)`,
        message: `PA elevada (${pa.sys}/${pa.dia} mmHg) — confirmar em repouso e avaliar ajuste terapêutico / sinais de alarme.`,
        plan: 'Confirmar PA após repouso, revisar adesão medicamentosa e sinais de alarme.'
      });
    }
  }

  // 4. Temperatura
  const temp = parseDecimal(vitalsValues.temp);
  if (Number.isFinite(temp) && temp >= 37.8) {
    alerts.push({
      id: 'temp',
      severity: 'warn',
      title: `Febre (${String(temp).replace('.', ',')} °C)`,
      message: `Febre registrada (${temp} °C) — investigar foco infeccioso e sinais de gravidade.`,
      plan: 'Investigar foco infeccioso, orientar hidratação/antitérmico e sinais de gravidade para retorno.'
    });
  }

  // 5. Saturação (SpO2) — severidade por contexto clínico
  const spo2 = parseDecimal(vitalsValues.spo2);
  if (Number.isFinite(spo2) && spo2 > 0 && spo2 < 95) {
    if (spo2 < 90) {
      alerts.push({
        id: 'spo2',
        severity: 'danger',
        title: `SpO2 crítica (${spo2}%)`,
        message: `Saturação crítica (SpO2 ${spo2}%) — correlacionar com clínica/esforço respiratório; avaliar oxigenoterapia e urgência imediatamente.`,
        plan: 'Avaliar padrão respiratório imediatamente, considerar oxigenoterapia e encaminhamento de urgência.'
      });
    } else {
      alerts.push({
        id: 'spo2',
        severity: 'warn',
        title: `SpO2 abaixo de 95% (${spo2}%)`,
        message: `SpO2 de ${spo2}% — avaliar contexto clínico (ex.: DPOC/doença pulmonar crônica com basal reduzido vs. queda aguda), esforço respiratório e sinais de gravidade antes de definir conduta.`,
        plan: 'Correlacionar SpO2 com basal do paciente e exame respiratório; reavaliar e escalonar cuidado se queda aguda ou desconforto.'
      });
    }
  }

  // 6. HGT (Glicemia capilar) — severidade por contexto clínico
  const hgt = parseDecimal(vitalsValues.hgt);
  if (Number.isFinite(hgt) && hgt > 0) {
    if (hgt < 70) {
      alerts.push({
        id: 'hgt',
        severity: 'danger',
        title: `HGT baixo (${hgt} mg/dL)`,
        message: `HGT < 70 mg/dL (${hgt} mg/dL) — avaliar contexto (jejum, uso de insulina/sulfonilureia e presença de sintomas) e corrigir hipoglicemia conforme protocolo.`,
        plan: 'Avaliar sintomas e corrigir hipoglicemia conforme protocolo; repetir HGT em 15 minutos e revisar esquema terapêutico.'
      });
    } else if (hgt >= 250) {
      alerts.push({
        id: 'hgt',
        severity: 'danger',
        title: `HGT muito elevado (${hgt} mg/dL)`,
        message: `HGT de ${hgt} mg/dL — avaliar contexto (jejum vs. pós-prandial), sintomas de descompensação (poliúria, polidipsia, náuseas, hálito cetônico) e risco de cetoacidose/estado hiperosmolar.`,
        plan: 'Investigar sinais de descompensação aguda/cetose conforme contexto clínico e avaliar manejo imediato ou referência.'
      });
    } else if (hgt >= 200) {
      alerts.push({
        id: 'hgt',
        severity: 'warn',
        title: `HGT elevado (${hgt} mg/dL)`,
        message: `HGT de ${hgt} mg/dL — correlacionar com contexto (jejum vs. pós-prandial recente), sintomas e adesão terapêutica antes de ajustar conduta.`,
        plan: 'Avaliar relação com alimentação, adesão medicamentosa e sintomas antes de ajustar conduta ou antecipar retorno.'
      });
    }
  }

  return alerts;
}

export function resolveSoapClinicalContext(line, profile, vitalsValues = {}, checkedItems = new Set()) {
  const alerts = evaluateClinicalAlerts(line.id, vitalsValues);
  let codes = profile ? [...profile.codes] : [...(line.recommendedCodes || [])];

  if (line.conditionalCodes) {
    Object.entries(line.conditionalCodes).forEach(([checkId, condCodes]) => {
      if (checkedItems.has(checkId) && Array.isArray(condCodes)) {
        condCodes.forEach((code) => {
          if (!codes.includes(code)) codes.push(code);
        });
      }
    });
  }

  let assessment = profile ? profile.assessment : line.defaultAssessment;
  let codeWarning = '';

  const hasPrenatalDanger =
    line.id === 'prenatal' && alerts.some((a) => a.severity === 'danger');
  const isNormalPrenatalProfile =
    profile && (profile.id === 'primigesta' || profile.id === 'multigesta');

  if (hasPrenatalDanger && isNormalPrenatalProfile) {
    codes = codes.filter((c) => c !== 'Z34.0' && c !== 'Z34.8');
    assessment =
      'Gestação em acompanhamento na APS — reavaliar classificação de risco gestacional diante dos alertas clínicos registrados.';

    const hasPaAlert = alerts.some((a) => a.id === 'prenatal_pa');
    if (hasPaAlert) {
      codeWarning =
        'Alerta de PA elevada na gestação: Z34.0/Z34.8 (gestação normal) omitido. Se PA ≥ 140/90 persistir após repouso, considerar reclassificação de risco (W84) e CID-10 de hipertensão na gestação (ex.: O13 / O14.9 conforme avaliação).';
    } else {
      codeWarning =
        'Alerta obstétrico ativo: Z34.0/Z34.8 (gestação normal) omitido até reavaliação clínica; considerar W84 / Z35.9 se confirmado risco gestacional.';
    }
  }

  return { alerts, codes, assessment, codeWarning };
}

export const APS_CODES = [
  // Pré-Natal & Gestação
  {
    code: 'W78',
    system: 'CIAP-2',
    title: 'Gravidez confirmada',
    category: 'Pré-Natal',
    tip: 'Use como motivo/avaliação em consultas de pré-natal de risco habitual no PEC.',
    keywords: 'gestante prenatal gravidez gestacao'
  },
  {
    code: 'W79',
    system: 'CIAP-2',
    title: 'Gravidez não desejada',
    category: 'Pré-Natal',
    tip: 'Útil em acolhimento e planejamento reprodutivo sensível.',
    keywords: 'gravidez gestacao planejamento'
  },
  {
    code: 'W84',
    system: 'CIAP-2',
    title: 'Gravidez de alto risco',
    category: 'Pré-Natal',
    tip: 'Associe ao encaminhamento ao PNAR mantendo vínculo na UBS.',
    keywords: 'alto risco gestante prenatal'
  },
  {
    code: 'Z34.0',
    system: 'CID-10',
    title: 'Supervisão de primeira gravidez normal',
    category: 'Pré-Natal',
    tip: 'Indicado para primigestas em acompanhamento de risco habitual.',
    keywords: 'primigesta gestante prenatal normal'
  },
  {
    code: 'Z34.8',
    system: 'CID-10',
    title: 'Supervisão de outra gravidez normal',
    category: 'Pré-Natal',
    tip: 'Indicado para multigestas em risco habitual.',
    keywords: 'multigesta gestante prenatal normal'
  },
  {
    code: 'Z35.9',
    system: 'CID-10',
    title: 'Supervisão de gravidez de alto risco, NE',
    category: 'Pré-Natal',
    tip: 'Acompanhe sempre junto ao serviço de referência.',
    keywords: 'alto risco gestacao prenatal'
  },
  {
    code: 'O24.4',
    system: 'CID-10',
    title: 'Diabetes mellitus que surge durante a gravidez',
    category: 'Pré-Natal',
    tip: 'DM gestacional — registre também curva glicêmica e seguimento.',
    keywords: 'diabetes gestacional dmg gravidez'
  },
  {
    code: 'O14.9',
    system: 'CID-10',
    title: 'Pré-eclâmpsia não especificada',
    category: 'Pré-Natal',
    tip: 'Sinal de alerta: avalie PA ≥ 140/90, proteinúria e encaminhe.',
    keywords: 'pressao alta gestante pre eclampsia'
  },
  {
    code: '03.01.01.011-0',
    system: 'SIGTAP',
    title: 'Consulta de pré-natal',
    category: 'Pré-Natal',
    tip: 'Obrigatório na produção de consultas de pré-natal da APS.',
    keywords: 'sigtap consulta prenatal gestante'
  },
  {
    code: '02.14.01.007-4',
    system: 'SIGTAP',
    title: 'Teste rápido para sífilis',
    category: 'Pré-Natal',
    tip: 'Lance quando realizar TR de sífilis em gestante ou parceiro.',
    keywords: 'sifilis teste rapido ist gestante'
  },
  {
    code: '02.14.01.004-0',
    system: 'SIGTAP',
    title: 'Teste rápido para detecção de HIV',
    category: 'Pré-Natal',
    tip: 'Registrar resultado na aba de exames do atendimento no PEC.',
    keywords: 'hiv teste rapido ist gestante'
  },
  {
    code: '02.14.01.010-4',
    system: 'SIGTAP',
    title: 'Teste rápido para hepatite B',
    category: 'Pré-Natal',
    tip: 'Obrigatório no 1º trimestre e repetir se não imune/risco.',
    keywords: 'hepatite b hbsag teste rapido'
  },
  {
    code: '02.14.01.009-0',
    system: 'SIGTAP',
    title: 'Teste rápido para hepatite C',
    category: 'Pré-Natal',
    tip: 'Registrar em conjunto com o painel de rastreamento de IST.',
    keywords: 'hepatite c teste rapido ist'
  },

  // Puericultura & Desenvolvimento Infantil
  {
    code: 'A98',
    system: 'CIAP-2',
    title: 'Medicina preventiva / manutenção da saúde',
    category: 'Puericultura',
    tip: 'Muito usado em puericultura e ações programáticas de prevenção.',
    keywords: 'puericultura crianca prevencao rotina'
  },
  {
    code: 'Z00.1',
    system: 'CID-10',
    title: 'Exame de rotina de saúde da criança',
    category: 'Puericultura',
    tip: 'Código padrão para consultas de puericultura de 0 a 24 meses.',
    keywords: 'puericultura bebe crianca rotina desenvolvimento'
  },
  {
    code: 'Z00.2',
    system: 'CID-10',
    title: 'Exame durante período de crescimento rápido na infância',
    category: 'Puericultura',
    tip: 'Alternativa para consultas de crescimento em crianças maiores.',
    keywords: 'crescimento infancia crianca'
  },
  {
    code: 'T10',
    system: 'CIAP-2',
    title: 'Atraso do crescimento',
    category: 'Puericultura',
    tip: 'Use se curva de peso/estatura cruzar percentil para baixo.',
    keywords: 'baixo peso estatura atraso crianca'
  },
  {
    code: 'P29',
    system: 'CIAP-2',
    title: 'Sintomas/queixas do comportamento da criança',
    category: 'Puericultura',
    tip: 'Auxilia na documentação de marcos e triagem precoce.',
    keywords: 'desenvolvimento comportamento crianca'
  },
  {
    code: '01.01.04.002-4',
    system: 'SIGTAP',
    title: 'Avaliação antropométrica',
    category: 'Puericultura',
    tip: 'Essencial em puericultura, pré-natal, HAS e DM.',
    keywords: 'peso altura estatura antropometria pc'
  },
  {
    code: '03.01.01.003-0',
    system: 'SIGTAP',
    title: 'Consulta de profissionais de nível superior na AB',
    category: 'Puericultura',
    tip: 'Usado por enfermeiro e equipe multiprofissional (exceto médico).',
    keywords: 'consulta enfermagem nivel superior ubs'
  },

  // Hipertensão Arterial
  {
    code: 'K86',
    system: 'CIAP-2',
    title: 'Hipertensão sem complicações',
    category: 'Hipertensão',
    tip: 'Principal código CIAP-2 para entrar no denominador de hipertensos.',
    keywords: 'has pressao alta hipertensao'
  },
  {
    code: 'K87',
    system: 'CIAP-2',
    title: 'Hipertensão com complicações',
    category: 'Hipertensão',
    tip: 'Use quando houver lesão em órgão-alvo (ex.: cardiopatia/IRC).',
    keywords: 'has complicada hipertensao lesao'
  },
  {
    code: 'I10',
    system: 'CID-10',
    title: 'Hipertensão essencial (primária)',
    category: 'Hipertensão',
    tip: 'Código mais aceito no PEC para HAS sem lesão em órgão-alvo.',
    keywords: 'has pressao alta hipertensao essencial'
  },
  {
    code: 'I11',
    system: 'CID-10',
    title: 'Doença cardíaca hipertensiva',
    category: 'Hipertensão',
    tip: 'Para hipertensão com repercussão cardíaca confirmada.',
    keywords: 'has cardiaca hipertensao coracao'
  },
  {
    code: '03.01.10.003-9',
    system: 'SIGTAP',
    title: 'Aferição de pressão arterial',
    category: 'Hipertensão',
    tip: 'Sempre registre também o valor numérico em Medições do PEC.',
    keywords: 'afericao pressao pa sigtap'
  },

  // Diabetes Mellitus
  {
    code: 'T90',
    system: 'CIAP-2',
    title: 'Diabetes não insulino-dependente (DM2)',
    category: 'Diabetes',
    tip: 'Principal código para acompanhamento de Diabetes Tipo 2.',
    keywords: 'dm2 diabetes glicemia acucar'
  },
  {
    code: 'T89',
    system: 'CIAP-2',
    title: 'Diabetes insulino-dependente (DM1)',
    category: 'Diabetes',
    tip: 'Usar para pacientes com DM tipo 1 em seguimento.',
    keywords: 'dm1 diabetes insulina'
  },
  {
    code: 'E11',
    system: 'CID-10',
    title: 'Diabetes mellitus não-insulino-dependente',
    category: 'Diabetes',
    tip: 'CID-10 padrão para DM2 no PEC e-SUS.',
    keywords: 'dm2 diabetes tipo 2'
  },
  {
    code: 'E10',
    system: 'CID-10',
    title: 'Diabetes mellitus insulino-dependente',
    category: 'Diabetes',
    tip: 'CID-10 padrão para DM1 no PEC e-SUS.',
    keywords: 'dm1 diabetes tipo 1 insulina'
  },
  {
    code: '02.02.01.050-3',
    system: 'SIGTAP',
    title: 'Dosagem de hemoglobina glicosilada (HbA1c)',
    category: 'Diabetes',
    tip: 'Essencial para o indicador de controle metabólico do diabetes.',
    keywords: 'hba1c hemoglobina glicada diabetes exame'
  },
  {
    code: '02.14.01.001-5',
    system: 'SIGTAP',
    title: 'Glicemia capilar (HGT)',
    category: 'Diabetes',
    tip: 'Lançar sempre que realizar glicemia capilar na unidade ou visita.',
    keywords: 'hgt glicemia capilar dextro diabetes'
  },

  // Saúde da Mulher & Preventivo
  {
    code: 'X86',
    system: 'CIAP-2',
    title: 'Citologia do colo do útero anormal / rastreamento',
    category: 'Preventivo',
    tip: 'Confira se a coleta também foi lançada como procedimento SIGTAP.',
    keywords: 'preventivo papanicolau citopatologico colo utero'
  },
  {
    code: 'X75',
    system: 'CIAP-2',
    title: 'Neoplasia maligna do colo do útero',
    category: 'Preventivo',
    tip: 'Use apenas para diagnóstico confirmado (prioridade de seguimento).',
    keywords: 'cancer colo utero neoplasia'
  },
  {
    code: 'X76',
    system: 'CIAP-2',
    title: 'Neoplasia maligna da mama (feminina)',
    category: 'Preventivo',
    tip: 'Usar apenas em caso confirmado com seguimento na atenção especializada.',
    keywords: 'cancer mama neoplasia'
  },
  {
    code: 'Z12.4',
    system: 'CID-10',
    title: 'Exame especial de rastreamento de neoplasia do colo do útero',
    category: 'Preventivo',
    tip: 'Código mais preciso para preventivo de rotina (25 a 64 anos).',
    keywords: 'preventivo papanicolau rastreamento colo utero'
  },
  {
    code: 'Z01.4',
    system: 'CID-10',
    title: 'Exame ginecológico (geral/rotina)',
    category: 'Preventivo',
    tip: 'Use em avaliação ginecológica de rotina sem queixa aguda.',
    keywords: 'ginecologico preventivo consulta mulher'
  },
  {
    code: 'Z12.3',
    system: 'CID-10',
    title: 'Exame de rastreamento de neoplasia da mama',
    category: 'Preventivo',
    tip: 'Associe ao pedido de mamografia bilateral (50 a 69 anos).',
    keywords: 'mamografia mama rastreamento mulher'
  },
  {
    code: '02.01.02.003-3',
    system: 'SIGTAP',
    title: 'Coleta de citopatológico de colo uterino',
    category: 'Preventivo',
    tip: 'Obrigatório na aba de procedimentos para pontuar no indicador.',
    keywords: 'coleta preventivo papanicolau sigtap'
  },
  {
    code: '02.03.01.008-6',
    system: 'SIGTAP',
    title: 'Exame citopatológico cérvico-vaginal / microflora',
    category: 'Preventivo',
    tip: 'Procedimento de análise laboratorial / rastreamento.',
    keywords: 'citopatologico laboratorio preventivo'
  },

  // Demanda Espontânea / Agudos mais comuns
  {
    code: 'R74',
    system: 'CIAP-2',
    title: 'Infecção aguda do aparelho respiratório superior',
    category: 'Demanda',
    tip: 'IVAS / resfriado comum sem sinais de pneumonia.',
    keywords: 'gripe resfriado ivas tosse coriza'
  },
  {
    code: 'J00',
    system: 'CID-10',
    title: 'Nasofaringite aguda (resfriado comum)',
    category: 'Demanda',
    tip: 'Diferenciar de síndrome gripal ou bronquite se houver febre alta/dispneia.',
    keywords: 'resfriado gripe coriza ivas'
  },
  {
    code: 'A77',
    system: 'CIAP-2',
    title: 'Outras doenças virais (ex.: suspeita de dengue)',
    category: 'Demanda',
    tip: 'Em arbovirose suspeita, notificar no SINAN e orientar hidratação.',
    keywords: 'viral dengue arbovirose febre'
  },
  {
    code: 'A90',
    system: 'CID-10',
    title: 'Dengue (dengue clássica)',
    category: 'Demanda',
    tip: 'Avalie estadiamento clínico (grupos A, B, C, D) e sinais de alarme.',
    keywords: 'dengue febre arbovirose mosquito'
  },
  {
    code: 'N01',
    system: 'CIAP-2',
    title: 'Cefaleia',
    category: 'Demanda',
    tip: 'Sempre afira PA e pesquise sinais de alarme neurológicos.',
    keywords: 'dor de cabeca cefaleia enxaqueca'
  },
  {
    code: 'R51',
    system: 'CID-10',
    title: 'Cefaleia',
    category: 'Demanda',
    tip: 'Registre início, intensidade, fatores de melhora e negativas.',
    keywords: 'dor de cabeca cefaleia'
  },
  {
    code: 'D73',
    system: 'CIAP-2',
    title: 'Gastroenterite presumivelmente infecciosa',
    category: 'Demanda',
    tip: 'Documentar hidratação, diurese e plano A/B/C.',
    keywords: 'diarreia vomito gastroenterite geca'
  },
  {
    code: 'U71',
    system: 'CIAP-2',
    title: 'Cistite / outra infecção urinária',
    category: 'Demanda',
    tip: 'Avaliar gestação, febre ou dor lombar para excluir pielonefrite.',
    keywords: 'itu infeccao urina cistite disuria'
  },
  {
    code: 'L03',
    system: 'CIAP-2',
    title: 'Sintomas/queixas da região lombar',
    category: 'Demanda',
    tip: 'Pesquisar bandeiras vermelhas (déficit motor, perda de controle esfincteriano).',
    keywords: 'lombalgia dor costas coluna lombar'
  },
  {
    code: '03.01.06.009-6',
    system: 'SIGTAP',
    title: 'Atendimento médico em unidade de atenção básica',
    category: 'Demanda',
    tip: 'Usado quando necessário registrar atendimento de demanda médica.',
    keywords: 'atendimento medico demanda aguda ubs'
  }
];

export const INDICATORS_GUIDE = [
  {
    id: 'ind_gestacao',
    title: 'Gestação e Pré-Natal',
    badge: 'Alta Prioridade',
    summary: 'Garantir captação precoce, consultas regulares, exames e vacinação.',
    rules: [
      'Realizar a 1ª consulta de pré-natal até a 12ª semana (registre DUM e IG no PEC).',
      'Garantir mínimo de 6 consultas ao longo da gestação, além de avaliação odontológica.',
      'Aferir e registrar PA, peso e altura uterina em todas as consultas no campo Medições.',
      'Ofertar e registrar testes rápidos de Sífilis, HIV, Hepatite B e C com os respectivos códigos SIGTAP.',
      'Atualizar calendário vacinal (dTpa a partir da 20ª semana, Hepatite B e Influenza).'
    ]
  },
  {
    id: 'ind_crianca',
    title: 'Desenvolvimento Infantil (0 a 24 meses)',
    badge: 'Atenção à Janela',
    summary: 'Contabilizar apenas crianças até 24 meses e respeitar a 1ª consulta até 30 dias.',
    rules: [
      'Somente crianças com até 24 meses entram no cálculo do indicador de desenvolvimento infantil.',
      'Atenção máxima: a 1ª consulta presencial deve ocorrer antes de completar 30 dias de vida.',
      'Registrar peso, estatura e perímetro cefálico (SIGTAP 01.01.04.002-4) em cada atendimento.',
      'Garantir ao menos 9 consultas até os 2 anos (1ª sem, 1m, 2m, 4m, 6m, 9m, 12m, 18m e 24m).',
      'Conferir e registrar vacinas em dia e marcos de desenvolvimento na Caderneta da Criança.'
    ]
  },
  {
    id: 'ind_has',
    title: 'Hipertensão Arterial (HAS)',
    badge: 'Semestral',
    summary: 'Manter vínculo ativo com consulta e aferição de PA no semestre.',
    rules: [
      'Identificar corretamente com CIAP-2 K86/K87 ou CID-10 I10–I15.',
      'Aferir e lançar PA numérica em Medições + SIGTAP 03.01.10.003-9 no mínimo a cada 6 meses.',
      'Atualizar peso e altura para cálculo de IMC e estratificação de risco cardiovascular.',
      'Registrar adesão ao tratamento medicamentoso e orientações de estilo de vida.'
    ]
  },
  {
    id: 'ind_dm',
    title: 'Diabetes Mellitus (DM)',
    badge: 'Semestral',
    summary: 'Consulta, hemoglobina glicada (HbA1c), PA e exame dos pés.',
    rules: [
      'Identificar corretamente com CIAP-2 T89/T90 ou CID-10 E10–E14.',
      'Solicitar e registrar resultado de HbA1c (SIGTAP 02.02.01.050-3) no semestre.',
      'Aferir PA e realizar inspeção/sensibilidade dos pés pelo menos 1x ao ano (ideal semestral).',
      'Documentar episódios de hipoglicemia, adesão medicamentosa e orientação alimentar.'
    ]
  },
  {
    id: 'ind_mulher',
    title: 'Saúde da Mulher & Preventivo',
    badge: 'Rastreamento',
    summary: 'Cobertura de citopatológico de 25 a 64 anos e cuidado preventivo.',
    rules: [
      'Público-alvo principal: mulheres/pessoas com colo do útero de 25 a 64 anos (a cada 3 anos após 2 negativos anuais).',
      'Obrigatório lançar o procedimento SIGTAP 02.01.02.003-3 (coleta de citopatológico).',
      'Associar CIAP-2 X86 ou CID-10 Z12.4 / Z01.4 no motivo/avaliação.',
      'Orientar retorno para entrega do resultado e aproveitar a visita para checar mamografia (50–69 anos).'
    ]
  }
];
