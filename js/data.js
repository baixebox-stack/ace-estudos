/* Carregamento e cache dos dados do edital */
const Data = (() => {
  const cache = {};
  async function fetchJSON(path) {
    if (cache[path]) return cache[path];
    const res = await fetch(path);
    if (!res.ok) throw new Error('Falha ao carregar ' + path);
    cache[path] = await res.json();
    return cache[path];
  }
  return {
    conteudo: () => fetchJSON('data/conteudo.json'),
    questoes: () => fetchJSON('data/questoes.json'),
    flashcards: () => fetchJSON('data/flashcards.json'),
    macetes: () => fetchJSON('data/macetes.json'),
    plano: () => fetchJSON('data/plano.json')
  };
})();

const MATERIAS = [
  { id: 'portugues', nome: 'Língua Portuguesa', ico: '✍️', questoesProva: 10, cor: '#0e7490' },
  { id: 'raciocinio-logico', nome: 'Raciocínio Lógico', ico: '🧮', questoesProva: 10, cor: '#7c3aed' },
  { id: 'conhecimentos-gerais', nome: 'Conhecimentos Gerais', ico: '🌎', questoesProva: 5, cor: '#b45309' },
  { id: 'legislacao', nome: 'Legislação', ico: '⚖️', questoesProva: 10, cor: '#334155' },
  { id: 'especificos', nome: 'Conhecimentos Específicos (ACE)', ico: '🩺', questoesProva: 15, cor: '#15803d' }
];
const materiaById = id => MATERIAS.find(m => m.id === id) || { id, nome: id, ico: '📄', questoesProva: 0, cor: '#15803d' };
