/* ==========================================================================
   CAPIVAGA — PÁGINA 2: MOTORISTA (ESTILO UBER + LOCALIZAÇÃO + TIMER ATIVO)
   Contempla UC-02, UC-03, UC-04, UC-05, RN-001, RN-002, RN-005 e RN-006
   ========================================================================== */

/* Timers em Tempo Real */
setInterval(() => {
  let changed = false;

  // 1. Timer de Bloqueio Temporário de 5 min no Checkout (RN-002)
  if (state.checkoutHold && state.checkoutHold.secondsLeft > 0) {
    state.checkoutHold.secondsLeft -= 1;
    changed = true;
    const holdEl = document.getElementById('holdTimerDisplay');
    if (holdEl) holdEl.textContent = formatMMSS(state.checkoutHold.secondsLeft);

    if (state.checkoutHold.secondsLeft === 0) {
      expireCheckoutHold();
    }
  }

  // 2. Timer da Reserva Ativa (UC-04 / RF-008 / RF-009 / RN-006)
  if (state.activeReservation && state.activeReservation.status === 'CONFIRMADA') {
    const res = state.activeReservation;
    changed = true;

    if (!res.inTolerance) {
      if (res.remainingSeconds > 0) {
        res.remainingSeconds -= 1;
        if (res.remainingSeconds === 600 && !res.sent10MinPush) {
          res.sent10MinPush = true;
          addPushNotification(
            '⏰ Faltam 10 minutos para encerrar sua vaga!',
            `Sua reserva na vaga ${res.vagaCodigo} (${res.estacionamentoNome}) está nos 10 minutos finais (RF-009).`
          );
        }
      } else {
        res.inTolerance = true;
        res.toleranceSeconds = 300;
        addPushNotification(
          '⏳ Tempo encerrado: Tolerância de 5 min iniciada',
          `Você entrou na tolerância gratuita de 5 minutos (RN-006) para liberar a vaga ${res.vagaCodigo}.`
        );
        renderCurrentView();
      }
    } else {
      if (res.toleranceSeconds > 0) {
        res.toleranceSeconds -= 1;
      } else {
        res.overtimeSeconds += 1;
        const blocks = Math.ceil(res.overtimeSeconds / 900);
        res.taxaAdicional = Number((blocks * (res.tarifaHora / 4)).toFixed(2));
      }
    }
    updateLiveTimerDOM();
  }

  if (changed) saveState();
}, 1000);

function updateLiveTimerDOM() {
  const res = state.activeReservation;
  if (!res) return;

  const clockText = !res.inTolerance
    ? formatHHMMSS(res.remainingSeconds)
    : (res.toleranceSeconds > 0 ? formatMMSS(res.toleranceSeconds) : `+${formatMMSS(res.overtimeSeconds)}`);

  const el1 = document.getElementById('liveClockActivity');
  const el2 = document.getElementById('liveClockHomeCard');
  const elExtra = document.getElementById('liveOvertimeFee');
  const elProgress = document.getElementById('liveHomeProgressBar');

  if (el1) el1.textContent = clockText;
  if (el2) el2.textContent = clockText;
  if (elExtra) elExtra.textContent = `R$ ${res.taxaAdicional.toFixed(2).replace('.', ',')}`;

  if (elProgress && !res.inTolerance && res.totalSeconds > 0) {
    const pct = Math.max(0, Math.min(100, (res.remainingSeconds / res.totalSeconds) * 100));
    elProgress.style.width = `${pct}%`;
  }
}

function toggleMobileFrame() {
  state.useMobileFrame = !state.useMobileFrame;
  saveState();
  const frameBtn = document.getElementById('btnToggleFrame');
  if (frameBtn) {
    frameBtn.textContent = state.useMobileFrame ? '📱 Moldura App Mobile' : '🖥️ Tela Cheia Web';
  }
  renderCurrentView();
}

