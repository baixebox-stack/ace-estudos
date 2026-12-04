/* App: roteamento, home, countdown, progresso e plano de estudos */
window.App = (() => {
  const PROVA = new Date(2026, 11, 13, 9, 0, 0); // 13/12/2026 às 9h
  const INICIO_PLANO = new Date(2026, 10, 17);   // 17/11/2026
  const AUTH_KEY = 'ace_auth_v1';
  const AUTH_USER = 'admin123';
  const AUTH_PASS = 'admin123';
  let plano = null;
  let booted = false;

  const isAuthed = () => { try { return localStorage.getItem(AUTH_KEY) === '1'; } catch { return false; } };
  const setAuthed = (v) => { try { v ? localStorage.setItem(AUTH_KEY, '1') : localStorage.removeItem(AUTH_KEY); } catch {} };

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3200);
  }
  window.showToast = showToast;

  function goTo(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screenId));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.screen === screenId));
    window.scrollTo(0, 0);
    if (screenId === 'screen-simulado' && window.Simulado) Simulado.renderHistorico();
    if (screenId === 'screen-progresso') renderProgresso();
    if (screenId === 'screen-home') refreshHome();
  }

  /* ---------- countdown ---------- */
  function tickCountdown() {
    let diff = Math.max(0, PROVA - new Date());
    const d = Math.floor(diff / 86400000); diff %= 86400000;
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000); diff %= 60000;
    const s = Math.floor(diff / 1000);
    setText('cd-dias', d); setText('cd-horas', h); setText('cd-min', m); setText('cd-seg', String(s).padStart(2,'0'));
  }
  function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

  /* ---------- estatísticas ---------- */
  function calcStats() {
    const d = Storage.load();
    const perMateria = {};
    MATERIAS.forEach(m => perMateria[m.id] = { c: 0, t: 0 });
    for (const [id, s] of Object.entries(d.qstats)) {
      // id pode ter sufixo de simulado antigo — ignora itens não reconhecidos
      const q = window.__ALL_QUESTOES && window.__ALL_QUESTOES[id];
      if (!q) continue;
      perMateria[q.materia].c += s.c; perMateria[q.materia].t += s.t;
    }
    let totalC = 0, totalT = 0;
    for (const v of Object.values(perMateria)) { totalC += v.c; totalT += v.t; }
    return { perMateria, totalC, totalT, pct: totalT ? Math.round(totalC / totalT * 100) : 0, simulados: d.simulados, fcReviewed: d.fcReviewed || 0, streak: d.streak.count };
  }

  function renderMateriaBars(containerId, perMateria, opts) {
    const el = document.getElementById(containerId);
    el.innerHTML = MATERIAS.map(m => {
      const s = perMateria[m.id];
      const pct = s.t ? Math.round(s.c / s.t * 100) : 0;
      const cls = !s.t ? '' : pct < 50 ? 'low' : pct < 70 ? 'mid' : '';
      return `<div class="mbar">
        <div class="mbar-head"><span>${m.ico} ${m.nome}</span><small>${s.t ? `${pct}% · ${s.c}/${s.t}` : 'sem respostas'}</small></div>
        <div class="mbar-track"><div class="mbar-fill ${cls}" style="width:${s.t ? pct : 0}%"></div></div>
      </div>`;
    }).join('');
  }

  function refreshHome() {
    const stats = calcStats();
    // donut
    const CIRC = 2 * Math.PI * 48;
    const donut = document.getElementById('donutVal');
    if (donut) {
      donut.style.strokeDashoffset = String(CIRC * (1 - stats.pct / 100));
      document.getElementById('donutPct').textContent = stats.pct + '%';
    }
    document.getElementById('homeStatsLine').textContent = stats.totalT
      ? `${stats.totalT} questão(ões) respondida(s) · ${stats.totalC} acerto(s)`
      : 'Nenhuma questão respondida ainda. Bora começar!';
    document.getElementById('streakCount').textContent = stats.streak;
    renderMateriaBars('homeMaterias', stats.perMateria);
    renderPlanoHoje();
  }

  function renderProgresso() {
    const stats = calcStats();
    document.getElementById('statRespondidas').textContent = stats.totalT;
    document.getElementById('statAcertos').textContent = stats.totalC;
    document.getElementById('statSimulados').textContent = stats.simulados.length;
    document.getElementById('statFlashcards').textContent = stats.fcReviewed;
    renderMateriaBars('progressoMaterias', stats.perMateria);
    const el = document.getElementById('progressoSimulados');
    el.innerHTML = stats.simulados.length
      ? stats.simulados.slice(-10).reverse().map(s =>
          `<div class="sh-item"><span>${new Date(s.date).toLocaleDateString('pt-BR')}</span><span><strong>${s.nota}</strong> pts · ${s.acertos}/${s.total} acertos</span></div>`).join('')
      : '<p class="muted">Nenhum simulado feito ainda. Faça o primeiro!</p>';
  }

  /* ---------- plano de estudos ---------- */
  function diaDoPlano() {
    const dias = Math.floor((new Date() - INICIO_PLANO) / 86400000) + 1;
    return Math.max(1, Math.min(dias, plano ? plano.dias.length : 26));
  }
  function isoHoje() { return new Date().toISOString().slice(0, 10); }

  function renderPlanoHoje() {
    if (!plano) return;
    const dia = diaDoPlano();
    const d = plano.dias[dia - 1];
    document.getElementById('planoDiaLabel').textContent = `Dia ${dia} de ${plano.dias.length}`;
    const feitos = Storage.planoGet(isoHoje());
    document.getElementById('planoHojeLista').innerHTML = d.tarefas.map((t, i) => `
      <li class="${feitos.includes(i) ? 'done' : ''}" data-i="${i}">
        <input type="checkbox" ${feitos.includes(i) ? 'checked' : ''} aria-label="Concluir tarefa">
        <span>${t}</span>
      </li>`).join('');
    document.getElementById('planoHojeLista').querySelectorAll('li').forEach(li => {
      li.addEventListener('click', () => {
        Storage.planoToggle(isoHoje(), +li.dataset.i);
        renderPlanoHoje();
      });
    });
  }

  function togglePlanoCompleto() {
    const el = document.getElementById('planoCompleto');
    const btn = document.getElementById('btnTogglePlano');
    const abrindo = el.classList.contains('hidden');
    el.classList.toggle('hidden');
    btn.textContent = abrindo ? 'Ocultar plano completo ▴' : 'Ver plano completo (26 dias) ▾';
    if (abrindo && plano) {
      const hoje = diaDoPlano();
      el.innerHTML = plano.dias.map(d => `
        <div class="plano-dia ${d.dia === hoje ? 'hoje' : ''}">
          <strong>Dia ${d.dia} — ${d.titulo}</strong>
          <div>${d.tarefas.join(' · ')}</div>
        </div>`).join('');
    }
  }

  function showLogin() {
    document.body.classList.add('auth-pending');
    document.querySelectorAll('.screen').forEach(sc => sc.classList.remove('active'));
    const login = document.getElementById('screen-login');
    if (login) login.classList.add('active');
    document.querySelector('.bottom-nav')?.classList.add('hidden');
    document.getElementById('btnLogout')?.classList.add('hidden');
    const err = document.getElementById('loginError');
    if (err) err.textContent = '';
    setTimeout(() => document.getElementById('loginUser')?.focus(), 50);
  }

  function showApp() {
    document.body.classList.remove('auth-pending');
    document.getElementById('screen-login')?.classList.remove('active');
    document.querySelector('.bottom-nav')?.classList.remove('hidden');
    document.getElementById('btnLogout')?.classList.remove('hidden');
  }

  async function bootApp() {
    if (booted) { refreshHome(); goTo('screen-home'); return; }
    booted = true;
    try {
      const qs = (await Data.questoes()).questoes || [];
      window.__ALL_QUESTOES = {};
      qs.forEach(q => window.__ALL_QUESTOES[q.id] = q);
    } catch (e) { window.__ALL_QUESTOES = {}; }

    try { plano = await Data.plano(); } catch (e) { plano = null; }

    tickCountdown();
    setInterval(tickCountdown, 1000);

    await Promise.allSettled([Apostila.init(), Quiz.init(), Revisao.init(), Simulado.init()]);
    refreshHome();
  }

  /* ---------- init ---------- */
  async function init() {
    // alternância claro/escuro
    const btnTema = document.getElementById('btnToggleTema');
    const setIconeTema = () => { btnTema.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙'; };
    setIconeTema();
    btnTema.addEventListener('click', () => {
      const novo = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', novo);
      try { localStorage.setItem('ace-theme', novo); } catch (e) {}
      setIconeTema();
      showToast(novo === 'dark' ? 'Modo escuro ativado 🌙' : 'Modo claro ativado ☀️');
    });

    // navegação
    document.querySelectorAll('.nav-btn').forEach(btn =>
      btn.addEventListener('click', () => goTo(btn.dataset.screen)));
    document.getElementById('btnVerProgresso').addEventListener('click', () => goTo('screen-progresso'));
    document.getElementById('homeProgressCard').addEventListener('click', e => { if (e.target.closest('#btnVerProgresso')) return; goTo('screen-progresso'); });
    document.getElementById('btnTogglePlano').addEventListener('click', togglePlanoCompleto);
    document.getElementById('btnResetProgresso').addEventListener('click', () => {
      if (confirm('Apagar TODO o seu progresso (questões, flashcards, simulados, plano)?')) {
        Storage.resetAll(); refreshHome(); renderProgresso(); showToast('Progresso apagado.');
      }
    });

    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = (document.getElementById('loginUser')?.value || '').trim();
      const pass = document.getElementById('loginPass')?.value || '';
      const err = document.getElementById('loginError');
      if (user === AUTH_USER && pass === AUTH_PASS) {
        if (err) err.textContent = '';
        setAuthed(true);
        showApp();
        await bootApp();
        goTo('screen-home');
      } else {
        if (err) err.textContent = 'Usuário ou senha incorretos.';
      }
    });

    document.getElementById('btnLogout')?.addEventListener('click', () => {
      setAuthed(false);
      showLogin();
      showToast('Você saiu do app.');
    });

    // service worker (offline / instalação no celular)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('service-worker.js').catch(err => console.warn('SW falhou:', err));
    }

    if (isAuthed()) {
      showApp();
      await bootApp();
    } else {
      showLogin();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  return { refreshHome, goTo };
})();
