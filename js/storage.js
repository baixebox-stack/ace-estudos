/* Camada de persistência (localStorage) */
const Storage = (() => {
  const KEY = 'ace_pvh_progress_v1';
  const DEFAULTS = {
    qstats: {},       // { questaoId: {c: acertos, t: total} }
    fc: {},           // { flashcardId: {due: epochMs, interval: dias, ease: n} }
    fcReviewed: 0,    // total de flashcards revisados
    simulados: [],    // [{date, nota(0-100), acertos, total, porMateria:{m:{c,t}}}]
    streak: { lastDay: null, count: 0 },
    planoFeito: {}    // { 'YYYY-MM-DD': [indicesConcluidos] }
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(DEFAULTS);
      const data = JSON.parse(raw);
      return Object.assign(structuredClone(DEFAULTS), data);
    } catch (e) {
      console.warn('Storage corrompido, reiniciando.', e);
      return structuredClone(DEFAULTS);
    }
  }
  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

  function touchStreak() {
    const d = load();
    const today = new Date().toISOString().slice(0, 10);
    if (d.streak.lastDay === today) { save(d); return d.streak.count; }
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    d.streak.count = (d.streak.lastDay === yesterday) ? d.streak.count + 1 : 1;
    d.streak.lastDay = today;
    save(d);
    return d.streak.count;
  }

  function recordAnswer(questaoId, acertou) {
    const d = load();
    const s = d.qstats[questaoId] || { c: 0, t: 0 };
    s.t += 1; if (acertou) s.c += 1;
    d.qstats[questaoId] = s;
    save(d);
    touchStreak();
    return s;
  }

  function recordSimulado(entry) {
    const d = load();
    d.simulados.push(entry);
    save(d);
    touchStreak();
  }

  function recordFlashcard(id, resultado) { // 'errei' | 'dificil' | 'facil'
    const d = load();
    const hoje = Date.now();
    const f = d.fc[id] || { due: hoje, interval: 0, ease: 2.5 };
    if (resultado === 'errei') { f.interval = 0; f.ease = Math.max(1.3, f.ease - 0.2); f.due = hoje + 10 * 60 * 1000; }
    else if (resultado === 'dificil') { f.interval = Math.max(1, Math.round(f.interval * 1.2) || 1); f.ease = Math.max(1.3, f.ease - 0.15); f.due = hoje + f.interval * 86400000; }
    else { f.ease += 0.15; f.interval = f.interval === 0 ? 1 : (f.interval === 1 ? 3 : Math.round(f.interval * f.ease)); f.due = hoje + f.interval * 86400000; }
    d.fc[id] = f;
    d.fcReviewed = (d.fcReviewed || 0) + 1;
    save(d);
    touchStreak();
  }

  function planoToggle(diaISO, idx) {
    const d = load();
    const arr = d.planoFeito[diaISO] || [];
    const i = arr.indexOf(idx);
    if (i >= 0) arr.splice(i, 1); else arr.push(idx);
    d.planoFeito[diaISO] = arr;
    save(d);
    touchStreak();
    return arr;
  }

  function planoGet(diaISO) { return (load().planoFeito[diaISO]) || []; }

  function getQuestionStatus(id) {
    const s = load().qstats[id];
    if (!s || !s.t) return 'nao-respondida';
    return s.c < s.t ? 'errada' : 'acertada';
  }
  function isWrong(id) { return getQuestionStatus(id) === 'errada'; }
  function isUnanswered(id) { return getQuestionStatus(id) === 'nao-respondida'; }

  function resetAll() { localStorage.removeItem(KEY); }

  return { load, save, recordAnswer, recordSimulado, recordFlashcard, planoToggle, planoGet, resetAll, touchStreak, getQuestionStatus, isWrong, isUnanswered };
})();