function renderCurrentView() {
  const container = document.getElementById('motoristaContainer');
  if (!container) return;

  const frameClasses = state.useMobileFrame
    ? 'w-full max-w-[540px] mx-auto my-2 sm:my-4 rounded-[36px] border-[6px] border-coffeeBean shadow-2xl overflow-hidden min-h-[820px]'
    : 'w-full max-w-4xl mx-auto my-2 rounded-3xl border border-coffeeBean shadow-2xl overflow-hidden min-h-[820px]';

  let innerScreen = '';
  if (state.driverBottomTab === 'ATIVIDADE') {
    innerScreen = renderUberDriverActivity();
  } else if (state.driverBottomTab === 'CONTA') {
    innerScreen = renderUberDriverAccount();
  } else if (state.driverScreen === 'MAP_SHEET' || state.driverBottomTab === 'VAGAS') {
    innerScreen = renderUberDriverMapBottomSheet();
  } else {
    innerScreen = renderUberDriverHome();
  }

  container.innerHTML = `
    <div class="${frameClasses} bg-midnightEspresso text-offWhite flex flex-col relative">
      <div class="flex-1 flex flex-col overflow-y-auto pb-24">
        ${innerScreen}
      </div>

      <!-- Barra de Navegação Inferior Fixa Estilo Pílula Flutuante do Uber -->
      <div class="absolute bottom-3 left-3 right-3 z-30">
        <nav class="bg-darkBrown/95 backdrop-blur-md border border-coffeeBean/80 rounded-full px-2 py-1.5 shadow-2xl flex items-center justify-around">
          ${[
            { id: 'INICIO', label: 'Início', icon: '🏠' },
            { id: 'VAGAS', label: 'Vagas', icon: '🗺️' },
            { id: 'ATIVIDADE', label: 'Atividade', icon: '🧾', badge: state.activeReservation ? '1' : null },
            { id: 'CONTA', label: 'Conta', icon: '👤' }
          ].map(item => {
            const active = state.driverBottomTab === item.id;
            return `
              <button onclick="switchDriverBottomTab('${item.id}')"
                class="relative flex-1 py-2 px-2 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all ${
                  active ? 'bg-coffeeBean/80 text-offWhite' : 'text-lightBrown hover:text-offWhite'
                }">
                <span class="text-sm leading-none">${item.icon}</span>
                <span class="text-[10px] font-bold tracking-tight">${item.label}</span>
                ${item.badge ? `<span class="absolute top-1 right-4 w-4 h-4 rounded-full bg-vibrantOrange text-white text-[9px] font-black flex items-center justify-center">${item.badge}</span>` : ''}
              </button>
            `;
          }).join('')}
        </nav>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   SUBTELA UBER 1: HOME DO MOTORISTA (LOCALIZAÇÃO EM DESTAQUE + TIMER + PREFERIDOS)
   -------------------------------------------------------------------------- */
function renderUberDriverHome() {
  const unreadCount = state.notifications.filter(n => !n.lida).length;
  const totalFreeNearby = state.estacionamentos.reduce(
    (acc, est) => acc + est.vagas.filter(v => v.status === 'LIVRE').length,
    0
  );
  const res = state.activeReservation;
  const progressPct = res && !res.inTolerance && res.totalSeconds > 0
    ? Math.max(0, Math.min(100, (res.remainingSeconds / res.totalSeconds) * 100))
    : 0;

  return `
    <div class="p-4 space-y-4 animate-fade-up">
      <!-- Topo: Status GPS + Caixa de entrada -->
      <div class="flex items-center justify-between pt-1">
        <div class="flex items-center gap-2">
          <span class="relative flex h-3 w-3">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span class="text-[11px] font-bold text-emerald-400">${state.currentGpsCoords}</span>
        </div>

        <button onclick="openInboxModal()"
          class="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-darkBrown hover:bg-coffeeBean border border-coffeeBean text-xs font-bold text-offWhite transition-all">
          <span>🔔</span>
          <span>Caixa de entrada</span>
          ${unreadCount > 0 ? `<span class="px-1.5 py-0.2 rounded-full bg-vibrantOrange text-white text-[10px] font-extrabold">${unreadCount}</span>` : ''}
        </button>
      </div>

      <!-- Abas Superiores de Serviço -->
      <div class="flex items-center justify-around border-b border-coffeeBean/60">
        ${[
          { id: 'ESTACIONAR', label: 'Estacionar', icon: '🚗' },
          { id: 'AGENDAR', label: 'Agendar', icon: '📅' },
          { id: 'FAVORITOS', label: 'Favoritos', icon: '⭐' }
        ].map(tab => {
          const isAct = state.driverTopTab === tab.id;
          return `
            <button onclick="setDriverTopTab('${tab.id}')"
              class="pb-2.5 px-3 flex items-center gap-2 text-xs font-extrabold border-b-[3px] transition-all ${
                isAct ? 'border-offWhite text-offWhite' : 'border-transparent text-lightBrown hover:text-offWhite'
              }">
              <span class="text-base">${tab.icon}</span>
              <span>${tab.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- 1. CARD HERO DE LOCALIZAÇÃO ATUAL DO MOTORISTA -->
      <div class="rounded-3xl bg-darkBrown border border-coffeeBean/90 overflow-hidden shadow-xl">
        <div onclick="openUberMapSheet(state.currentGpsAddress, state.currentGpsDistrict, 'est_01')"
          class="cursor-pointer relative h-32 uber-dark-map border-b border-coffeeBean/70 overflow-hidden group">
          <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 140" preserveAspectRatio="none">
            <path d="M0 40 L400 85" stroke="#483C32" stroke-width="5" opacity="0.55"/>
            <path d="M120 0 L150 140" stroke="#483C32" stroke-width="5" opacity="0.55"/>
            <path d="M275 0 L255 140" stroke="#483C32" stroke-width="5" opacity="0.55"/>
            <circle cx="200" cy="70" r="46" fill="#FF5A1F" fill-opacity="0.12" stroke="#FF5A1F" stroke-opacity="0.45" stroke-dasharray="4 4"/>
          </svg>

          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div class="px-2.5 py-0.5 rounded-full bg-midnightEspresso/95 text-offWhite text-[10px] font-extrabold border border-coffeeBean shadow mb-1 whitespace-nowrap">
              Você está aqui
            </div>
            <div class="relative w-5 h-5 rounded-full bg-vibrantOrange border-2 border-offWhite shadow-lg beacon-pulse"></div>
          </div>

          <div class="absolute top-2.5 left-3 flex items-center gap-1.5 bg-midnightEspresso/90 px-2.5 py-1 rounded-xl border border-coffeeBean text-[10px] font-extrabold text-offWhite">
            ${getCapiVagaLogoSVG('w-4 h-4')}
            <span>${totalFreeNearby} vagas livres por perto</span>
          </div>

          <button type="button" onclick="event.stopPropagation(); openChangeCurrentLocationModal();"
            class="absolute top-2.5 right-3 bg-midnightEspresso/90 hover:bg-vibrantOrange px-2.5 py-1 rounded-xl border border-coffeeBean text-[10px] font-bold text-offWhite transition-colors">
            Alterar local ▾
          </button>
        </div>

        <div class="p-3.5 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <span class="text-[10px] font-extrabold uppercase tracking-wider text-goldenOrange block">📍 Sua Localização Atual</span>
            <h2 class="text-sm font-black text-offWhite truncate mt-0.5">${state.currentGpsAddress}</h2>
            <p class="text-[11px] text-lightBrown truncate">${state.currentGpsDistrict}</p>
          </div>
          <button onclick="openUberMapSheet(state.currentGpsAddress, state.currentGpsDistrict, 'est_01')"
            class="px-3.5 py-2.5 rounded-2xl bg-vibrantOrange hover:bg-vividOrange text-white text-xs font-extrabold shrink-0 shadow transition-all">
            Buscar vagas aqui →
          </button>
        </div>
      </div>

      <!-- 2. WIDGET DE TIMER DE RESERVA ATIVA (EXIBIDO SE HOUVER VAGA RESERVADA) -->
      ${res ? `
        <div class="rounded-3xl p-4 bg-gradient-to-br from-coffeeBean via-darkBrown to-midnightEspresso border-2 ${res.inTolerance ? 'border-goldenOrange' : 'border-vibrantOrange'} shadow-xl space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full ${res.inTolerance ? 'bg-goldenOrange text-midnightEspresso' : 'bg-vibrantOrange text-white'} text-[10px] font-black uppercase tracking-wide">
                ${res.inTolerance ? '⏳ Tolerância (RN-006)' : '⏱️ Vaga Reservada Ativa'}
              </span>
              <span class="font-mono text-[11px] font-bold text-lightBrown">${res.codigoComprovante}</span>
            </div>
            <span class="text-[11px] font-extrabold text-goldenOrange">Vaga ${res.vagaCodigo}</span>
          </div>

          <div class="flex items-center justify-between gap-3 bg-midnightEspresso/85 p-3.5 rounded-2xl border border-white/10">
            <div class="min-w-0">
              <span class="text-[10px] text-lightBrown block">
                ${!res.inTolerance ? 'Tempo restante para encerrar:' : (res.toleranceSeconds > 0 ? 'Tolerância gratuita (5 min):' : 'Tempo excedido:')}
              </span>
              <span id="liveClockHomeCard" class="text-2xl sm:text-3xl font-mono font-black ${res.remainingSeconds <= 600 || res.inTolerance ? 'text-goldenOrange' : 'text-vibrantOrange'} tracking-tight">
                ${!res.inTolerance ? formatHHMMSS(res.remainingSeconds) : (res.toleranceSeconds > 0 ? formatMMSS(res.toleranceSeconds) : `+${formatMMSS(res.overtimeSeconds)}`)}
              </span>
              <p class="text-[11px] text-offWhite/90 font-semibold truncate mt-0.5">
                ${res.estacionamentoNome} • Placa ${res.placa}
              </p>
            </div>

            <div class="flex flex-col gap-1.5 shrink-0">
              <button onclick="switchDriverBottomTab('ATIVIDADE')"
                class="px-3 py-1.5 rounded-xl bg-offWhite hover:bg-white text-midnightEspresso text-[11px] font-extrabold text-center shadow">
                Comprovante
              </button>
              <button onclick="subtract10MinutesFromTimer()"
                class="px-3 py-1 rounded-xl bg-darkBrown hover:bg-coffeeBean border border-coffeeBean text-[10px] font-bold text-goldenOrange">
                Simular -10m
              </button>
              <button onclick="openCancelOrFinishChoiceModal()"
                class="px-3 py-1 rounded-xl bg-terracotta/25 hover:bg-terracotta/40 border border-terracotta/50 text-[10px] font-bold text-red-200">
                Encerrar / Cancelar
              </button>
            </div>
          </div>

          <div class="w-full h-1.5 rounded-full bg-midnightEspresso overflow-hidden">
            <div id="liveHomeProgressBar" class="h-full bg-vibrantOrange transition-all duration-500" style="width: ${progressPct}%;"></div>
          </div>
        </div>
      ` : ''}

      <!-- 3. BARRA DE BUSCA DE DESTINO + SELETOR DE HORÁRIO -->
      <div class="bg-darkBrown border border-coffeeBean rounded-full p-2 pl-4 flex items-center justify-between gap-2 shadow-inner">
        <button onclick="openUberMapSheet('Rua Doutor Santos, 245', 'Centro, Montes Claros - MG')"
          class="flex-1 flex items-center gap-3 text-left min-w-0">
          <span class="text-base text-offWhite">🔍</span>
          <span class="text-sm font-extrabold text-offWhite/90 truncate">Para onde vai estacionar?</span>
        </button>

        <button onclick="openDurationPickerModal()"
          class="px-3.5 py-2 rounded-full bg-coffeeBean hover:bg-coffeeBean/80 text-offWhite text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all">
          <span>📅</span>
          <span>${state.durationHours}h • ${state.startTime}</span>
        </button>
      </div>

      <!-- 4. ATALHOS "PARA VOCÊ >" -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-extrabold text-offWhite flex items-center gap-1.5">
            <span>Para você</span>
            <span class="w-5 h-5 rounded-full bg-darkBrown border border-coffeeBean text-xs flex items-center justify-center text-lightBrown">›</span>
          </h2>
        </div>

        <div class="grid grid-cols-4 gap-2 text-center">
          ${[
            { icon: '🚗', label: 'Vaga Padrão', action: "quickFilterAndMap('PADRAO')" },
            { icon: '⚡', label: 'Elétrico', action: "quickFilterAndMap('ELETRICO')", tag: 'Novo' },
            { icon: '♿', label: 'PCD / Idoso', action: "quickFilterAndMap('PCD')" },
            { icon: '⏱️', label: 'Meu Tempo', action: "switchDriverBottomTab('ATIVIDADE')" }
          ].map(item => `
            <button onclick="${item.action}" class="flex flex-col items-center gap-1.5 group">
              <div class="relative w-15 h-15 py-3.5 w-full rounded-2xl bg-darkBrown group-hover:bg-coffeeBean border border-coffeeBean/80 flex items-center justify-center text-xl transition-all shadow">
                <span>${item.icon}</span>
                ${item.tag ? `<span class="absolute -top-2 px-2 py-0.2 rounded-full bg-vibrantOrange text-white text-[9px] font-extrabold">${item.tag}</span>` : ''}
              </div>
              <span class="text-[11px] font-semibold text-offWhite/90">${item.label}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 5. LOCALIZAÇÕES PREFERIDAS E DESTINOS SALVOS (REPOSICIONADAS ABAIXO) -->
      <div class="space-y-2 pt-1">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-extrabold text-offWhite">Localizações preferidas</h3>
          <span class="text-[11px] text-lightBrown">Montes Claros - MG</span>
        </div>

        <div class="bg-darkBrown/80 rounded-2xl border border-coffeeBean/60 divide-y divide-coffeeBean/50 overflow-hidden">
          ${[
            {
              icon: '★',
              title: 'HU — Hospital Universitário Clemente de Faria',
              sub: 'Av. Cula Mangabeira, Montes Claros - MG',
              estId: 'est_02'
            },
            {
              icon: '★',
              title: 'Rua Doutor Sinval Nogueira, 165',
              sub: 'Montes Claros - MG, 39400-159',
              estId: 'est_01'
            },
            {
              icon: '★',
              title: 'Centro — Praça Dr. Carlos / Rua Dr. Santos',
              sub: 'CapiPark Centro • R$ 8,00/h',
              estId: 'est_01'
            },
            {
              icon: '🕒',
              title: 'Unimontes — Campus Darcy Ribeiro (CCET)',
              sub: 'Av. Prof. Rui Braga, Vila Mauriceia, Montes Claros - MG',
              estId: 'est_04'
            }
          ].map(dest => `
            <button onclick="openUberMapSheet('${dest.title}', '${dest.sub}', '${dest.estId}')"
              class="w-full p-3.5 hover:bg-coffeeBean/40 flex items-center justify-between gap-3 text-left transition-colors">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-xl bg-coffeeBean flex items-center justify-center text-xs text-goldenOrange shrink-0">
                  ${dest.icon}
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-extrabold text-offWhite truncate">${dest.title}</p>
                  <p class="text-[11px] text-lightBrown truncate mt-0.5">${dest.sub}</p>
                </div>
              </div>
              <span class="text-lightBrown text-sm">›</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   SUBTELA UBER 2: MAPA + BOTTOM SHEET "ESCOLHER UMA VAGA"
   -------------------------------------------------------------------------- */
function renderUberDriverMapBottomSheet() {
  const selectedEst = state.estacionamentos.find(e => e.id === state.selectedParkingId) || state.estacionamentos[0];
  const freeSpotsOfSelected = selectedEst.vagas.filter(v => v.status === 'LIVRE');
  const activeSpot = freeSpotsOfSelected.find(v => v.id === state.selectedSpotId) || freeSpotsOfSelected[0] || null;
  if (activeSpot && state.selectedSpotId !== activeSpot.id) {
    state.selectedSpotId = activeSpot.id;
  }
  const totalSelectedPrice = (selectedEst.tarifaHora * state.durationHours).toFixed(2).replace('.', ',');

  return `
    <div class="flex-1 flex flex-col animate-fade-up">
      <!-- METADE SUPERIOR: MAPA DARK COM ROTA E PINS -->
      <div class="relative h-64 sm:h-72 uber-dark-map border-b border-coffeeBean overflow-hidden shrink-0">
        <svg class="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 260" preserveAspectRatio="none">
          <path d="M0 70 L400 130" stroke="#483C32" stroke-width="6" opacity="0.5"/>
          <path d="M110 0 L160 260" stroke="#483C32" stroke-width="6" opacity="0.5"/>
          <path d="M270 0 L240 260" stroke="#483C32" stroke-width="6" opacity="0.5"/>
          <path d="M75 95 L145 102 L195 148 L225 130" stroke="#EFECE6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="75" cy="95" r="7" fill="#EFECE6"/>
          <circle cx="75" cy="95" r="3" fill="#200F07"/>
        </svg>

        <div style="top: 41%; left: 13%;" class="absolute bg-midnightEspresso text-offWhite text-[10px] font-extrabold px-2 py-0.5 rounded-lg border border-coffeeBean shadow">
          6 min
        </div>

        <div class="absolute top-3 left-3 right-3 z-20 flex items-center gap-2">
          <button onclick="backToUberHome()"
            class="w-10 h-10 rounded-full bg-midnightEspresso/95 hover:bg-darkBrown text-offWhite border border-coffeeBean flex items-center justify-center font-extrabold shadow-lg shrink-0">
            ←
          </button>
          <div onclick="openDurationPickerModal()"
            class="cursor-pointer flex-1 bg-midnightEspresso/95 border border-coffeeBean rounded-2xl px-3.5 py-2 shadow-lg">
            <div class="flex items-center gap-1.5 text-[10px] text-lightBrown">
              <span class="w-2 h-2 rounded-full bg-vibrantOrange"></span>
              <span class="truncate">${state.currentGpsAddress} • ${state.durationHours}h (${state.startTime})</span>
            </div>
            <p class="text-xs font-extrabold text-offWhite truncate mt-0.5">${state.destinationName}</p>
          </div>
        </div>

        ${state.estacionamentos.map(est => {
          const isSel = est.id === selectedEst.id;
          const freeCount = est.vagas.filter(v => v.status === 'LIVRE').length;
          return `
            <button onclick="selectUberParking('${est.id}')"
              style="top: ${est.pinPos.top}; left: ${est.pinPos.left};"
              class="absolute -translate-x-1/2 -translate-y-1/2 z-10 transition-transform hover:scale-110">
              <div class="relative ${isSel ? 'beacon-pulse bg-vibrantOrange text-white scale-110' : 'bg-midnightEspresso text-offWhite'} px-2.5 py-1 rounded-xl border border-offWhite/40 shadow-lg text-[10px] font-extrabold flex items-center gap-1.5">
                ${getCapiVagaLogoSVG('w-4 h-4')}
                <span>R$${est.tarifaHora.toFixed(0)}</span>
                <span class="opacity-75">(${freeCount})</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- METADE INFERIOR: BOTTOM SHEET "ESCOLHER UMA VAGA" -->
      <div class="flex-1 bg-midnightEspresso -mt-3 rounded-t-3xl border-t border-coffeeBean z-20 flex flex-col justify-between">
        <div class="p-4 space-y-3">
          <div class="w-10 h-1 rounded-full bg-coffeeBean mx-auto"></div>
          <div class="flex items-center justify-between">
            <h2 class="text-base font-extrabold text-offWhite text-center flex-1">Escolher uma vaga</h2>
          </div>

          <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
            ${state.estacionamentos.map(est => {
              const isSelected = est.id === selectedEst.id;
              const freeList = est.vagas.filter(v => v.status === 'LIVRE');
              const totalCost = (est.tarifaHora * state.durationHours).toFixed(2).replace('.', ',');

              return `
                <button type="button" onclick="selectUberParking('${est.id}')"
                  class="w-full p-3 rounded-2xl transition-all flex items-center justify-between gap-3 text-left ${
                    isSelected
                      ? 'bg-darkBrown border-2 border-offWhite shadow-md'
                      : 'bg-transparent hover:bg-darkBrown/60 border-2 border-transparent'
                  }">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-12 h-11 rounded-xl bg-coffeeBean/60 flex items-center justify-center text-2xl shrink-0">
                      🚘
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="text-sm font-extrabold text-offWhite truncate">${est.nome}</span>
                        <span class="text-[11px] font-bold text-lightBrown shrink-0">🅿️ ${freeList.length}</span>
                      </div>
                      <p class="text-[11px] text-lightBrown mt-0.5">
                        ${est.etaChegada} · ${est.walkMin} min a pé • R$ ${est.tarifaHora.toFixed(2).replace('.', ',')}/h
                      </p>
                      ${est.tag ? `
                        <span class="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          est.tag === 'Mais barato' ? 'bg-vibrantOrange text-white' : 'bg-coffeeBean text-vanillaCustard'
                        }">
                          ✦ ${est.tag}
                        </span>
                      ` : ''}
                    </div>
                  </div>

                  <div class="text-right shrink-0">
                    <span class="text-sm font-extrabold text-offWhite">R$ ${totalCost}</span>
                    <span class="block text-[10px] text-lightBrown">${state.durationHours}h total</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="bg-darkBrown p-3 rounded-2xl border border-coffeeBean/70 space-y-2">
            <div class="flex items-center justify-between text-[11px]">
              <span class="font-bold text-lightBrown">Vaga livre em ${selectedEst.nome}:</span>
              <span class="font-mono font-extrabold text-goldenOrange">Placa: ${state.motoristaUser.placa}</span>
            </div>

            ${freeSpotsOfSelected.length === 0 ? `
              <p class="text-xs text-terracotta font-bold">Nenhuma vaga livre neste pátio agora. Escolha outro acima.</p>
            ` : `
              <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                ${freeSpotsOfSelected.map(v => {
                  const isVSel = activeSpot && activeSpot.id === v.id;
                  return `
                    <button type="button" onclick="selectUberSpecificSpot('${v.id}')"
                      class="px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap border transition-all ${
                        isVSel
                          ? 'bg-vibrantOrange text-white border-vibrantOrange shadow'
                          : 'bg-midnightEspresso text-offWhite border-coffeeBean hover:border-lightBrown'
                      }">
                      ${v.codigo} • ${formatSpotType(v.tipo)}
                    </button>
                  `;
                }).join('')}
              </div>
            `}
          </div>
        </div>

        <div class="p-4 pt-2 bg-midnightEspresso border-t border-coffeeBean/60 space-y-2.5">
          <button type="button" onclick="toggleUberPaymentMethod()"
            class="w-full py-1.5 px-2 rounded-xl hover:bg-darkBrown flex items-center justify-between text-xs transition-all">
            <div class="flex items-center gap-2.5">
              <span class="px-2 py-0.5 rounded bg-vibrantOrange text-white font-black text-[10px]">
                ${state.paymentMethod === 'PIX' ? 'PIX' : 'VISA'}
              </span>
              <span class="font-bold text-offWhite">
                ${state.paymentMethod === 'PIX' ? 'Pix Instantâneo (Aprovação Imediata)' : 'Visa Crédito •••• 4158'}
              </span>
            </div>
            <span class="text-lightBrown font-bold">›</span>
          </button>

          <button type="button" onclick="initiateUberReservationCheckout()"
            ${!activeSpot ? 'disabled' : ''}
            class="w-full py-3.5 rounded-2xl font-extrabold text-sm shadow-lg transition-all ${
              activeSpot
                ? 'bg-offWhite hover:bg-white text-midnightEspresso active:scale-[0.99]'
                : 'bg-coffeeBean text-lightBrown cursor-not-allowed'
            }">
            ${activeSpot
              ? `Reservar ${selectedEst.nome} (${activeSpot.codigo}) • R$ ${totalSelectedPrice}`
              : 'Sem vagas livres neste pátio'}
          </button>
        </div>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   SUBTELA UBER 3: ATIVIDADE / TEMPORIZADOR E HISTÓRICO
   -------------------------------------------------------------------------- */
function renderUberDriverActivity() {
  const res = state.activeReservation;
  return `
    <div class="p-4 space-y-5 animate-fade-up">
      <div class="flex items-center justify-between pt-1">
        <h2 class="text-lg font-black text-offWhite">Atividade e Reservas</h2>
        <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-darkBrown border border-coffeeBean text-goldenOrange">UC-04 • UC-05</span>
      </div>

      ${res ? `
        <div class="rounded-3xl p-4 bg-gradient-to-br from-coffeeBean via-darkBrown to-midnightEspresso border-2 border-vibrantOrange shadow-xl space-y-3.5">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-0.5 rounded-full bg-vibrantOrange text-white text-[10px] font-extrabold uppercase">
              Reserva Ativa (RF-008)
            </span>
            <span class="font-mono text-xs font-extrabold text-goldenOrange">${res.codigoComprovante}</span>
          </div>

          <div>
            <h3 class="text-base font-black text-offWhite">${res.estacionamentoNome} • Vaga ${res.vagaCodigo}</h3>
            <p class="text-xs text-lightBrown">Veículo: <strong>${res.placa}</strong> • Início: ${res.inicio} (${res.duracaoHoras}h)</p>
          </div>

          <div class="bg-midnightEspresso/85 rounded-2xl p-4 flex items-center justify-between border border-white/10">
            <div>
              <span class="text-[11px] text-lightBrown block">
                ${!res.inTolerance ? 'Tempo restante:' : (res.toleranceSeconds > 0 ? 'Tolerância gratuita (RN-006):' : 'Tempo excedido:')}
              </span>
              <span id="liveClockActivity" class="text-3xl font-mono font-black text-vibrantOrange">
                ${!res.inTolerance ? formatHHMMSS(res.remainingSeconds) : (res.toleranceSeconds > 0 ? formatMMSS(res.toleranceSeconds) : `+${formatMMSS(res.overtimeSeconds)}`)}
              </span>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-lightBrown block">Adicional pós-tolerância</span>
              <span id="liveOvertimeFee" class="text-sm font-extrabold text-offWhite">R$ ${res.taxaAdicional.toFixed(2).replace('.', ',')}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button onclick="simulate10MinPush()"
              class="py-2 px-2.5 rounded-xl bg-darkBrown hover:bg-coffeeBean border border-goldenOrange/40 text-[11px] font-bold text-goldenOrange">
              ⏰ Simular 10 min (RF-009)
            </button>
            <button onclick="simulateTolerance5Min()"
              class="py-2 px-2.5 rounded-xl bg-darkBrown hover:bg-coffeeBean border border-coffeeBean text-[11px] font-bold text-offWhite">
              ⏳ Simular Tolerância (RN-006)
            </button>
          </div>

          <div class="flex gap-2 pt-1">
            <button onclick="openCancelModalRN005()"
              class="flex-1 py-3 rounded-2xl bg-terracotta/25 hover:bg-terracotta/40 text-red-200 border border-terracotta/50 text-xs font-extrabold">
              Cancelar (RN-005)
            </button>
            <button onclick="completeDriverStay()"
              class="flex-1 py-3 rounded-2xl bg-offWhite hover:bg-white text-midnightEspresso text-xs font-extrabold shadow">
              Liberar Vaga (Concluir)
            </button>
          </div>
        </div>
      ` : `
        <div class="bg-darkBrown p-5 rounded-3xl border border-coffeeBean text-center space-y-2.5">
          <span class="text-3xl block">🅿️</span>
          <h3 class="text-sm font-extrabold text-offWhite">Nenhuma reserva ativa no momento</h3>
          <p class="text-xs text-lightBrown">Escolha um estacionamento no mapa para garantir sua vaga antecipada.</p>
          <button onclick="switchDriverBottomTab('VAGAS')"
            class="mt-1 px-5 py-2.5 rounded-2xl bg-vibrantOrange text-white text-xs font-extrabold">
            Buscar Vagas Agora
          </button>
        </div>
      `}

      <div class="space-y-2.5">
        <h3 class="text-sm font-extrabold text-offWhite">Anteriores</h3>
        <div class="space-y-2">
          ${state.reservas.map(r => `
            <div class="bg-darkBrown/90 p-3.5 rounded-2xl border border-coffeeBean/60 flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-extrabold text-offWhite">${r.estacionamentoNome} • Vaga ${r.vagaCodigo}</p>
                <p class="text-[11px] text-lightBrown">${r.data} • ${r.horario}</p>
                <span class="font-mono text-[10px] text-goldenOrange">${r.codigoComprovante}</span>
              </div>
              <div class="text-right">
                <span class="text-xs font-extrabold text-offWhite block">R$ ${r.valorTotal.toFixed(2).replace('.', ',')}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded ${
                  r.status === 'CANCELADA' ? 'bg-terracotta/30 text-red-200' : 'bg-coffeeBean text-vanillaCustard'
                }">
                  ${r.status}
                </span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   SUBTELA UBER 4: CONTA DO MOTORISTA
   -------------------------------------------------------------------------- */
function renderUberDriverAccount() {
  const u = state.motoristaUser;
  return `
    <div class="p-4 space-y-5 animate-fade-up">
      <div class="flex items-center justify-between bg-darkBrown p-4 rounded-3xl border border-coffeeBean">
        <div>
          <h2 class="text-lg font-black text-offWhite">${u.nome}</h2>
          <p class="text-xs text-lightBrown">${u.email}</p>
          <span class="inline-block mt-1.5 px-2.5 py-0.5 rounded-lg bg-coffeeBean text-goldenOrange font-mono text-xs font-extrabold">
            Placa: ${u.placa}
          </span>
        </div>
        <div class="w-14 h-14 rounded-full bg-vibrantOrange text-white font-black text-lg flex items-center justify-center">
          ${u.nome.split(' ').slice(0, 2).map(n => n[0]).join('')}
        </div>
      </div>

      <div class="bg-darkBrown rounded-2xl border border-coffeeBean divide-y divide-coffeeBean/50 text-xs">
        <div class="p-3.5 flex justify-between">
          <span class="text-lightBrown">CPF Cadastrado</span>
          <strong class="text-offWhite">${u.cpf}</strong>
        </div>
        <div class="p-3.5 flex justify-between">
          <span class="text-lightBrown">Telefone</span>
          <strong class="text-offWhite">${u.telefone}</strong>
        </div>
        <div class="p-3.5 flex justify-between">
          <span class="text-lightBrown">Consentimento LGPD (RQ-004)</span>
          <strong class="text-emerald-400">✓ Ativo</strong>
        </div>
      </div>

      <div class="space-y-2.5 pt-2">
        <button onclick="openLgpdDeletionModal()"
          class="w-full py-3 rounded-2xl bg-darkBrown hover:bg-coffeeBean border border-terracotta/50 text-terracotta font-extrabold text-xs">
          🗑️ Solicitar Exclusão de Dados (LGPD • RQ-004)
        </button>
        <a href="index.html"
          class="block text-center w-full py-3 rounded-2xl bg-offWhite hover:bg-white text-midnightEspresso font-extrabold text-xs shadow">
          🚪 Sair da Conta (Voltar ao Login)
        </a>
      </div>
    </div>
  `;
}

/* ==========================================================================
   INTERAÇÕES E REGRAS DE NEGÓCIO DO MOTORISTA
   ========================================================================== */
function setDriverTopTab(tab) {
  state.driverTopTab = tab;
  saveState();
  renderCurrentView();
}

function switchDriverBottomTab(tab) {
  state.driverBottomTab = tab;
  if (tab === 'INICIO') state.driverScreen = 'HOME';
  else if (tab === 'VAGAS') state.driverScreen = 'MAP_SHEET';
  saveState();
  renderCurrentView();
}

function openUberMapSheet(destName, destSub, estId = 'est_01') {
  state.destinationName = destName;
  state.destinationSub = destSub;
  state.selectedParkingId = estId;
  state.driverScreen = 'MAP_SHEET';
  state.driverBottomTab = 'VAGAS';
  saveState();
  renderCurrentView();
}

function quickFilterAndMap(tipo) {
  const matchEst = state.estacionamentos.find(e => e.vagas.some(v => v.tipo === tipo && v.status === 'LIVRE'));
  if (matchEst) {
    state.selectedParkingId = matchEst.id;
    const spot = matchEst.vagas.find(v => v.tipo === tipo && v.status === 'LIVRE');
    if (spot) state.selectedSpotId = spot.id;
  }
  state.driverScreen = 'MAP_SHEET';
  state.driverBottomTab = 'VAGAS';
  saveState();
  renderCurrentView();
  showToast(`Filtrando vagas do tipo ${formatSpotType(tipo)}`, 'info');
}

function backToUberHome() {
  state.driverScreen = 'HOME';
  state.driverBottomTab = 'INICIO';
  saveState();
  renderCurrentView();
}

function selectUberParking(estId) {
  state.selectedParkingId = estId;
  const est = state.estacionamentos.find(e => e.id === estId);
  const firstFree = est?.vagas.find(v => v.status === 'LIVRE');
  state.selectedSpotId = firstFree ? firstFree.id : null;
  saveState();
  renderCurrentView();
}

function selectUberSpecificSpot(vagaId) {
  state.selectedSpotId = vagaId;
  saveState();
  renderCurrentView();
}

function toggleUberPaymentMethod() {
  state.paymentMethod = state.paymentMethod === 'PIX' ? 'CARTAO' : 'PIX';
  saveState();
  renderCurrentView();
}

function openChangeCurrentLocationModal() {
  const locations = [
    { address: 'Av. Coronel Prates, 340', district: 'Centro, Montes Claros - MG', gps: 'GPS Ativo • Precisão 8m' },
    { address: 'Av. Prof. Rui Braga, s/n (Unimontes)', district: 'Vila Mauriceia, Montes Claros - MG', gps: 'GPS Ativo • Precisão 6m' },
    { address: 'Av. Cula Mangabeira, 562 (Hospital HU)', district: 'Santo Expedito, Montes Claros - MG', gps: 'GPS Ativo • Precisão 10m' },
    { address: 'Av. Donato Quintino, 90 (Shopping)', district: 'Cidade Nova, Montes Claros - MG', gps: 'GPS Ativo • Precisão 5m' }
  ];

  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-midnightEspresso text-offWhite border border-coffeeBean p-5 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-base font-extrabold">Alterar / Simular Localização Atual</h3>
          <p class="text-[11px] text-lightBrown">Selecione um ponto de GPS em Montes Claros - MG</p>
        </div>
        <button onclick="closeActionModal()" class="w-8 h-8 rounded-full bg-coffeeBean text-xs font-bold">✕</button>
      </div>
      <div class="space-y-2">
        ${locations.map((loc, idx) => `
          <button type="button" onclick="setSimulatedCurrentLocation(${idx})"
            class="w-full p-3 rounded-2xl bg-darkBrown hover:bg-coffeeBean border border-coffeeBean text-left flex items-center justify-between gap-2 transition-all">
            <div>
              <p class="text-xs font-extrabold text-offWhite">📍 ${loc.address}</p>
              <p class="text-[11px] text-lightBrown">${loc.district}</p>
            </div>
            <span class="text-xs text-vibrantOrange font-bold">Usar</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

function setSimulatedCurrentLocation(idx) {
  const locations = [
    { address: 'Av. Coronel Prates, 340', district: 'Centro, Montes Claros - MG', gps: 'GPS Ativo • Precisão 8m' },
    { address: 'Av. Prof. Rui Braga, s/n (Unimontes)', district: 'Vila Mauriceia, Montes Claros - MG', gps: 'GPS Ativo • Precisão 6m' },
    { address: 'Av. Cula Mangabeira, 562 (Hospital HU)', district: 'Santo Expedito, Montes Claros - MG', gps: 'GPS Ativo • Precisão 10m' },
    { address: 'Av. Donato Quintino, 90 (Shopping)', district: 'Cidade Nova, Montes Claros - MG', gps: 'GPS Ativo • Precisão 5m' }
  ];
  const chosen = locations[idx];
  if (!chosen) return;
  state.currentGpsAddress = chosen.address;
  state.currentGpsDistrict = chosen.district;
  state.currentGpsCoords = chosen.gps;
  saveState();
  closeActionModal();
  renderCurrentView();
  showToast(`Localização atualizada para ${chosen.address}`, 'info');
}

function subtract10MinutesFromTimer() {
  const res = state.activeReservation;
  if (!res) return;

  if (!res.inTolerance) {
    if (res.remainingSeconds > 600) {
      res.remainingSeconds = Math.max(1, res.remainingSeconds - 600);
      if (res.remainingSeconds <= 600 && !res.sent10MinPush) {
        res.sent10MinPush = true;
        addPushNotification(
          '⏰ Faltam menos de 10 minutos para encerrar sua vaga!',
          `Sua reserva na vaga ${res.vagaCodigo} (${res.estacionamentoNome}) entrou nos 10 minutos finais (RF-009).`
        );
      }
      showToast('Simulação: -10 minutos descontados do timer!', 'info');
    } else {
      res.remainingSeconds = 1;
      showToast('Simulação: encerrando tempo contratado para iniciar tolerância de 5 min (RN-006)...', 'warning');
    }
  } else if (res.toleranceSeconds > 0) {
    res.toleranceSeconds = Math.max(0, res.toleranceSeconds - 150);
    showToast('Simulação: avançando contagem da tolerância gratuita (RN-006).', 'warning');
  }
  saveState();
  renderCurrentView();
}

function openCancelOrFinishChoiceModal() {
  const res = state.activeReservation;
  if (!res) return;
  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-midnightEspresso text-offWhite border border-coffeeBean p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-extrabold">Gerenciar Reserva • Vaga ${res.vagaCodigo}</h3>
        <button onclick="closeActionModal()" class="w-8 h-8 rounded-full bg-coffeeBean text-xs font-bold">✕</button>
      </div>
      <p class="text-xs text-lightBrown">
        Escolha se deseja <strong>liberar a vaga</strong> (concluir estadia normalmente) ou <strong>cancelar antecipadamente</strong> aplicando a política de reembolso <strong>RN-005</strong>.
      </p>
      <div class="space-y-2">
        <button onclick="closeActionModal(); completeDriverStay();"
          class="w-full py-3 rounded-2xl bg-offWhite hover:bg-white text-midnightEspresso font-extrabold text-xs">
          ✅ Liberar Vaga e Concluir Estadia
        </button>
        <button onclick="openCancelModalRN005()"
          class="w-full py-3 rounded-2xl bg-terracotta/25 hover:bg-terracotta/40 text-red-200 border border-terracotta/50 font-extrabold text-xs">
          ⚠️ Cancelar Reserva (Verificar Reembolso RN-005)
        </button>
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

function openDurationPickerModal() {
  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-darkBrown text-offWhite p-5 border border-coffeeBean space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-extrabold">Agendar Horário e Duração</h3>
        <button onclick="closeActionModal()" class="w-8 h-8 rounded-full bg-coffeeBean text-xs font-bold">✕</button>
      </div>
      <div class="space-y-3 text-xs">
        <div>
          <label class="block text-lightBrown font-bold mb-1">Horário de Chegada</label>
          <input id="modalStartTime" type="time" value="${state.startTime}"
            class="w-full px-3.5 py-2.5 rounded-xl bg-midnightEspresso border border-coffeeBean text-offWhite font-bold" />
        </div>
        <div>
          <label class="block text-lightBrown font-bold mb-1">Tempo de Permanência (Horas)</label>
          <div class="grid grid-cols-4 gap-2">
            ${[1, 2, 3, 4].map(h => `
              <button type="button" onclick="applyDurationAndTime(${h})"
                class="py-2.5 rounded-xl font-extrabold border ${state.durationHours === h ? 'bg-vibrantOrange text-white border-vibrantOrange' : 'bg-midnightEspresso text-offWhite border-coffeeBean'}">
                ${h}h
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

function applyDurationAndTime(hours) {
  const timeVal = document.getElementById('modalStartTime')?.value || state.startTime;
  state.durationHours = hours;
  state.startTime = timeVal;
  saveState();
  closeActionModal();
  renderCurrentView();
  showToast(`Duração atualizada para ${hours}h às ${timeVal}`, 'info');
}

function initiateUberReservationCheckout() {
  if (state.activeReservation) {
    showToast('Você já possui uma reserva ativa! Encerre-a antes de fazer outra.', 'warning');
    return;
  }

  const est = state.estacionamentos.find(e => e.id === state.selectedParkingId);
  const vaga = est?.vagas.find(v => v.id === state.selectedSpotId);
  if (!est || !vaga || vaga.status !== 'LIVRE') return;

  const valorTotal = Number((est.tarifaHora * state.durationHours).toFixed(2));

  state.checkoutHold = {
    estId: est.id,
    estNome: est.nome,
    vagaId: vaga.id,
    vagaCodigo: vaga.codigo,
    placa: state.motoristaUser.placa,
    inicio: state.startTime,
    duracaoHoras: state.durationHours,
    valorTotal,
    secondsLeft: 300
  };
  saveState();

  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-midnightEspresso text-offWhite border border-coffeeBean overflow-hidden">
      <div class="bg-darkBrown px-5 py-4 flex items-center justify-between border-b border-coffeeBean">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-extrabold uppercase text-goldenOrange">Bloqueio Temporário (RN-002)</span>
            <span id="holdTimerDisplay" class="px-2 py-0.5 rounded bg-vibrantOrange text-white font-mono text-xs font-black">05:00</span>
          </div>
          <h3 class="text-base font-extrabold mt-0.5">Pagamento Antecipado (RI-002)</h3>
        </div>
        <button onclick="closeActionModal()" class="w-8 h-8 rounded-full bg-coffeeBean text-xs font-bold">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <div class="bg-darkBrown p-3.5 rounded-2xl border border-coffeeBean flex items-center justify-between">
          <div>
            <p class="text-xs font-extrabold text-offWhite">${est.nome} • Vaga ${vaga.codigo}</p>
            <p class="text-[11px] text-lightBrown">Placa ${state.motoristaUser.placa} • ${state.durationHours}h (${state.startTime})</p>
          </div>
          <span class="text-lg font-black text-goldenOrange">R$ ${valorTotal.toFixed(2).replace('.', ',')}</span>
        </div>

        ${state.paymentMethod === 'PIX' ? `
          <div class="bg-vanillaCustard text-midnightEspresso p-4 rounded-2xl text-center space-y-2">
            <svg class="w-24 h-24 mx-auto" viewBox="0 0 100 100" fill="none">
              <rect width="100" height="100" rx="10" fill="#EFECE6"/>
              <rect x="12" y="12" width="24" height="24" rx="4" stroke="#200F07" stroke-width="5"/>
              <rect x="19" y="19" width="10" height="10" fill="#FF5A1F"/>
              <rect x="64" y="12" width="24" height="24" rx="4" stroke="#200F07" stroke-width="5"/>
              <rect x="71" y="19" width="10" height="10" fill="#FF5A1F"/>
              <rect x="12" y="64" width="24" height="24" rx="4" stroke="#200F07" stroke-width="5"/>
              <rect x="19" y="71" width="10" height="10" fill="#FF5A1F"/>
              <path d="M46 16H54V32H46V16ZM44 44H58V58H44V44ZM66 46H86V54H66V46ZM46 66H62V86H46V66ZM70 68H86V86H70V68Z" fill="#200F07"/>
            </svg>
            <p class="text-[11px] font-bold text-coffeeBean">QR Code Pix gerado pelo Gateway Externo</p>
          </div>
        ` : `
          <div class="bg-darkBrown p-3.5 rounded-2xl border border-coffeeBean text-xs space-y-1">
            <p class="font-bold text-emerald-400">🔒 Cartão Tokenizado (Visa •••• 4158)</p>
            <p class="text-[11px] text-lightBrown">Nenhum dado sensível armazenado no CapiVaga (RI-002).</p>
          </div>
        `}

        <div class="space-y-2">
          <button onclick="approveWebhookPayment()"
            class="w-full py-3.5 rounded-2xl bg-vibrantOrange hover:bg-vividOrange text-white font-extrabold text-xs shadow-lg">
            ✅ Simular Aprovação (Webhook)
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="simulateGatewayRefusal()"
              class="py-2 px-2 rounded-xl bg-darkBrown hover:bg-coffeeBean text-terracotta border border-terracotta/40 text-[11px] font-bold">
              ⚠️ Simular Recusa (EX02)
            </button>
            <button onclick="expireCheckoutHold()"
              class="py-2 px-2 rounded-xl bg-darkBrown hover:bg-coffeeBean text-lightBrown border border-coffeeBean text-[11px] font-bold">
              ⏳ Expirar 5 min (EX03)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

function approveWebhookPayment() {
  const hold = state.checkoutHold;
  if (!hold) return;

  const est = state.estacionamentos.find(e => e.id === hold.estId);
  const vaga = est?.vagas.find(v => v.id === hold.vagaId);
  if (vaga) vaga.status = 'RESERVADA';

  const codeNum = Math.floor(5000 + Math.random() * 4999);
  const codigoComprovante = `CPV-20261128-${codeNum}`;

  state.activeReservation = {
    id: `res_${Date.now()}`,
    codigoComprovante,
    estacionamentoId: est.id,
    estacionamentoNome: est.nome,
    tarifaHora: est.tarifaHora,
    vagaId: vaga.id,
    vagaCodigo: vaga.codigo,
    placa: hold.placa,
    inicio: hold.inicio,
    duracaoHoras: hold.duracaoHoras,
    totalSeconds: hold.duracaoHoras * 3600,
    valorTotal: hold.valorTotal,
    remainingSeconds: hold.duracaoHoras * 3600,
    sent10MinPush: false,
    inTolerance: false,
    toleranceSeconds: 0,
    overtimeSeconds: 0,
    taxaAdicional: 0,
    status: 'CONFIRMADA'
  };

  state.checkoutHold = null;
  saveState();
  closeActionModal();

  addPushNotification(
    `🎉 Reserva Confirmada • ${codigoComprovante}`,
    `Vaga ${vaga.codigo} garantida em ${est.nome} para a placa ${hold.placa}.`
  );

  state.driverBottomTab = 'INICIO';
  state.driverScreen = 'HOME';
  saveState();
  renderCurrentView();
  showToast(`Reserva ${codigoComprovante} confirmada!`, 'success');
}

function simulateGatewayRefusal() {
  closeActionModal();
  addPushNotification(
    '⚠️ Pagamento Recusado pelo Gateway (EX02)',
    'Não foi possível processar seu pagamento. A vaga continua bloqueada temporariamente.'
  );
  showToast('Pagamento recusado (EX02). Tente novamente antes dos 5 minutos.', 'error');
}

function expireCheckoutHold() {
  if (!state.checkoutHold) return;
  const vCod = state.checkoutHold.vagaCodigo;
  state.checkoutHold = null;
  saveState();
  closeActionModal();
  addPushNotification(
    '⏳ Bloqueio de 5 minutos expirado (EX03)',
    `O tempo para pagamento da vaga ${vCod} expirou e ela voltou a ficar livre.`
  );
  renderCurrentView();
  showToast(`Tempo expirado (EX03). Vaga ${vCod} liberada novamente.`, 'warning');
}

function simulate10MinPush() {
  if (!state.activeReservation) return;
  state.activeReservation.inTolerance = false;
  state.activeReservation.remainingSeconds = 601;
  saveState();
  showToast('Relógio avançado para 10 minutos restantes...', 'info');
}

function simulateTolerance5Min() {
  if (!state.activeReservation) return;
  state.activeReservation.inTolerance = false;
  state.activeReservation.remainingSeconds = 1;
  saveState();
  showToast('Simulando encerramento do tempo contratado...', 'info');
}

function openCancelModalRN005() {
  const res = state.activeReservation;
  if (!res) return;

  const isFullRefund = !res.inTolerance && res.remainingSeconds > 1800;
  const retention = isFullRefund ? 0 : Number((res.valorTotal * 0.25).toFixed(2));
  const refund = Number((res.valorTotal - retention).toFixed(2));

  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-midnightEspresso text-offWhite border border-coffeeBean p-5 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-extrabold">Cancelar Reserva (RN-005)</h3>
        <button onclick="closeActionModal()" class="w-8 h-8 rounded-full bg-coffeeBean text-xs font-bold">✕</button>
      </div>
      <div class="p-3.5 rounded-2xl ${isFullRefund ? 'bg-emerald-950/70 border border-emerald-600/50' : 'bg-amber-950/70 border border-amber-600/50'} text-xs space-y-1">
        <p class="font-extrabold ${isFullRefund ? 'text-emerald-300' : 'text-goldenOrange'}">
          ${isFullRefund ? '✅ Reembolso Integral (100%)' : '⚠️ Retenção Operacional de 25%'}
        </p>
        <p class="text-[11px] text-offWhite/80">
          ${isFullRefund
            ? 'Cancelamento realizado com mais de 30 minutos de antecedência (RN-005).'
            : 'Cancelamento realizado com menos de 30 minutos de antecedência (RN-005).'}
        </p>
      </div>
      <div class="bg-darkBrown p-3.5 rounded-2xl text-xs space-y-1.5">
        <div class="flex justify-between"><span class="text-lightBrown">Valor pago:</span><strong>R$ ${res.valorTotal.toFixed(2).replace('.', ',')}</strong></div>
        <div class="flex justify-between"><span class="text-lightBrown">Retenção RN-005:</span><strong class="text-terracotta">- R$ ${retention.toFixed(2).replace('.', ',')}</strong></div>
        <div class="flex justify-between pt-2 border-t border-coffeeBean text-sm"><span class="font-bold">Estorno:</span><strong class="text-emerald-400">R$ ${refund.toFixed(2).replace('.', ',')}</strong></div>
      </div>
      <div class="flex gap-2">
        <button onclick="closeActionModal()" class="flex-1 py-2.5 rounded-xl bg-darkBrown text-offWhite font-bold text-xs">Voltar</button>
        <button onclick="confirmCancelDriverReservation(${refund})" class="flex-1 py-2.5 rounded-xl bg-terracotta text-white font-extrabold text-xs">Confirmar</button>
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

function confirmCancelDriverReservation(refund) {
  const res = state.activeReservation;
  if (!res) return;

  const est = state.estacionamentos.find(e => e.id === res.estacionamentoId);
  const vaga = est?.vagas.find(v => v.id === res.vagaId);
  if (vaga) vaga.status = 'LIVRE';

  state.reservas.unshift({
    id: res.id,
    codigoComprovante: res.codigoComprovante,
    estacionamentoId: res.estacionamentoId,
    estacionamentoNome: res.estacionamentoNome,
    vagaCodigo: res.vagaCodigo,
    placa: res.placa,
    motoristaNome: state.motoristaUser.nome,
    data: '28/11/2026',
    horario: `${res.inicio} (Cancelada)`,
    duracaoHoras: res.duracaoHoras,
    valorTotal: res.valorTotal,
    status: 'CANCELADA'
  });

  state.activeReservation = null;
  saveState();
  closeActionModal();
  addPushNotification(
    '🧾 Reserva Cancelada • Estorno Solicitado',
    `A vaga ${res.vagaCodigo} foi liberada. Estorno de R$ ${refund.toFixed(2).replace('.', ',')} processado.`
  );
  renderCurrentView();
  showToast('Reserva cancelada e vaga liberada no mapa.', 'info');
}

function completeDriverStay() {
  const res = state.activeReservation;
  if (!res) return;

  const est = state.estacionamentos.find(e => e.id === res.estacionamentoId);
  const vaga = est?.vagas.find(v => v.id === res.vagaId);
  if (vaga) vaga.status = 'LIVRE';

  state.reservas.unshift({
    id: res.id,
    codigoComprovante: res.codigoComprovante,
    estacionamentoId: res.estacionamentoId,
    estacionamentoNome: res.estacionamentoNome,
    vagaCodigo: res.vagaCodigo,
    placa: res.placa,
    motoristaNome: state.motoristaUser.nome,
    data: '28/11/2026',
    horario: `${res.inicio} (${res.duracaoHoras}h)`,
    duracaoHoras: res.duracaoHoras,
    valorTotal: Number((res.valorTotal + res.taxaAdicional).toFixed(2)),
    status: 'CONCLUIDA'
  });

  state.activeReservation = null;
  saveState();
  addPushNotification(
    '✅ Estadia Concluída no CapiVaga',
    `Vaga ${res.vagaCodigo} liberada em ${res.estacionamentoNome}. Obrigado por utilizar o CapiVaga!`
  );
  renderCurrentView();
  showToast('Estadia encerrada e vaga liberada!', 'success');
}

function openLgpdDeletionModal() {
  const card = document.getElementById('actionModalCard');
  card.innerHTML = `
    <div class="bg-midnightEspresso text-offWhite border border-coffeeBean p-5 space-y-4">
      <h3 class="text-base font-extrabold text-terracotta">Direito ao Esquecimento (LGPD • RQ-004)</h3>
      <p class="text-xs text-lightBrown leading-relaxed">
        Conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018), você pode solicitar a anonimização e exclusão definitiva dos seus dados pessoais e placas vinculadas.
      </p>
      <div class="flex gap-2">
        <button onclick="closeActionModal()" class="flex-1 py-2.5 rounded-xl bg-darkBrown text-xs font-bold">Cancelar</button>
        <a href="index.html"
          class="flex-1 text-center py-2.5 rounded-xl bg-terracotta text-white text-xs font-extrabold">Confirmar Exclusão</a>
      </div>
    </div>
  `;
  document.getElementById('actionModal').classList.remove('hidden');
}

window.addEventListener('DOMContentLoaded', () => {
  const frameBtn = document.getElementById('btnToggleFrame');
  if (frameBtn) {
    frameBtn.textContent = state.useMobileFrame ? '📱 Moldura App Mobile' : '🖥️ Tela Cheia Web';
  }
  renderCurrentView();
});