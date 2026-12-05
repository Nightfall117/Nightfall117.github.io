/* ==========================================================================
   CAPIVAGA — ESTADO COMPARTILHADO ENTRE AS PÁGINAS (localStorage)
   ========================================================================== */

const DEFAULT_CAPIVAGA_STATE = {
  authTab: 'LOGIN',       // 'LOGIN' | 'REGISTER'
  authRole: 'MOTORISTA',  // 'MOTORISTA' | 'DONO'
  ownerParkingId: 'est_01',
  ownerSubTab: 'PATIO',

  motoristaUser: {
    id: 'usr_mot_01',
    nome: 'Carlos Eduardo Mendes',
    email: 'carlos.mendes@email.com',
    cpf: '123.456.789-00',
    telefone: '(38) 99912-3456',
    placa: 'RTA-4E21',
    lgpd: true
  },
  donoUser: {
    id: 'usr_dono_01',
    nome: 'Roberto Almeida Souza',
    email: 'roberto@capipark.com.br',
    cnpj: '48.392.110/0001-75',
    razaoSocial: 'CapiPark Estacionamentos Ltda',
    telefone: '(38) 3221-8890',
    lgpd: true
  },

  estacionamentos: [
    {
      id: 'est_01',
      nome: 'CapiPark Centro',
      endereco: 'Rua Doutor Santos, 245 - Centro, Montes Claros - MG',
      tarifaHora: 8.00,
      etaChegada: '14:00',
      walkMin: 3,
      tag: 'Mais próximo',
      horarioFuncionamento: '06:00 às 23:00',
      cnpj: '48.392.110/0001-75',
      pinPos: { top: '48%', left: '56%' },
      vagas: [
        { id: 'v_01', codigo: 'A-01', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v_02', codigo: 'A-02', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v_03', codigo: 'A-03', tipo: 'PADRAO', status: 'RESERVADA' },
        { id: 'v_04', codigo: 'A-04', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v_05', codigo: 'A-05', tipo: 'IDOSO', status: 'LIVRE' },
        { id: 'v_06', codigo: 'A-06', tipo: 'PCD', status: 'LIVRE' },
        { id: 'v_07', codigo: 'E-01', tipo: 'ELETRICO', status: 'LIVRE' },
        { id: 'v_08', codigo: 'E-02', tipo: 'ELETRICO', status: 'OCUPADA' },
        { id: 'v_09', codigo: 'B-01', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v_10', codigo: 'B-02', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v_11', codigo: 'B-03', tipo: 'PADRAO', status: 'INDISPONIVEL' },
        { id: 'v_12', codigo: 'B-04', tipo: 'PADRAO', status: 'LIVRE' }
      ]
    },
    {
      id: 'est_02',
      nome: 'Estacionamento Praça Dr. Carlos',
      endereco: 'Av. Coronel Prates, 112 - Centro, Montes Claros - MG',
      tarifaHora: 7.00,
      etaChegada: '14:02',
      walkMin: 5,
      tag: 'Mais barato',
      horarioFuncionamento: '07:00 às 22:00',
      cnpj: '48.392.110/0001-75',
      pinPos: { top: '64%', left: '34%' },
      vagas: [
        { id: 'v2_01', codigo: 'P-01', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v2_02', codigo: 'P-02', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v2_03', codigo: 'P-03', tipo: 'IDOSO', status: 'LIVRE' },
        { id: 'v2_04', codigo: 'P-04', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v2_05', codigo: 'P-05', tipo: 'PCD', status: 'LIVRE' },
        { id: 'v2_06', codigo: 'P-06', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v2_07', codigo: 'P-07', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v2_08', codigo: 'P-08', tipo: 'PADRAO', status: 'LIVRE' }
      ]
    },
    {
      id: 'est_03',
      nome: 'Garagem Catedral',
      endereco: 'Praça Pio XII, 44 - Centro, Montes Claros - MG',
      tarifaHora: 10.00,
      etaChegada: '14:04',
      walkMin: 2,
      tag: 'Coberto',
      horarioFuncionamento: '24 horas',
      cnpj: '48.392.110/0001-75',
      pinPos: { top: '34%', left: '72%' },
      vagas: [
        { id: 'v3_01', codigo: 'C-01', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v3_02', codigo: 'C-02', tipo: 'ELETRICO', status: 'LIVRE' },
        { id: 'v3_03', codigo: 'C-03', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v3_04', codigo: 'C-04', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v3_05', codigo: 'C-05', tipo: 'PCD', status: 'LIVRE' },
        { id: 'v3_06', codigo: 'C-06', tipo: 'PADRAO', status: 'LIVRE' }
      ]
    },
    {
      id: 'est_04',
      nome: 'Park Shopping Center',
      endereco: 'Av. Donato Quintino, 90 - Cidade Nova, Montes Claros - MG',
      tarifaHora: 9.00,
      etaChegada: '14:07',
      walkMin: 1,
      tag: 'Coberto',
      horarioFuncionamento: '08:00 às 23:00',
      cnpj: '48.392.110/0001-75',
      pinPos: { top: '26%', left: '42%' },
      vagas: [
        { id: 'v4_01', codigo: 'S-01', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v4_02', codigo: 'S-02', tipo: 'ELETRICO', status: 'LIVRE' },
        { id: 'v4_03', codigo: 'S-03', tipo: 'IDOSO', status: 'LIVRE' },
        { id: 'v4_04', codigo: 'S-04', tipo: 'PADRAO', status: 'OCUPADA' },
        { id: 'v4_05', codigo: 'S-05', tipo: 'PADRAO', status: 'LIVRE' },
        { id: 'v4_06', codigo: 'S-06', tipo: 'PADRAO', status: 'LIVRE' }
      ]
    }
  ],

  checkoutHold: null,

  activeReservation: {
    id: 'res_ativa_demo',
    codigoComprovante: 'CPV-20261128-5104',
    estacionamentoId: 'est_01',
    estacionamentoNome: 'CapiPark Centro',
    tarifaHora: 8.00,
    vagaId: 'v_03',
    vagaCodigo: 'A-03',
    placa: 'RTA-4E21',
    inicio: '13:15',
    duracaoHoras: 2,
    totalSeconds: 7200,
    valorTotal: 16.00,
    remainingSeconds: 4512,
    sent10MinPush: false,
    inTolerance: false,
    toleranceSeconds: 0,
    overtimeSeconds: 0,
    taxaAdicional: 0,
    status: 'CONFIRMADA'
  },

  reservas: [
    {
      id: 'res_01',
      codigoComprovante: 'CPV-20261125-4810',
      estacionamentoId: 'est_01',
      estacionamentoNome: 'CapiPark Centro',
      vagaCodigo: 'A-01',
      placa: 'RTA-4E21',
      motoristaNome: 'Carlos Eduardo Mendes',
      data: '25/11/2026',
      horario: '14:00 - 16:00',
      duracaoHoras: 2,
      valorTotal: 16.00,
      status: 'CONCLUIDA'
    },
    {
      id: 'res_02',
      codigoComprovante: 'CPV-20261128-4988',
      estacionamentoId: 'est_01',
      estacionamentoNome: 'CapiPark Centro',
      vagaCodigo: 'B-01',
      placa: 'QWX-9B10',
      motoristaNome: 'Fernanda Lima Oliveira',
      data: '28/11/2026',
      horario: '09:00 - 11:00',
      duracaoHoras: 2,
      valorTotal: 16.00,
      status: 'EM_ANDAMENTO'
    }
  ],

  notifications: [
    {
      id: 'n_01',
      titulo: 'Bem-vindo ao CapiVaga! 🦫',
      mensagem: 'Sua conta está ativa. Escolha um destino em Montes Claros e garanta sua vaga antecipada.',
      hora: 'Agora',
      lida: false
    },
    {
      id: 'n_02',
      titulo: 'Tolerância de 5 minutos garantida (RN-006)',
      mensagem: 'Ao final da sua reserva, você tem 5 minutos extras sem cobrança adicional para retirar o veículo.',
      hora: 'Hoje, 08:30',
      lida: false
    }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem('capivaga_demo_state_v1');
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_CAPIVAGA_STATE));
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem('capivaga_demo_state_v1', JSON.stringify(state));
  } catch (e) {}
}

function resetDemoState() {
  localStorage.removeItem('capivaga_demo_state_v1');
  location.reload();
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatHHMMSS(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSpotType(tipo) {
  const map = { TODOS: 'Todas', PADRAO: 'Padrão', IDOSO: 'Idoso', PCD: 'PcD', ELETRICO: 'Elétrico' };
  return map[tipo] || tipo;
}

function getSpotIcon(tipo) {
  const map = { PADRAO: '🚗', IDOSO: '👴', PCD: '♿', ELETRICO: '⚡' };
  return map[tipo] || '🚗';
}

function getCapiVagaLogoSVG(sizeClass = 'w-12 h-12') {
  return `
    <img src="img/LogoVagas.png" alt="Logo CapiVaga" class="${sizeClass} object-contain drop-shadow-md shrink-0" />
  `;
}

function addPushNotification(titulo, mensagem) {
  state.notifications.unshift({ id: `n_${Date.now()}`, titulo, mensagem, hora: 'Agora', lida: false });
  saveState();
}

function openInboxModal() {
  const list = document.getElementById('inboxList');
  if (list) {
    list.innerHTML = state.notifications.map(n => `
      <div class="p-3.5 rounded-2xl border ${n.lida ? 'bg-darkBrown/50 border-coffeeBean/40' : 'bg-darkBrown border-vibrantOrange shadow'}">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="text-xs font-extrabold text-offWhite">${n.titulo}</span>
          <span class="text-[10px] text-lightBrown">${n.hora}</span>
        </div>
        <p class="text-[11px] text-offWhite/85 leading-snug">${n.mensagem}</p>
      </div>
    `).join('');
  }
  document.getElementById('inboxModal')?.classList.remove('hidden');
}

function markAllRead() {
  state.notifications.forEach(n => n.lida = true);
  saveState();
  openInboxModal();
}

function closeActionModal() {
  document.getElementById('actionModal')?.classList.add('hidden');
}

function showToast(msg, type = 'info') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  const cls = {
    success: 'bg-darkBrown text-offWhite border-emerald-500',
    error: 'bg-terracotta text-white border-white/40',
    warning: 'bg-darkBrown text-goldenOrange border-vibrantOrange',
    info: 'bg-darkBrown text-offWhite border-vibrantOrange'
  };
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl shadow-2xl border-l-4 text-xs font-bold animate-fade-up ${cls[type] || cls.info}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

/* ==========================================================================
   CONTROLE DE VISIBILIDADE DO CABEÇALHO DE NAVEGAÇÃO
   ========================================================================== */
function applyHeaderVisibility() {
  const isHidden = localStorage.getItem('capivaga_hide_header') === 'true';
  const header = document.getElementById('prototypeHeader');
  const showBtn = document.getElementById('showHeaderFloatingBtn');

  if (header) header.classList.toggle('hidden', isHidden);
  if (showBtn) showBtn.classList.toggle('hidden', !isHidden);
}

function togglePrototypeHeader() {
  const isCurrentlyHidden = localStorage.getItem('capivaga_hide_header') === 'true';
  localStorage.setItem('capivaga_hide_header', String(!isCurrentlyHidden));
  applyHeaderVisibility();
}

window.addEventListener('DOMContentLoaded', applyHeaderVisibility);