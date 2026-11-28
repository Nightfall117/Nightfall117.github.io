/* ==========================================================================
   CAPIVAGA — PÁGINA 1: LOGIN E CADASTRO (UC-01, RF-001, RF-002, RI-004, RQ-004)
   ========================================================================== */

function renderCurrentView() {
  const container = document.getElementById('loginContainer');
  if (!container) return;

  const isLogin = state.authTab === 'LOGIN';
  const isDriver = state.authRole === 'MOTORISTA';

  container.innerHTML = `
    <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-vanillaCustard rounded-3xl shadow-2xl border border-lightBrown/40 overflow-hidden animate-fade-up">

      <!-- Lado Esquerdo: Branding CapiVaga + Acesso Rápido 1 Clique -->
      <div class="lg:col-span-5 bg-gradient-to-br from-midnightEspresso via-darkBrown to-coffeeBean text-offWhite p-6 sm:p-8 flex flex-col justify-between space-y-6">
        <div class="space-y-4">
          <div class="flex items-center gap-3.5">
            <div class="p-2.5 rounded-2xl bg-vanillaCustard/10 border border-white/15 flex items-center justify-center">
              ${getCapiVagaLogoSVG('w-14 h-16')}
            </div>
            <div>
              <h1 class="text-2xl font-black tracking-tight text-vanillaCustard">CapiVaga</h1>
              <span class="text-xs font-semibold text-goldenOrange">by CapiDevs</span>
            </div>
          </div>

          <p class="text-sm text-offWhite/90 leading-relaxed font-medium">
            Estacionamento inteligente em <strong>Montes Claros - MG</strong>. Encontre, reserve e pague sua vaga antes mesmo de sair de casa.
          </p>

          <!-- Acesso Rápido de Demonstração (1 Clique) -->
          <div class="pt-3 space-y-2.5">
            <p class="text-[11px] font-extrabold uppercase tracking-wider text-goldenOrange">
              ⚡ Acesso Rápido de Demonstração (1 Clique)
            </p>

            <a href="motorista.html"
              class="block w-full p-3.5 rounded-2xl bg-white/10 hover:bg-vibrantOrange text-left border border-white/15 transition-all group">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold text-vanillaCustard">🚗 Entrar como Motorista</span>
                <span class="text-xs text-goldenOrange group-hover:text-white font-bold">→</span>
              </div>
              <p class="text-[11px] text-lightBrown group-hover:text-white/90 mt-0.5">
                ${state.motoristaUser.nome} • Placa ${state.motoristaUser.placa} (App estilo Uber)
              </p>
            </a>

            <a href="dono.html"
              class="block w-full p-3.5 rounded-2xl bg-white/10 hover:bg-vibrantOrange text-left border border-white/15 transition-all group">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold text-vanillaCustard">🏢 Entrar como Dono</span>
                <span class="text-xs text-goldenOrange group-hover:text-white font-bold">→</span>
              </div>
              <p class="text-[11px] text-lightBrown group-hover:text-white/90 mt-0.5">
                ${state.donoUser.nome} • CNPJ ${state.donoUser.cnpj}
              </p>
            </a>
          </div>
        </div>

        <div class="pt-4 border-t border-white/10 text-[11px] text-lightBrown space-y-1">
          <p>🔒 Conformidade total com <strong>LGPD (RQ-004)</strong></p>
          <p>🤝 CapiDevs — <em>"A parceria mais natural para a sua tecnologia"</em></p>
        </div>
      </div>

      <!-- Lado Direito: Formulário Completo de Login e Cadastro (UC-01) -->
      <div class="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
        <div class="flex items-center justify-between border-b border-lightBrown/30 pb-3">
          <div class="flex gap-4">
            <button onclick="setAuthTab('LOGIN')"
              class="text-sm font-extrabold pb-1 border-b-2 transition-all ${isLogin ? 'border-vibrantOrange text-midnightEspresso' : 'border-transparent text-coffeeBean/60 hover:text-midnightEspresso'}">
              Entrar na Conta
            </button>
            <button onclick="setAuthTab('REGISTER')"
              class="text-sm font-extrabold pb-1 border-b-2 transition-all ${!isLogin ? 'border-vibrantOrange text-midnightEspresso' : 'border-transparent text-coffeeBean/60 hover:text-midnightEspresso'}">
              Criar Nova Conta
            </button>
          </div>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-offWhite text-coffeeBean">UC-01</span>
        </div>

        <!-- Seletor de Perfil -->
        <div>
          <label class="block text-xs font-bold text-coffeeBean mb-1.5">Selecione o seu perfil de acesso:</label>
          <div class="grid grid-cols-2 gap-2.5">
            <button type="button" onclick="setAuthRole('MOTORISTA')"
              class="p-3 rounded-2xl border-2 text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
                isDriver
                  ? 'border-vibrantOrange bg-vibrantOrange/10 text-midnightEspresso'
                  : 'border-lightBrown/40 bg-offWhite text-coffeeBean hover:border-lightBrown'
              }">
              <span>🚗</span>
              <span>Sou Motorista</span>
            </button>
            <button type="button" onclick="setAuthRole('DONO')"
              class="p-3 rounded-2xl border-2 text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
                !isDriver
                  ? 'border-vibrantOrange bg-vibrantOrange/10 text-midnightEspresso'
                  : 'border-lightBrown/40 bg-offWhite text-coffeeBean hover:border-lightBrown'
              }">
              <span>🏢</span>
              <span>Sou Dono de Estacionamento</span>
            </button>
          </div>
        </div>

        ${isLogin ? `
          <form onsubmit="submitLoginForm(event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-bold text-midnightEspresso mb-1">E-mail</label>
              <input id="loginEmailInput" type="email" required
                value="${isDriver ? state.motoristaUser.email : state.donoUser.email}"
                class="w-full px-4 py-3 rounded-2xl bg-offWhite border border-lightBrown/50 text-xs font-medium text-midnightEspresso focus:outline-hidden focus:border-vibrantOrange" />
            </div>
            <div>
              <label class="block text-xs font-bold text-midnightEspresso mb-1">Senha</label>
              <input id="loginPassInput" type="password" required value="CapiDevs@2026"
                class="w-full px-4 py-3 rounded-2xl bg-offWhite border border-lightBrown/50 text-xs font-medium text-midnightEspresso focus:outline-hidden focus:border-vibrantOrange" />
            </div>

            <button type="submit"
              class="w-full py-3.5 rounded-2xl bg-vibrantOrange hover:bg-vividOrange text-white font-extrabold text-xs shadow-lg transition-all">
              Entrar como ${isDriver ? 'Motorista' : 'Dono de Estacionamento'}
            </button>

            <div class="relative flex items-center justify-center py-1">
              <div class="border-t border-lightBrown/40 w-full"></div>
              <span class="bg-vanillaCustard px-3 text-[11px] text-coffeeBean">ou</span>
              <div class="border-t border-lightBrown/40 w-full"></div>
            </div>

            <button type="button" onclick="loginWithGoogleOAuth()"
              class="w-full py-3 rounded-2xl bg-white hover:bg-offWhite border border-lightBrown/60 text-midnightEspresso font-bold text-xs flex items-center justify-center gap-2.5 shadow-2xs transition-all">
              <svg class="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"/>
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"/>
              </svg>
              <span>Continuar com Google (OAuth 2.0 • RI-004)</span>
            </button>
          </form>
        ` : `
          <form onsubmit="submitRegisterForm(event)" class="space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-midnightEspresso mb-1">Nome Completo *</label>
                <input id="regNome" type="text" required placeholder="Ex.: Mariana Alves"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
              </div>
              <div>
                <label class="block text-xs font-bold text-midnightEspresso mb-1">E-mail *</label>
                <input id="regEmail" type="email" required placeholder="mariana@email.com"
                  class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
              </div>
            </div>

            ${isDriver ? `
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">CPF *</label>
                  <input id="regCpf" type="text" required placeholder="000.000.000-00" maxlength="14"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">Telefone *</label>
                  <input id="regTelMot" type="text" required placeholder="(38) 99999-0000"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">Placa Padrão *</label>
                  <input id="regPlaca" type="text" required placeholder="RTA-4E21" maxlength="8"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs font-extrabold uppercase text-midnightEspresso" />
                </div>
              </div>
            ` : `
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">CNPJ (RN-003) *</label>
                  <input id="regCnpj" type="text" required placeholder="00.000.000/0001-00" maxlength="18" oninput="applyCnpjMask(this)"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs font-mono text-midnightEspresso" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">Razão Social *</label>
                  <input id="regRazao" type="text" required placeholder="CapiPark Ltda"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
                </div>
                <div>
                  <label class="block text-xs font-bold text-midnightEspresso mb-1">Telefone Comercial *</label>
                  <input id="regTelDono" type="text" required placeholder="(38) 3221-0000"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
                </div>
              </div>
            `}

            <div>
              <label class="block text-xs font-bold text-midnightEspresso mb-1">Criar Senha *</label>
              <input id="regSenha" type="password" required placeholder="Mínimo 8 caracteres"
                class="w-full px-3.5 py-2.5 rounded-xl bg-offWhite border border-lightBrown/50 text-xs text-midnightEspresso" />
            </div>

            <label class="flex items-start gap-2.5 p-3 rounded-2xl bg-offWhite border border-lightBrown/50 cursor-pointer">
              <input id="regLgpdCheck" type="checkbox" required class="mt-0.5 accent-vibrantOrange w-4 h-4 rounded" />
              <span class="text-[11px] text-coffeeBean leading-snug">
                Concordo com os Termos de Uso e autorizo o tratamento dos meus dados pessoais e veiculares conforme a <strong>LGPD (Lei 13.709/2018 — RQ-004)</strong>.
              </span>
            </label>

            <button type="submit"
              class="w-full py-3.5 rounded-2xl bg-vibrantOrange hover:bg-vividOrange text-white font-extrabold text-xs shadow-lg transition-all">
              Concluir Cadastro e Acessar
            </button>
          </form>
        `}
      </div>
    </div>
  `;
}

