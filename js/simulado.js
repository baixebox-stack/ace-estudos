/* Simulado: 50 questões na exata estrutura da prova, 3h de cronômetro */
const Simulado = (() => {
  const PESO_PROVA = { 'portugues': 10, 'raciocinio-logico': 10, 'conhecimentos-gerais': 5, 'legislacao': 10, 'especificos': 15 };
  const DURACAO_SEG = 3 * 60 * 60;

  let todas = [];
  let questoes = [];     // sorteadas para este simulado
  let respostas = {};    // idx -> letra
  let marcados = new Set();
  let idx = 0;
  let timerId = null;
  let restante = DURACAO_SEG;
  let finalizado = false;

  function sortear() {
    const porMateria = {};
    for (const m of todas) (porMateria[m.materia] = porMateria[m.materia] || []).push(m);
    const sorteadas = [];
    for (const [materia, qtd] of Object.entries(PESO_PROVA)) {
      const pool = (porMateria[materia] || []).slice();
      if (!pool.length) { console.warn('Matéria sem questões no banco:', materia); continue; }
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const unicos = [];
      const vistos = new Set();
      for (const q of pool) {
        if (vistos.has(q.id)) continue;
        vistos.add(q.id);
        unicos.push(q);
        if (unicos.length === qtd) break;
      }
      if (unicos.length < qtd) console.warn('Matéria com questões insuficientes para simulado:', materia, unicos.length, '/', qtd);
      sorteadas.push(...unicos);
    }
    // intercala as matérias para a prova ficar variada
    for (let i = sorteadas.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sorteadas[i], sorteadas[j]] = [sorteadas[j], sorteadas[i]]; }
    return sorteadas;
  }

  function iniciar() {
    questoes = sortear();
    respostas = {}; marcados = new Set(); idx = 0; restante = DURACAO_SEG; finalizado = false;
    document.getElementById('simuladoIntro').classList.add('hidden');
    document.getElementById('simuladoResultado').classList.add('hidden');
    document.getElementById('simuladoEmAndamento').classList.remove('hidden');
    renderNav();
    mostrarQuestao();
    atualizarTimer();
    clearInterval(timerId);
    timerId = setInterval(tick, 1000);
    window.scrollTo(0, 0);
  }

  function tick() {
    restante--;
    if (restante <= 0) { clearInterval(timerId); finalizar(true); return; }
    atualizarTimer();
  }

  function atualizarTimer() {
    const h = Math.floor(restante / 3600), m = Math.floor((restante % 3600) / 60), s = restante % 60;
    const el = document.getElementById('hudTimer');
    el.textContent = `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    el.classList.toggle('critico', restante <= 600);
    document.getElementById('hudRespondidas').textContent = Object.keys(respostas).length;
  }

  function renderNav() {
    document.getElementById('questaoNav').innerHTML = questoes.map((_, i) => {
      const cls = ['qnav-btn'];
      if (i === idx) cls.push('atual');
      if (respostas[i]) cls.push('respondida');
      if (marcados.has(i)) cls.push('revisar');
      return `<button class="${cls.join(' ')}" data-i="${i}" aria-label="Questão ${i+1}">${i+1}</button>`;
    }).join('');
    document.getElementById('questaoNav').querySelectorAll('.qnav-btn').forEach(b =>
      b.addEventListener('click', () => { idx = +b.dataset.i; mostrarQuestao(); }));
  }

  function mostrarQuestao() {
    const q = questoes[idx];
    document.getElementById('smTopico').textContent = `${materiaById(q.materia).nome} · ${q.topico}`;
    document.getElementById('smEnunciado').textContent = `${idx + 1}. ${q.enunciado}`;
    document.getElementById('smAlternativas').innerHTML = ['A','B','C','D','E'].map(l =>
      `<button class="alt ${respostas[idx] === l ? 'correta' : ''}" data-l="${l}"><span class="alt-letter">${l}</span><span>${q.alternativas[l]}</span></button>`).join('');
    document.getElementById('smAlternativas').querySelectorAll('.alt').forEach(btn =>
      btn.addEventListener('click', () => { respostas[idx] = btn.dataset.l; mostrarQuestao(); renderNav(); atualizarTimer(); }));
    document.getElementById('btnMarcarRevisao').textContent = marcados.has(idx) ? '🚩 marcada para revisar' : '🚩 marcar p/ revisar';
    renderNav();
  }

  function finalizar(automatico) {
    if (finalizado) return;
    finalizado = true;
    clearInterval(timerId);
    const porMateria = {};
    let acertos = 0;
    questoes.forEach((q, i) => {
      const pm = porMateria[q.materia] = porMateria[q.materia] || { c: 0, t: 0 };
      pm.t++;
      if (respostas[i] === q.correta) { acertos++; pm.c++; }
    });
    // Histórico unificado (opção 1): respostas do simulado contam no qstats geral.
    // Registra apenas questões respondidas; evita duplicar o mesmo id na mesma tentativa.
    const registrados = new Set();
    questoes.forEach((q, i) => {
      const resp = respostas[i];
      if (!resp || registrados.has(q.id)) return;
      registrados.add(q.id);
      Storage.recordAnswer(q.id, resp === q.correta);
    });
    const nota = Math.round((acertos / questoes.length) * 100);
    Storage.recordSimulado({ date: new Date().toISOString(), nota, acertos, total: questoes.length, porMateria });
    if (window.App) window.App.refreshHome();
    renderResultado(nota, acertos, porMateria, automatico);
  }

  function renderResultado(nota, acertos, porMateria, automatico) {
    document.getElementById('simuladoEmAndamento').classList.add('hidden');
    const el = document.getElementById('simuladoResultado');
    el.classList.remove('hidden');
    const aprovado = nota >= 50;
    const linhas = MATERIAS.map(m => {
      const pm = porMateria[m.id] || { c: 0, t: 0 };
      const pct = pm.t ? Math.round((pm.c / pm.t) * 100) : 0;
      return `<tr><td>${m.nome}</td><td>${pm.c}/${pm.t}</td><td class="barra-cel"><div class="barra"><div style="width:${pct}%"></div></div><small>${pct}%</small></td></tr>`;
    }).join('');
    const erradasIds = [...new Set(questoes.filter((q, i) => respostas[i] && respostas[i] !== q.correta).map(q => q.id))];
    const btnErradas = erradasIds.length
      ? `<button class="btn btn-warn" id="btnTreinarErradasSim">Treinar erradas deste simulado (${erradasIds.length})</button>`
      : `<button class="btn btn-ghost" disabled>Nenhuma errada para treinar 🎉</button>`;
    el.innerHTML = `
      <div class="resultado-hero">
        ${automatico ? '<p>⏰ Tempo esgotado!</p>' : ''}
        <div class="nota">${nota}</div>
        <small>de 100 pontos · ${acertos} de ${questoes.length} corretas</small>
        <p class="${aprovado ? 'resultado-aprovado' : 'resultado-reprovado'}" style="font-weight:800;margin-top:.4rem">${aprovado ? '✅ Acima da nota de corte (50%)!' : '❌ Abaixo de 50% — hora de revisar os pontos fracos.'}</p>
      </div>
      <table class="resultado-table"><thead><tr><th>Matéria</th><th>Acertos</th><th>Precisão</th></tr></thead><tbody>${linhas}</tbody></table>
      <div style="display:flex;gap:.5rem;margin-top:.8rem;flex-wrap:wrap">
        ${btnErradas}
        <button class="btn btn-ghost" id="btnRevisarGabarito">Ver gabarito comentado</button>
        <button class="btn btn-primary" id="btnNovoSimulado">Novo simulado ▶</button>
      </div>
      <div id="gabaritoComentado" class="hidden" style="margin-top:.8rem"></div>`;
    document.getElementById('btnNovoSimulado').addEventListener('click', iniciar);
    const btnTreinar = document.getElementById('btnTreinarErradasSim');
    if (btnTreinar) btnTreinar.addEventListener('click', () => {
      if (window.App && window.Quiz) {
        window.App.goTo('screen-questoes');
        window.Quiz.treinarPorIds(erradasIds, `Erradas do simulado (${erradasIds.length})`);
      }
    });
    document.getElementById('btnRevisarGabarito').addEventListener('click', () => {
      const gab = document.getElementById('gabaritoComentado');
      gab.innerHTML = questoes.map((q, i) => {
        const ok = respostas[i] === q.correta;
        return `<div class="card" style="margin:.5rem 0;padding:.6rem .8rem"><p style="font-size:.85rem"><strong>${i+1}. ${ok ? '✅' : '❌'} (sua: ${respostas[i] || '—'} · gabarito: ${q.correta})</strong> ${q.enunciado}</p><p class="muted" style="font-size:.8rem">${q.comentario || ''}</p></div>`;
      }).join('');
      gab.classList.toggle('hidden');
    });
    window.scrollTo(0, 0);
  }

  function renderHistorico() {
    const h = Storage.load().simulados;
    const el = document.getElementById('simuladoHistorico');
    if (!h.length) { el.innerHTML = '<p class="muted" style="margin-top:.6rem">Nenhum simulado realizado ainda.</p>'; return; }
    el.innerHTML = '<h2 class="section-title">Histórico</h2>' + h.slice(-5).reverse().map(s =>
      `<div class="sh-item"><span>${new Date(s.date).toLocaleDateString('pt-BR')} às ${new Date(s.date).toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}</span><span><strong>${s.nota}</strong> pontos · ${s.acertos}/${s.total}</span></div>`).join('');
  }

  async function init() {
    try { todas = (await Data.questoes()).questoes || []; } catch (e) { console.error(e); todas = []; }
    document.getElementById('btnComecarSimulado').addEventListener('click', iniciar);
    document.getElementById('btnFinalizarSimulado').addEventListener('click', () => {
      const faltam = questoes.length - Object.keys(respostas).length;
      if (faltam > 0 && !confirm(`Você ainda tem ${faltam} questão(ões) sem resposta. Finalizar mesmo assim?`)) return;
      finalizar(false);
    });
    document.getElementById('btnSmAnterior').addEventListener('click', () => { idx = Math.max(0, idx - 1); mostrarQuestao(); });
    document.getElementById('btnSmProxima').addEventListener('click', () => { idx = Math.min(questoes.length - 1, idx + 1); mostrarQuestao(); });
    document.getElementById('btnMarcarRevisao').addEventListener('click', () => { marcados.has(idx) ? marcados.delete(idx) : marcados.add(idx); mostrarQuestao(); });
    renderHistorico();
  }

  return { init, renderHistorico };
})();
