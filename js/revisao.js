/* Revisão: flashcards com repetição espaçada + busca de macetes */
const Revisao = (() => {
  let flashcards = [];
  let macetes = [];
  let deck = [];
  let pos = 0;
  let filtroMateria = 'todas';

  function montarDeck() {
    const hoje = Date.now();
    const state = Storage.load().fc;
    deck = flashcards.filter(f => filtroMateria === 'todas' || f.materia === filtroMateria);
    // prioriza os vencidos; se nenhum vencido, mostra todos
    const vencidos = deck.filter(f => !state[f.id] || state[f.id].due <= hoje);
    if (vencidos.length) deck = vencidos;
    pos = 0;
    renderInfo();
    mostrarCard();
  }

  function renderFiltros() {
    document.getElementById('flashFiltrosMateria').innerHTML =
      `<button class="chip ${filtroMateria==='todas'?'active':''}" data-m="todas">Todos</button>` +
      MATERIAS.map(m => `<button class="chip ${filtroMateria===m.id?'active':''}" data-m="${m.id}">${m.ico} ${m.nome.split(' (')[0]}</button>`).join('');
    document.getElementById('flashFiltrosMateria').querySelectorAll('.chip').forEach(b =>
      b.addEventListener('click', () => { filtroMateria = b.dataset.m; montarDeck(); }));
  }

  function renderInfo() {
    const state = Storage.load().fc;
    const pendentes = deck.filter(f => !state[f.id] || state[f.id].due <= Date.now()).length;
    document.getElementById('flashInfo').textContent = `${pendentes} card(s) para revisar agora · ${deck.length} no baralho`;
  }

  function mostrarCard() {
    const card = document.getElementById('flashcard');
    card.classList.remove('flipped');
    const f = deck[pos];
    document.getElementById('flashTagFrente').textContent = f ? materiaById(f.materia).nome.toUpperCase() : '';
    document.getElementById('flashFrente').textContent = f ? f.frente : 'Baralho vazio!';
    document.getElementById('flashVerso').textContent = f ? f.verso : 'Nenhum flashcard nesta matéria.';
  }

  function virar() { document.getElementById('flashcard').classList.toggle('flipped'); }

  function avaliar(resultado) {
    const f = deck[pos];
    if (!f) return;
    Storage.recordFlashcard(f.id, resultado);
    if (window.App) window.App.refreshHome();
    deck.splice(pos, 1);
    if (pos >= deck.length) pos = 0;
    renderInfo();
    mostrarCard();
  }

  function renderMacetes(filtro) {
    const termo = (filtro || '').trim().toLowerCase();
    const lista = macetes.filter(m => !termo ||
      (m.macete + ' ' + (m.topico || '') + ' ' + materiaById(m.materia).nome).toLowerCase().includes(termo));
    document.getElementById('macetesLista').innerHTML = lista.length
      ? lista.map(m => `<div class="macete-item"><strong>${materiaById(m.materia).ico} ${m.topico || materiaById(m.materia).nome}</strong>${m.macete}</div>`).join('')
      : '<p class="muted">Nenhum macete encontrado para essa busca.</p>';
  }

  async function init() {
    try { flashcards = (await Data.flashcards()).flashcards || []; } catch (e) { console.error(e); flashcards = []; }
    try { macetes = (await Data.macetes()).macetes || []; } catch (e) { console.error(e); macetes = []; }

    renderFiltros();
    montarDeck();

    document.getElementById('flashcard').addEventListener('click', virar);
    document.getElementById('flashcard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virar(); } });
    document.getElementById('btnFlashErrei').addEventListener('click', () => avaliar('errei'));
    document.getElementById('btnFlashDificil').addEventListener('click', () => avaliar('dificil'));
    document.getElementById('btnFlashFacil').addEventListener('click', () => avaliar('facil'));

    document.getElementById('tabFlashcards').addEventListener('click', () => alternarPainel(true));
    document.getElementById('tabMacetes').addEventListener('click', () => alternarPainel(false));
    document.getElementById('maceteBusca').addEventListener('input', e => renderMacetes(e.target.value));
    renderMacetes('');
  }

  function alternarPainel(flash) {
    document.getElementById('painelFlashcards').classList.toggle('hidden', !flash);
    document.getElementById('painelMacetes').classList.toggle('hidden', flash);
    document.getElementById('tabFlashcards').classList.toggle('active', flash);
    document.getElementById('tabMacetes').classList.toggle('active', !flash);
  }

  return { init };
})();
