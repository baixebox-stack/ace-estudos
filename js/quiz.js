/* Questões comentadas: filtros, correção instantânea e estatísticas */
const Quiz = (() => {
  let todas = [];
  let filtradas = [];
  let atual = 0;
  let filtroMateria = 'todas';
  let filtroDificuldade = 'todas';
  let filtroDesempenho = 'todas';
  let somenteIds = null; // null | Set<string>
  let labelTreino = '';
  let respondidasSessao = 0, acertosSessao = 0;

  const DIFS = [{id:'todas',nome:'Todas'},{id:'facil',nome:'Fácil'},{id:'media',nome:'Média'},{id:'dificil',nome:'Difícil'}];
  const DESEMP = [{id:'todas',nome:'Todas'},{id:'erradas',nome:'Erradas'},{id:'nao-respondidas',nome:'Não respondidas'}];

  function embaralhar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function aplicarFiltros() {
    const qstats = Storage.load().qstats || {};
    const statusDe = (id) => {
      const s = qstats[id];
      if (!s || !s.t) return 'nao-respondida';
      return s.c < s.t ? 'errada' : 'acertada';
    };
    filtradas = todas.filter(q => {
      if (somenteIds && !somenteIds.has(q.id)) return false;
      if (filtroMateria !== 'todas' && q.materia !== filtroMateria) return false;
      if (filtroDificuldade !== 'todas' && q.dificuldade !== filtroDificuldade) return false;
      if (filtroDesempenho === 'erradas') return statusDe(q.id) === 'errada';
      if (filtroDesempenho === 'nao-respondidas') return statusDe(q.id) === 'nao-respondida';
      return true;
    });
    filtradas = embaralhar(filtradas);
    atual = 0;
    renderFiltros();
    mostrarQuestao();
  }

  function renderFiltros() {
    document.getElementById('questaoFiltrosMateria').innerHTML =
      `<button class="chip ${filtroMateria==='todas'?'active':''}" data-m="todas">Todas</button>` +
      MATERIAS.map(m => `<button class="chip ${filtroMateria===m.id?'active':''}" data-m="${m.id}">${m.ico} ${m.nome.split(' (')[0]}</button>`).join('');
    document.getElementById('questaoFiltrosDificuldade').innerHTML =
      DIFS.map(d => `<button class="chip ${filtroDificuldade===d.id?'active':''}" data-d="${d.id}">${d.nome}</button>`).join('');
    const elDes = document.getElementById('questaoFiltrosDesempenho');
    if (elDes) {
      elDes.innerHTML = DESEMP.map(d => `<button class="chip ${filtroDesempenho===d.id?'active':''}" data-p="${d.id}">${d.nome}</button>`).join('') +
        (somenteIds ? ` <button class="chip" id="btnLimparTreino">✖ Limpar treino</button>` : '');
    }
    document.getElementById('questaoFiltrosMateria').querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => { filtroMateria = b.dataset.m; somenteIds = null; labelTreino = ''; aplicarFiltros(); }));
    document.getElementById('questaoFiltrosDificuldade').querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => { filtroDificuldade = b.dataset.d; somenteIds = null; labelTreino = ''; aplicarFiltros(); }));
    if (elDes) {
      elDes.querySelectorAll('.chip[data-p]').forEach(b => b.addEventListener('click', () => { filtroDesempenho = b.dataset.p; somenteIds = null; labelTreino = ''; aplicarFiltros(); }));
      const limpar = document.getElementById('btnLimparTreino');
      if (limpar) limpar.addEventListener('click', () => { somenteIds = null; labelTreino = ''; aplicarFiltros(); });
    }
  }

  function mostrarQuestao() {
    const q = filtradas[atual];
    document.getElementById('qContador').textContent = filtradas.length ? `Questão ${atual + 1} de ${filtradas.length}` : '';
    const prefix = labelTreino ? `${labelTreino} · ` : '';
    document.getElementById('questaoInfo').textContent = `${prefix}${respondidasSessao} respondidas nesta sessão · ${acertosSessao} acerto(s)`;
    const fb = document.getElementById('qFeedback');
    fb.classList.add('hidden'); fb.classList.remove('errou');
    if (!q) {
      document.getElementById('qTopico').textContent = '';
      let msg = 'Nenhuma questão para este filtro. 🎉';
      if (somenteIds) msg = 'Nenhuma questão encontrada para este treino. Limpe o filtro para ver todas.';
      else if (filtroDesempenho === 'erradas') msg = 'Nenhuma questão errada neste filtro. Continue praticando!';
      else if (filtroDesempenho === 'nao-respondidas') msg = 'Nenhuma questão não respondida neste filtro. Você já respondeu todas!';
      document.getElementById('qEnunciado').textContent = msg;
      document.getElementById('qAlternativas').innerHTML = '';
      return;
    }
    document.getElementById('qTopico').textContent = `${materiaById(q.materia).nome} · ${q.topico}`;
    document.getElementById('qEnunciado').textContent = q.enunciado;
    document.getElementById('qAlternativas').innerHTML = ['A','B','C','D','E'].map(l =>
      `<button class="alt" data-l="${l}"><span class="alt-letter">${l}</span><span>${q.alternativas[l]}</span></button>`).join('');
    document.getElementById('qAlternativas').querySelectorAll('.alt').forEach(btn =>
      btn.addEventListener('click', () => responder(q, btn.dataset.l)));
  }

  function responder(q, escolha) {
    const acertou = escolha === q.correta;
    respondidasSessao++; if (acertou) acertosSessao++;
    Storage.recordAnswer(q.id, acertou);
    document.getElementById('qAlternativas').querySelectorAll('.alt').forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.l === q.correta) btn.classList.add('correta');
      else if (btn.dataset.l === escolha) btn.classList.add('errada');
    });
    const fb = document.getElementById('qFeedback');
    fb.classList.remove('hidden');
    fb.classList.toggle('errou', !acertou);
    document.getElementById('qFeedbackIcon').textContent = acertou ? '✅' : '❌';
    document.getElementById('qFeedbackTitulo').textContent = acertou ? 'Você acertou!' : `Você errou — gabarito: ${q.correta}`;
    document.getElementById('qComentario').textContent = q.comentario || '';
    document.getElementById('questaoInfo').textContent = `${respondidasSessao} respondidas nesta sessão · ${acertosSessao} acerto(s)`;
    if (window.App) window.App.refreshHome();
  }

  function treinarPorIds(ids, label) {
    somenteIds = new Set((ids || []).filter(Boolean));
    labelTreino = label || 'Treino focado';
    filtroMateria = 'todas';
    filtroDificuldade = 'todas';
    filtroDesempenho = 'todas';
    respondidasSessao = 0;
    acertosSessao = 0;
    aplicarFiltros();
  }

  async function init() {
    try { const data = await Data.questoes(); todas = data.questoes || []; }
    catch (e) { console.error(e); showToast('Não foi possível carregar as questões.'); todas = []; }
    document.getElementById('btnProximaQuestao').addEventListener('click', () => {
      if (!filtradas.length) return;
      atual = (atual + 1) % filtradas.length;
      mostrarQuestao();
    });
    aplicarFiltros();
  }

  return { init, treinarPorIds };
})();
