/* ==========================================================================
   CAPIVAGA — PÁGINA 3: DONO DO ESTACIONAMENTO (UC-06, UC-07, UC-08)
   Contempla RF-003, RF-004, RF-012, RN-003, RN-004 e Fluxo de Exceção EX01
   ========================================================================== */

function renderCurrentView() {
  const container = document.getElementById('donoContainer');
  if (!container) return;

  const est = state.estacionamentos.find(e => e.id === state.ownerParkingId) || state.estacionamentos[0];
  const livres = est.vagas.filter(v => v.status === 'LIVRE').length;
  const reservadas = est.vagas.filter(v => v.status === 'RESERVADA').length;
  const ocupadas = est.vagas.filter(v => v.status === 'OCUPADA').length;
  const indisponiveis = est.vagas.filter(v => v.status === 'INDISPONIVEL').length;

  const estReservas = [
    ...(state.activeReservation && state.activeReservation.estacionamentoId === est.id ? [{
      codigoComprovante: state.activeReservation.codigoComprovante,
      vagaCodigo: state.activeReservation.vagaCodigo,
      placa: state.activeReservation.placa,
      motoristaNome: state.motoristaUser.nome,
      horario: `${state.activeReservation.inicio} (${state.activeReservation.duracaoHoras}h)`,
      valorTotal: state.activeReservation.valorTotal,
      status: 'CONFIRMADA'
    }] : []),
    ...state.reservas.filter(r => r.estacionamentoId === est.id)
  ];

  const faturamentoDia = estReservas
    .filter(r => r.status !== 'CANCELADA')
    .reduce((sum, r) => sum + r.valorTotal, 0);

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5 animate-fade-up">

      <!-- Cabeçalho do Parceiro Autenticado -->
      <div class="bg-darkBrown text-offWhite rounded-3xl p-5 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3.5">
          <div class="p-2 rounded-2xl bg-vanillaCustard/10 border border-white/10">
            ${getCapiVagaLogoSVG('w-12 h-14')}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-lg sm:text-xl font-black text-vanillaCustard">Painel do Parceiro CapiVaga</h1>
              <span class="px-2.5 py-0.5 rounded-full bg-vibrantOrange text-white text-[10px] font-extrabold">Dono</span>
            </div>
            <p class="text-xs text-lightBrown mt-0.5">
              <strong>${state.donoUser.nome}</strong> • CNPJ: <span class="font-mono text-goldenOrange">${state.donoUser.cnpj}</span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <select onchange="changeOwnerParking(this.value)"
            class="px-3.5 py-2 rounded-xl bg-midnightEspresso text-offWhite border border-coffeeBean text-xs font-extrabold">
            ${state.estacionamentos.map(e => `<option value="${e.id}" ${e.id === est.id ? 'selected' : ''}>${e.nome}</option>`).join('')}
          </select>

          <a href="index.html"
            class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-vibrantOrange text-offWhite text-xs font-bold transition-all">
            🚪 Sair (Login)
          </a>
        </div>
      </div>

      <!-- Cards de KPIs em Tempo Real -->
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div class="bg-vanillaCustard border border-emerald-300 p-4 rounded-2xl shadow-2xs">
          <span class="text-[11px] font-bold text-emerald-800 block">Vagas Livres</span>
          <span class="text-2xl font-black text-emerald-700">${livres}</span>
        </div>
        <div class="bg-vanillaCustard border border-amber-300 p-4 rounded-2xl shadow-2xs">
          <span class="text-[11px] font-bold text-amber-800 block">Reservadas (App)</span>
          <span class="text-2xl font-black text-vibrantOrange">${reservadas}</span>
        </div>
        <div class="bg-vanillaCustard border border-stone-300 p-4 rounded-2xl shadow-2xs">
          <span class="text-[11px] font-bold text-stone-700 block">Ocupadas</span>
          <span class="text-2xl font-black text-stone-800">${ocupadas}</span>
        </div>
        <div class="bg-vanillaCustard border border-red-300 p-4 rounded-2xl shadow-2xs">
          <span class="text-[11px] font-bold text-red-800 block">Indisponíveis</span>
          <span class="text-2xl font-black text-terracotta">${indisponiveis}</span>
        </div>
        <div class="col-span-2 sm:col-span-1 bg-midnightEspresso text-vanillaCustard p-4 rounded-2xl shadow">
          <span class="text-[11px] font-bold text-lightBrown block">Faturamento Dia</span>
          <span class="text-xl font-black text-goldenOrange">R$ ${faturamentoDia.toFixed(2).replace('.', ',')}</span>
        </div>
      </div>

      <!-- Navegação Interna do Dono -->
      <div class="flex flex-wrap gap-2">
        ${[
          { id: 'PATIO', label: '🅿️ Grade Interativa de Vagas (UC-07)' },
          { id: 'RESERVAS', label: `📋 Reservas Recebidas (${estReservas.length}) • UC-08` },
          { id: 'NOVO_EST', label: '🏢 Cadastrar Pátio / Tarifa (UC-06)' }
        ].map(t => `
          <button onclick="setOwnerSubTab('${t.id}')"
            class="px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all ${
              state.ownerSubTab === t.id
                ? 'bg-vibrantOrange text-white shadow'
                : 'bg-vanillaCustard text-coffeeBean hover:text-midnightEspresso border border-lightBrown/40'
            }">
            ${t.label}
          </button>
        `).join('')}
      </div>

      ${state.ownerSubTab === 'PATIO' ? `
        <div class="bg-vanillaCustard rounded-3xl p-5 border border-lightBrown/40 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-offWhite pb-3">
            <div>
              <h2 class="text-base font-extrabold text-midnightEspresso">Grade do Pátio — ${est.nome}</h2>
              <p class="text-xs text-coffeeBean">Clique em qualquer vaga para alternar seu estado operacional em tempo real (sincronizado com motorista.html).</p>
            </div>
            <span class="text-xs font-extrabold text-chocolate bg-offWhite px-3 py-1 rounded-xl">
              Tarifa: R$ ${est.tarifaHora.toFixed(2).replace('.', ',')}/h
            </span>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            ${est.vagas.map(v => {
              let cardCls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
              let pillCls = 'bg-emerald-600 text-white';
              if (v.status === 'RESERVADA') {
                cardCls = 'bg-amber-50 border-vibrantOrange text-midnightEspresso';
                pillCls = 'bg-vibrantOrange text-white';
              } else if (v.status === 'OCUPADA') {
                cardCls = 'bg-stone-200 border-stone-500 text-stone-900';
                pillCls = 'bg-stone-700 text-white';
              } else if (v.status === 'INDISPONIVEL') {
                cardCls = 'bg-red-50 border-terracotta text-red-950';
                pillCls = 'bg-terracotta text-white';
              }

              return `
                <button onclick="ownerToggleSpotStatus('${est.id}', '${v.id}')"
                  class="p-3.5 rounded-2xl border-2 transition-all hover:scale-[1.03] flex flex-col items-center text-center shadow-2xs ${cardCls}">
                  <span class="text-lg">${getSpotIcon(v.tipo)}</span>
                  <span class="text-base font-black mt-0.5">${v.codigo}</span>
                  <span class="mt-1.5 px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${pillCls}">
                    ${v.status}
                  </span>
                  <span class="text-[10px] opacity-80 mt-1">${formatSpotType(v.tipo)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : state.ownerSubTab === 'RESERVAS' ? `
        <div class="bg-vanillaCustard rounded-3xl border border-lightBrown/40 overflow-hidden">
          <div class="p-4 border-b border-offWhite flex items-center justify-between">
            <h2 class="text-base font-extrabold text-midnightEspresso">Reservas Recebidas — ${est.nome} (UC-08)</h2>
            <span class="text-xs text-coffeeBean font-bold">Validação por Placa & Comprovante</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-darkBrown text-vanillaCustard uppercase text-[11px]">
                  <th class="py-3 px-4">Comprovante</th>
                  <th class="py-3 px-4">Placa / Motorista</th>
                  <th class="py-3 px-4">Vaga</th>
                  <th class="py-3 px-4">Horário</th>
                  <th class="py-3 px-4">Valor</th>
                  <th class="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-offWhite">
                ${estReservas.map(r => `
                  <tr class="hover:bg-offWhite/60">
                    <td class="py-3 px-4 font-mono font-extrabold text-vibrantOrange">${r.codigoComprovante}</td>
                    <td class="py-3 px-4">
                      <strong class="text-midnightEspresso block">${r.placa}</strong>
                      <span class="text-[11px] text-coffeeBean">${r.motoristaNome}</span>
                    </td>
                    <td class="py-3 px-4 font-extrabold">${r.vagaCodigo}</td>
                    <td class="py-3 px-4 text-coffeeBean">${r.horario}</td>
                    <td class="py-3 px-4 font-extrabold text-chocolate">R$ ${r.valorTotal.toFixed(2).replace('.', ',')}</td>
                    <td class="py-3 px-4">
                      <span class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                        r.status === 'CONFIRMADA' ? 'bg-vibrantOrange text-white' :
                        r.status === 'CANCELADA' ? 'bg-red-100 text-terracotta' : 'bg-emerald-100 text-emerald-800'
                      }">
                        ${r.status}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="bg-vanillaCustard p-5 rounded-3xl border border-lightBrown/40 space-y-3.5">
            <h3 class="text-base font-extrabold text-midnightEspresso">Reajustar Tarifa — ${est.nome} (RN-004)</h3>
            <form onsubmit="ownerUpdateTariff(event, '${est.id}')" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-coffeeBean mb-1">Valor da Hora (R$)</label>
                <input id="ownerTariffInput" type="number" step="0.50" min="1" value="${est.tarifaHora.toFixed(2)}" required
                  class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-sm font-extrabold text-midnightEspresso" />
              </div>
              <div>
                <label class="block text-xs font-bold text-coffeeBean mb-1">Horário de Funcionamento</label>
                <input id="ownerHoursInput" type="text" value="${est.horarioFuncionamento}" required
                  class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs font-bold text-midnightEspresso" />
              </div>
              <button type="submit" class="w-full py-3 rounded-2xl bg-darkBrown hover:bg-midnightEspresso text-vanillaCustard font-extrabold text-xs">
                💾 Atualizar Tarifa
              </button>
            </form>
          </div>

          <div class="bg-vanillaCustard p-5 rounded-3xl border border-lightBrown/40 space-y-3.5">
            <h3 class="text-base font-extrabold text-midnightEspresso">Cadastrar Novo Estacionamento (UC-06)</h3>
            <form onsubmit="ownerCreateNewParking(event)" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-coffeeBean mb-1">Nome Fantasia *</label>
                <input id="newParkingName" type="text" required placeholder="Ex.: CapiPark Ibituruna"
                  class="w-full px-3.5 py-2 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
              </div>
              <div>
                <label class="block text-xs font-bold text-coffeeBean mb-1">Endereço Completo *</label>
                <input id="newParkingAddress" type="text" required placeholder="Av. José Corrêa Machado, 500 - Montes Claros"
                  class="w-full px-3.5 py-2 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-bold text-coffeeBean mb-1">Capacidade de Vagas</label>
                  <input id="newParkingSpots" type="number" min="4" max="20" value="8" required
                    class="w-full px-3.5 py-2 rounded-xl bg-offWhite border border-lightBrown/50 text-xs font-bold text-midnightEspresso" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-coffeeBean mb-1">Tarifa / Hora (R$)</label>
                  <input id="newParkingTariff" type="number" step="0.50" min="2" value="8.50" required
                    class="w-full px-3.5 py-2 rounded-xl bg-offWhite border border-lightBrown/50 text-xs font-bold text-midnightEspresso" />
                </div>
              </div>
              <button type="submit" class="w-full py-3 rounded-2xl bg-vibrantOrange hover:bg-vividOrange text-white font-extrabold text-xs shadow">
                ➕ Publicar Estacionamento no App
              </button>
            </form>
          </div>
        </div>
      `}
    </div>
  `;
}

function changeOwnerParking(estId) {
  state.ownerParkingId = estId;
  saveState();
  renderCurrentView();
}

function setOwnerSubTab(tab) {
  state.ownerSubTab = tab;
  saveState();
  renderCurrentView();
}

function ownerToggleSpotStatus(estId, vagaId) {
  const est = state.estacionamentos.find(e => e.id === estId);
  const vaga = est?.vagas.find(v => v.id === vagaId);
  if (!vaga) return;

  if (vaga.status === 'RESERVADA') {
    const card = document.getElementById('actionModalCard');
    card.innerHTML = `
      <div class="bg-vanillaCustard text-midnightEspresso border border-terracotta overflow-hidden">
        <div class="bg-terracotta text-white px-5 py-4 flex items-center justify-between">
          <h3 class="text-sm font-extrabold">⚠️ Alerta de Reserva Ativa (Fluxo EX01)</h3>
          <button onclick="closeActionModal()" class="w-7 h-7 rounded-full bg-white/20 text-xs font-bold">✕</button>
        </div>
        <div class="p-5 space-y-4">
          <p class="text-xs text-coffeeBean leading-relaxed">
            A vaga <strong>${vaga.codigo}</strong> possui uma <strong>reserva paga ativa</strong>. Interditá-la manualmente disparará estorno integral ao motorista. Deseja prosseguir?
          </p>
          <div class="flex gap-2">
            <button onclick="closeActionModal()" class="flex-1 py-2.5 rounded-xl bg-offWhite text-xs font-bold">Manter Reserva</button>
            <button onclick="forceOwnerSpotOverride('${estId}', '${vagaId}')" class="flex-1 py-2.5 rounded-xl bg-terracotta text-white text-xs font-extrabold">Interditar (EX01)</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('actionModal').classList.remove('hidden');
    return;
  }

  const cycle = ['LIVRE', 'OCUPADA', 'INDISPONIVEL'];
  const next = cycle[(cycle.indexOf(vaga.status) + 1) % cycle.length];
  vaga.status = next;
  saveState();
  renderCurrentView();
  showToast(`Vaga ${vaga.codigo} alterada para ${next} (sincronizado com Motorista)`, 'info');
}

function forceOwnerSpotOverride(estId, vagaId) {
  const est = state.estacionamentos.find(e => e.id === estId);
  const vaga = est?.vagas.find(v => v.id === vagaId);
  if (vaga) {
    vaga.status = 'INDISPONIVEL';
    if (state.activeReservation && state.activeReservation.vagaId === vagaId) {
      state.activeReservation = null;
      addPushNotification(
        '🚨 Interdição Operacional (EX01)',
        `O estabelecimento interditou emergencialmente a vaga ${vaga.codigo}. Seu reembolso integral (100%) foi emitido.`
      );
    }
  }
  saveState();
  closeActionModal();
  renderCurrentView();
  showToast(`Vaga ${vaga.codigo} marcada como INDISPONÍVEL (EX01).`, 'warning');
}

function ownerUpdateTariff(event, estId) {
  event.preventDefault();
  const est = state.estacionamentos.find(e => e.id === estId);
  if (!est) return;
  est.tarifaHora = Number(document.getElementById('ownerTariffInput').value);
  est.horarioFuncionamento = document.getElementById('ownerHoursInput').value;
  saveState();
  renderCurrentView();
  showToast(`Tarifa de ${est.nome} atualizada para R$ ${est.tarifaHora.toFixed(2).replace('.', ',')}/h!`, 'success');
}

function ownerCreateNewParking(event) {
  event.preventDefault();
  const nome = document.getElementById('newParkingName').value.trim();
  const endereco = document.getElementById('newParkingAddress').value.trim();
  const cap = Number(document.getElementById('newParkingSpots').value);
  const tarifaHora = Number(document.getElementById('newParkingTariff').value);

  const tipos = ['PADRAO', 'PADRAO', 'IDOSO', 'PCD', 'ELETRICO'];
  const vagas = Array.from({ length: cap }, (_, i) => ({
    id: `v_new_${Date.now()}_${i}`,
    codigo: `N-${String(i + 1).padStart(2, '0')}`,
    tipo: tipos[i % tipos.length],
    status: 'LIVRE'
  }));

  const novo = {
    id: `est_${Date.now()}`,
    nome,
    endereco,
    tarifaHora,
    etaChegada: '14:09',
    walkMin: 2,
    tag: 'Novo pátio',
    horarioFuncionamento: '07:00 às 22:00',
    cnpj: state.donoUser.cnpj,
    pinPos: { top: '38%', left: '28%' },
    vagas
  };

  state.estacionamentos.push(novo);
  state.ownerParkingId = novo.id;
  state.ownerSubTab = 'PATIO';
  saveState();
  renderCurrentView();
  showToast(`Estacionamento "${nome}" publicado no mapa!`, 'success');
}

window.addEventListener('DOMContentLoaded', () => {
  renderCurrentView();
});