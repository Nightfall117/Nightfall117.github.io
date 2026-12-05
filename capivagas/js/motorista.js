/* ==========================================================================
   LÓGICA DA PÁGINA DO MOTORISTA (motorista.html) — PROPORÇÕES ORIGINAIS
   ========================================================================== */

let driverScreen = 'HOME';       // 'HOME' | 'MAP_SHEET'
let driverTopTab = 'ESTACIONAR'; // 'ESTACIONAR' | 'AGENDAR' | 'FAVORITOS'
let driverBottomTab = 'INICIO';  // 'INICIO' | 'VAGAS' | 'ATIVIDADE' | 'CONTA'
let destinationName = 'Rua Doutor Santos, 245';
let destinationSub = 'Centro, Montes Claros - MG';
let durationHours = 2;
let startTime = '14:00';
let selectedParkingId = 'est_01';
let selectedSpotId = 'v_04';
let paymentMethod = 'PIX';

setInterval(() => {
  if (state.checkoutHold && state.checkoutHold.secondsLeft > 0) {
    state.checkoutHold.secondsLeft -= 1;
    const holdEl = document.getElementById('holdTimerDisplay');
    if (holdEl) holdEl.textContent = formatMMSS(state.checkoutHold.secondsLeft);
    if (state.checkoutHold.secondsLeft === 0) expireCheckoutHold();
  }

  if (state.activeReservation && state.activeReservation.status === 'CONFIRMADA') {
    const res = state.activeReservation;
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
        renderMotoristaPage();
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
}, 1000);

function updateLiveTimerDOM() {
  const res = state.activeReservation;
  if (!res) return;
  const clockMMSS = !res.inTolerance
    ? formatMMSS(res.remainingSeconds)
    : (res.toleranceSeconds > 0 ? formatMMSS(res.toleranceSeconds) : `+${formatMMSS(res.overtimeSeconds)}`);
  const clockHHMMSS = !res.inTolerance
    ? formatHHMMSS(res.remainingSeconds)
    : (res.toleranceSeconds > 0 ? formatMMSS(res.toleranceSeconds) : `+${formatMMSS(res.overtimeSeconds)}`);

  const el1 = document.getElementById('liveClockActivity');
  const el2 = document.getElementById('liveClockHomePill');
  const elExtra = document.getElementById('liveOvertimeFee');
  if (el1) el1.textContent = clockHHMMSS;
  if (el2) el2.textContent = clockMMSS;
  if (elExtra) elExtra.textContent = `R$ ${res.taxaAdicional.toFixed(2).replace('.', ',')}`;
}

function renderMotoristaPage() {
  const container = document.getElementById('motoristaContainer');
  if (!container) return;

  let innerScreen = '';
  if (driverBottomTab === 'ATIVIDADE') {
    innerScreen = renderDriverActivity();
  } else if (driverBottomTab === 'CONTA') {
    innerScreen = renderDriverAccount();
  } else if (driverScreen === 'MAP_SHEET' || driverBottomTab === 'VAGAS') {
    innerScreen = renderDriverMapBottomSheet();
  } else {
    innerScreen = renderDriverHome();
  }

  container.innerHTML = `
    <div class="w-full max-w-[540px] h-[1100px] mx-auto my-2 sm:my-4 rounded-[36px] border-[6px] border-coffeeBean shadow-2xl overflow-hidden bg-midnightEspresso text-offWhite flex flex-col relative">
      <div class="flex-1 flex flex-col overflow-y-auto pb-24">
        ${innerScreen}
      </div>

      <!-- Barra de Navegação Inferior Fixa Estilo Pílula Flutuante -->
      <div class="absolute bottom-3 left-3 right-3 z-30">
        <nav class="bg-darkBrown/95 backdrop-blur-md border border-coffeeBean/80 rounded-full px-2 py-1.5 shadow-2xl flex items-center justify-around">
          ${[
            { id: 'INICIO', label: 'Início', icon: '🏠' },
            { id: 'VAGAS', label: 'Vagas', icon: '🗺️' },
            { id: 'ATIVIDADE', label: 'Atividade', icon: '🧾', badge: state.activeReservation ? '1' : null },
            { id: 'CONTA', label: 'Conta', icon: '👤' }
          ].map(item => {
            const active = driverBottomTab === item.id;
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

function renderDriverHome() {
  const unreadCount = state.notifications.filter(n => !n.lida).length;

  return `
    <div class="p-4 space-y-5 animate-fade-up">
      <!-- Topo: Localização atual + Caixa de entrada -->
      <div class="flex items-center justify-between pt-1">
        <button onclick="openUberMapSheet('Rua Doutor Santos, 245', 'Centro, Montes Claros - MG')"
          class="flex items-center gap-2 text-left group">
          <span class="w-2.5 h-2.5 rounded-full bg-vibrantOrange ring-4 ring-vibrantOrange/20"></span>
          <span class="text-xs font-bold text-offWhite group-hover:text-goldenOrange transition-colors">
            Centro, Montes Claros - MG <span class="text-lightBrown">▾</span>
          </span>
        </button>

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
          const isAct = driverTopTab === tab.id;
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

      <!-- Pílula Laranja de Reserva Ativa -->
      ${state.activeReservation ? `
        <div onclick="switchDriverBottomTab('ATIVIDADE')"
          class="cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-vibrantOrange to-vividOrange text-white shadow-lg flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="text-xl">⏱️</span>
            <div>
              <p class="text-xs font-black">Reserva Ativa • Vaga ${state.activeReservation.vagaCodigo}</p>
              <p class="text-[11px] text-white/90">${state.activeReservation.estacionamentoNome}</p>
            </div>
          </div>
          <span id="liveClockHomePill" class="font-mono font-black text-sm bg-midnightEspresso/40 px-2.5 py-1 rounded-xl">
            ${formatMMSS(state.activeReservation.remainingSeconds)}
          </span>
        </div>
      ` : ''}

      <!-- Barra de Busca Grande Arredondada + Pílula Duração -->
      <div class="bg-darkBrown border border-coffeeBean rounded-full p-2 pl-4 flex items-center justify-between gap-2 shadow-inner">
        <button onclick="openUberMapSheet('Rua Doutor Santos, 245', 'Centro, Montes Claros - MG')"
          class="flex-1 flex items-center gap-3 text-left">
          <span class="text-base text-offWhite">🔍</span>
          <span class="text-sm font-extrabold text-offWhite/90 truncate">Para onde vai estacionar?</span>
        </button>

        <button onclick="openDurationPickerModal()"
          class="px-3.5 py-2 rounded-full bg-coffeeBean hover:bg-coffeeBean/80 text-offWhite text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all">
          <span>📅</span>
          <span>${durationHours}h • ${startTime}</span>
        </button>
      </div>

      <!-- Lista de Destinos Recentes/Favoritos -->
      <div class="bg-darkBrown/80 rounded-2xl border border-coffeeBean/60 divide-y divide-coffeeBean/50 overflow-hidden">
        ${[
          {
            icon: '★',
            title: 'Unimontes — CCET',
            sub: 'Av. Prof. Rui Braga, Vila Mauriceia, Montes Claros - MG',
            estId: 'est_04'
          },
          {
            icon: '★',
            title: 'Hospital Universitário Clemente de Faria (HU)',
            sub: 'Av. Cula Mangabeira, Montes Claros - MG',
            estId: 'est_02'
          },
          {
            icon: '🕒',
            title: 'Rua Doutor Santos, 245',
            sub: 'Centro, Montes Claros - MG — CapiPark Centro',
            estId: 'est_01'
          }
        ].map(dest => `
          <button onclick="openUberMapSheet('${dest.title}', '${dest.sub}', '${dest.estId}')"
            class="w-full p-3.5 hover:bg-coffeeBean/40 flex items-center justify-between gap-3 text-left transition-colors">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-coffeeBean flex items-center justify-center text-xs text-offWhite shrink-0">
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

      <!-- Seção "Para você >" -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-extrabold text-offWhite flex items-center gap-1.5">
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
              <div class="relative w-16 h-16 rounded-2xl bg-darkBrown group-hover:bg-coffeeBean border border-coffeeBean/80 flex items-center justify-center text-2xl transition-all shadow">
                <span>${item.icon}</span>
                ${item.tag ? `<span class="absolute -top-2 px-2 py-0.2 rounded-full bg-vibrantOrange text-white text-[9px] font-extrabold">${item.tag}</span>` : ''}
              </div>
              <span class="text-[11px] font-semibold text-offWhite/90">${item.label}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Seção "Mais formas de usar o CapiVaga" -->
      <div class="space-y-2.5">
        <h3 class="text-base font-extrabold text-offWhite">Mais formas de usar o CapiVaga</h3>
        <div class="grid grid-cols-2 gap-3">
          <div onclick="openUberMapSheet('Rua Doutor Santos, 245', 'Centro, Montes Claros - MG', 'est_01')"
            class="cursor-pointer rounded-2xl bg-darkBrown border border-coffeeBean/70 overflow-hidden hover:border-vibrantOrange transition-all">
            <div class="h-24 bg-gradient-to-br from-chocolate to-vibrantOrange p-3 flex items-end justify-between">
              ${getCapiVagaLogoSVG('w-10 h-12')}
              <span class="px-2 py-0.5 rounded-lg bg-midnightEspresso/70 text-vanillaCustard text-[9px] font-bold">Centro MOC</span>
            </div>
            <div class="p-3">
              <p class="text-xs font-extrabold text-offWhite">Garanta sua vaga</p>
              <p class="text-[10px] text-lightBrown mt-0.5">Reserve antes de sair e evite voltas</p>
            </div>
          </div>

          <div onclick="switchDriverBottomTab('ATIVIDADE')"
            class="cursor-pointer rounded-2xl bg-darkBrown border border-coffeeBean/70 overflow-hidden hover:border-vibrantOrange transition-all">
            <div class="h-24 bg-gradient-to-br from-coffeeBean to-caramel p-3 flex items-end justify-between">
              <span class="text-3xl">⏳</span>
              <span class="px-2 py-0.5 rounded-lg bg-midnightEspresso/70 text-vanillaCustard text-[9px] font-bold">RN-006</span>
            </div>
            <div class="p-3">
              <p class="text-xs font-extrabold text-offWhite">Tolerância de 5 min</p>
              <p class="text-[10px] text-lightBrown mt-0.5">Saída tranquila sem cobrança extra</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDriverMapBottomSheet() {
  const selectedEst = state.estacionamentos.find(e => e.id === selectedParkingId) || state.estacionamentos[0];
  const freeSpotsOfSelected = selectedEst.vagas.filter(v => v.status === 'LIVRE');
  const activeSpot = freeSpotsOfSelected.find(v => v.id === selectedSpotId) || freeSpotsOfSelected[0] || null;
  if (activeSpot && selectedSpotId !== activeSpot.id) selectedSpotId = activeSpot.id;
  const totalSelectedPrice = (selectedEst.tarifaHora * durationHours).toFixed(2).replace('.', ',');

  return `
    <div class="flex-1 flex flex-col animate-fade-up">
      <!-- Mapa Dark com Rota e Pins -->
      <div class="relative h-64 uber-dark-map border-b border-coffeeBean overflow-hidden shrink-0">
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
              <span class="truncate">Localização atual • ${durationHours}h (${startTime})</span>
            </div>
            <p class="text-xs font-extrabold text-offWhite truncate mt-0.5">${destinationName}</p>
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

      <!-- Bottom Sheet "Escolher uma vaga" -->
      <div class="flex-1 bg-midnightEspresso -mt-3 rounded-t-3xl border-t border-coffeeBean z-20 flex flex-col justify-between">
        <div class="p-4 space-y-3">
          <div class="w-10 h-1 rounded-full bg-coffeeBean mx-auto"></div>
          <h2 class="text-base font-extrabold text-offWhite text-center">Escolher uma vaga</h2>

          <div class="space-y-2 max-h-56 overflow-y-auto pr-1">
            ${state.estacionamentos.map(est => {
              const isSelected = est.id === selectedEst.id;
              const freeList = est.vagas.filter(v => v.status === 'LIVRE');
              const totalCost = (est.tarifaHora * durationHours).toFixed(2).replace('.', ',');

              return `
                <button type="button" onclick="selectUberParking('${est.id}')"
                  class="w-full p-3 rounded-2xl transition-all flex items-center justify-between gap-3 text-left ${
                    isSelected
                      ? 'bg-darkBrown border-2 border-offWhite shadow-md'
                      : 'bg-transparent hover:bg-darkBrown/60 border-2 border-transparent'
                  }">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-12 h-11 rounded-xl bg-coffeeBean/60 flex items-center justify-center text-2xl shrink-0">🚘</div>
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
                    <span class="block text-[10px] text-lightBrown">${durationHours}h total</span>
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
                ${paymentMethod === 'PIX' ? 'PIX' : 'VISA'}
              </span>
              <span class="font-bold text-offWhite">
                ${paymentMethod === 'PIX' ? 'Pix Instantâneo (Aprovação Imediata)' : 'Visa Crédito •••• 4158'}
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

function renderDriverActivity() {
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

function renderDriverAccount() {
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

function setDriverTopTab(tab) {
  driverTopTab = tab;
  renderMotoristaPage();
}

function switchDriverBottomTab(tab) {
  driverBottomTab = tab;
  if (tab === 'INICIO') driverScreen = 'HOME';
  else if (tab === 'VAGAS') driverScreen = 'MAP_SHEET';
  renderMotoristaPage();
}

function openUberMapSheet(destName, destSub, estId = 'est_01') {
  destinationName = destName;
  destinationSub = destSub;
  selectedParkingId = estId;
  driverScreen = 'MAP_SHEET';
  driverBottomTab = 'VAGAS';
  renderMotoristaPage();
}

function quickFilterAndMap(tipo) {
  const matchEst = state.estacionamentos.find(e => e.vagas.some(v => v.tipo === tipo && v.status === 'LIVRE'));
  if (matchEst) {
    selectedParkingId = matchEst.id;
    const spot = matchEst.vagas.find(v => v.tipo === tipo && v.status === 'LIVRE');
    if (spot) selectedSpotId = spot.id;
  }
  driverScreen = 'MAP_SHEET';
  driverBottomTab = 'VAGAS';
  renderMotoristaPage();
  showToast(`Filtrando vagas do tipo ${formatSpotType(tipo)}`, 'info');
}

function backToUberHome() {
  driverScreen = 'HOME';
  driverBottomTab = 'INICIO';
  renderMotoristaPage();
}

function selectUberParking(estId) {
  selectedParkingId = estId;
  const est = state.estacionamentos.find(e => e.id === estId);
  const firstFree = est?.vagas.find(v => v.status === 'LIVRE');
  selectedSpotId = firstFree ? firstFree.id : null;
  renderMotoristaPage();
}

function selectUberSpecificSpot(vagaId) {
  selectedSpotId = vagaId;
  renderMotoristaPage();
}

function toggleUberPaymentMethod() {
  paymentMethod = paymentMethod === 'PIX' ? 'CARTAO' : 'PIX';
  renderMotoristaPage();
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
          <input id="modalStartTime" type="time" value="${startTime}"
            class="w-full px-3.5 py-2.5 rounded-xl bg-midnightEspresso border border-coffeeBean text-offWhite font-bold" />
        </div>
        <div>
          <label class="block text-lightBrown font-bold mb-1">Tempo de Permanência (Horas)</label>
          <div class="grid grid-cols-4 gap-2">
            ${[1, 2, 3, 4].map(h => `
              <button type="button" onclick="applyDurationAndTime(${h})"
                class="py-2.5 rounded-xl font-extrabold border ${durationHours === h ? 'bg-vibrantOrange text-white border-vibrantOrange' : 'bg-midnightEspresso text-offWhite border-coffeeBean'}">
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
  const timeVal = document.getElementById('modalStartTime')?.value || startTime;
  durationHours = hours;
  startTime = timeVal;
  closeActionModal();
  renderMotoristaPage();
  showToast(`Duração atualizada para ${hours}h às ${timeVal}`, 'info');
}

function initiateUberReservationCheckout() {
  if (state.activeReservation) {
    showToast('Você já possui uma reserva ativa! Encerre-a em Atividade antes de fazer outra.', 'warning');
    return;
  }

  const est = state.estacionamentos.find(e => e.id === selectedParkingId);
  const vaga = est?.vagas.find(v => v.id === selectedSpotId);
  if (!est || !vaga || vaga.status !== 'LIVRE') return;

  const valorTotal = Number((est.tarifaHora * durationHours).toFixed(2));

  state.checkoutHold = {
    estId: est.id,
    estNome: est.nome,
    vagaId: vaga.id,
    vagaCodigo: vaga.codigo,
    placa: state.motoristaUser.placa,
    inicio: startTime,
    duracaoHoras: durationHours,
    valorTotal,
    secondsLeft: 300
  };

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
            <p class="text-[11px] text-lightBrown">Placa ${state.motoristaUser.placa} • ${durationHours}h (${startTime})</p>
          </div>
          <span class="text-lg font-black text-goldenOrange">R$ ${valorTotal.toFixed(2).replace('.', ',')}</span>
        </div>

        ${paymentMethod === 'PIX' ? `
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

  driverBottomTab = 'ATIVIDADE';
  renderMotoristaPage();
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
  closeActionModal();
  addPushNotification(
    '⏳ Bloqueio de 5 minutos expirado (EX03)',
    `O tempo para pagamento da vaga ${vCod} expirou e ela voltou a ficar livre.`
  );
  renderMotoristaPage();
  showToast(`Tempo expirado (EX03). Vaga ${vCod} liberada novamente.`, 'warning');
}

function simulate10MinPush() {
  if (!state.activeReservation) return;
  state.activeReservation.inTolerance = false;
  state.activeReservation.remainingSeconds = 601;
  showToast('Relógio avançado para 10 minutos restantes...', 'info');
}

function simulateTolerance5Min() {
  if (!state.activeReservation) return;
  state.activeReservation.inTolerance = false;
  state.activeReservation.remainingSeconds = 1;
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
  renderMotoristaPage();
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
  renderMotoristaPage();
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

function closeInboxModal() {
  document.getElementById('inboxModal').classList.add('hidden');
  renderMotoristaPage();
}

window.addEventListener('DOMContentLoaded', () => {
  renderMotoristaPage();
});