function setAuthTab(tab) {
  state.authTab = tab;
  saveState();
  renderCurrentView();
}

function setAuthRole(role) {
  state.authRole = role;
  saveState();
  renderCurrentView();
}

function loginWithGoogleOAuth() {
  window.location.href = state.authRole === 'MOTORISTA' ? 'motorista.html' : 'dono.html';
}

function submitLoginForm(event) {
  event.preventDefault();
  window.location.href = state.authRole === 'MOTORISTA' ? 'motorista.html' : 'dono.html';
}

function submitRegisterForm(event) {
  event.preventDefault();
  const nome = document.getElementById('regNome').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const lgpd = document.getElementById('regLgpdCheck').checked;

  if (!lgpd) {
    showToast('É obrigatório aceitar o termo LGPD (RQ-004).', 'error');
    return;
  }

  if (state.authRole === 'MOTORISTA') {
    const cpf = document.getElementById('regCpf').value.trim();
    const telefone = document.getElementById('regTelMot').value.trim();
    const placa = document.getElementById('regPlaca').value.trim().toUpperCase();
    state.motoristaUser = { id: `usr_${Date.now()}`, nome, email, cpf, telefone, placa, lgpd: true };
    saveState();
    window.location.href = 'motorista.html';
  } else {
    const cnpj = document.getElementById('regCnpj').value.trim();
    if (cnpj.replace(/\D/g, '').length !== 14) {
      showToast('CNPJ inválido! Informe 14 dígitos (RN-003).', 'error');
      return;
    }
    const razaoSocial = document.getElementById('regRazao').value.trim();
    const telefone = document.getElementById('regTelDono').value.trim();
    state.donoUser = { id: `usr_${Date.now()}`, nome, email, cnpj, razaoSocial, telefone, lgpd: true };
    saveState();
    window.location.href = 'dono.html';
  }
}

function applyCnpjMask(input) {
  let v = input.value.replace(/\D/g, '');
  v = v.replace(/^(\d{2})(\d)/, '$1.$2');
  v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
  v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
  v = v.replace(/(\d{4})(\d)/, '$1-$2');
  input.value = v;
}

window.addEventListener('DOMContentLoaded', () => {
  renderCurrentView();
});