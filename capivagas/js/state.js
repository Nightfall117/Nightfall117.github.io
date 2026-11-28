/* ==========================================================================
   CAPIVAGA — ESTADO COMPARTILHADO (LOCALSTORAGE) E UTILITÁRIOS GLOBAIS
   Sincroniza automaticamente dados entre index.html, motorista.html e dono.html
   ========================================================================== */

const STORAGE_KEY = 'capivaga_app_state_v1';

const DEFAULT_STATE = {
  useMobileFrame: true,

  // Estado da Página 1 (Login / Cadastro)
  authTab: 'LOGIN',
  authRole: 'MOTORISTA',

  // Estado da Página 2 (Motorista - Estilo Uber)
  driverScreen: 'HOME',
  driverTopTab: 'ESTACIONAR',
  driverBottomTab: 'INICIO',
  currentGpsAddress: 'Av. Coronel Prates, 340',
  currentGpsDistrict: 'Centro, Montes Claros - MG',
  currentGpsCoords: 'GPS Ativo • Precisão 8m',
  destinationName: 'Rua Doutor Santos, 245',
  destinationSub: 'Centro, Montes Claros - MG',
  durationHours: 2,
  startTime: '14:00',
  selectedParkingId: 'est_01',
  selectedSpotId: 'v_04',
  paymentMethod: 'PIX',

  // Estado da Página 3 (Dono do Estacionamento)
  ownerParkingId: 'est_01',
  ownerSubTab: 'PATIO',

  // Usuários autenticados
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

  // Estacionamentos em Montes Claros - MG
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

  // Reserva Ativa Inicial (UC-04 / RF-008)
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

  // Histórico e Reservas Recebidas (UC-05 & UC-08)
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

  // Caixa de Entrada / Notificações Push (RF-009)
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

// Carrega o estado do localStorage ou inicializa com padrão
let state = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn('Falha ao ler localStorage:', e);
  }
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Falha ao salvar localStorage:', e);
  }
}

function resetDemoState() {
  localStorage.removeItem(STORAGE_KEY);
  state = structuredClone(DEFAULT_STATE);
  saveState();
  if (typeof renderCurrentView === 'function') renderCurrentView();
  showToast('Dados de demonstração restaurados!', 'info');
}

// Sincroniza alterações em tempo real caso duas abas (Motorista e Dono) estejam abertas
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY && event.newValue) {
    state = JSON.parse(event.newValue);
    if (typeof renderCurrentView === 'function') renderCurrentView();
  }
});

/* ==========================================================================
   SVG OFICIAL DA MARCA CAPIVAGA (CAPIVARA COM FONE LARANJA NO PIN MARROM)
   ========================================================================== */
function getCapiVagaLogoSVG(sizeClass = 'w-12 h-12') {
  return `
    <svg class="${sizeClass} drop-shadow-md shrink-0" viewBox="0 0 120 140" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logotipo Oficial CapiVaga">
      <path d="M60 4C29.07 4 4 29.07 4 60C4 94.5 60 136 60 136C60 136 116 94.5 116 60C116 29.07 90.93 4 60 4Z" fill="#8D4925" stroke="#592C14" stroke-width="5" stroke-linejoin="round"/>
      <path d="M89 35C99 45 103 61 95 79C88 94 73 111 60 124C79 107 109 82 109 60C109 47 101 38 89 35Z" fill="#6F3719" opacity="0.55"/>
      <path d="M47 26C48 13 69 11 75 23" stroke="#592C14" stroke-width="11" stroke-linecap="round"/>
      <path d="M47 26C48 13 69 11 75 23" stroke="#FD762C" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M61 25C62 19 69 19 70 25" fill="#A6593B" stroke="#592C14" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M16 44C24 35 45 27 65 27C83 27 93 38 93 56C93 74 79 86 58 86C46 86 43 92 43 98H27C27 84 31 74 44 71C27 71 14 63 14 52C14 48 14.8 45.8 16 44Z" fill="#D58355"/>
      <path d="M16 44C14.5 47 14 51 14 55C14 64 21 70 30 70C31 62 30 48 25 41C21 41 17.8 42 16 44Z" fill="#8B5A3C"/>
      <path d="M21 41C32 34 48 29 63 29" stroke="#F8D5B8" stroke-width="3" stroke-linecap="round"/>
      <path d="M16 46C15 50 15 55 16.5 60" stroke="#F8D5B8" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="20.5" cy="49.5" rx="2.6" ry="1.8" transform="rotate(-22 20.5 49.5)" fill="#482412"/>
      <path d="M15 57C18 65 25 69 34 70C41 70.5 48 70.5 54 70" stroke="#592C14" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M44 72C36 76 34 83 35 91" stroke="#592C14" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="53" cy="42" rx="4.5" ry="2.6" transform="rotate(-12 53 42)" fill="#482412"/>
      <circle cx="78" cy="50" r="16" fill="#FD762C" stroke="#592C14" stroke-width="4.5"/>
      <circle cx="75" cy="46" r="5" fill="#FFA066" opacity="0.55"/>
    </svg>
  `;
}

/* ==========================================================================
   FORMATAÇÃO, MODAIS, CAIXA DE ENTRADA E TOASTS
   ========================================================================== */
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

function addPushNotification(titulo, mensagem) {
  state.notifications.unshift({
    id: `n_${Date.now()}`,
    titulo,
    mensagem,
    hora: 'Agora',
    lida: false
  });
  saveState();
  renderInboxList();
}

function openInboxModal() {
  renderInboxList();
  const modal = document.getElementById('inboxModal');
  if (modal) modal.classList.remove('hidden');
}

function closeInboxModal() {
  const modal = document.getElementById('inboxModal');
  if (modal) modal.classList.add('hidden');
  if (typeof renderCurrentView === 'function') renderCurrentView();
}

function renderInboxList() {
  const list = document.getElementById('inboxList');
  if (!list) return;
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

function markAllRead() {
  state.notifications.forEach(n => n.lida = true);
  saveState();
  renderInboxList();
}

function closeActionModal() {
  const modal = document.getElementById('actionModal');
  if (modal) modal.classList.add('hidden');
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
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 250);
  }, 3400);
}