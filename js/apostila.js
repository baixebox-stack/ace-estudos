/* Apostila: lista de matérias, leitura de capítulos, voz (TTS) e figuras educativas */
const Apostila = (() => {
  let conteudo = {};            // { materiaId: [ {titulo, html} ] }
  let materiaAberta = null;     // { id, nome }
  let capIndex = 0;

  /* ---------- Figuras SVG educativas ---------- */
  const FIG_MOSQUITO = `
  <figure class="figure-block">
    <svg viewBox="0 0 340 200" role="img" aria-label="Esquema do mosquito Aedes aegypti">
      <ellipse cx="170" cy="175" rx="120" ry="10" fill="#e7e5d8"/>
      <!-- asas -->
      <ellipse cx="185" cy="78" rx="66" ry="17" fill="#dbeafe" stroke="#93c5fd" transform="rotate(-18 185 78)"/>
      <ellipse cx="160" cy="70" rx="58" ry="14" fill="#eff6ff" stroke="#93c5fd" transform="rotate(-28 160 70)"/>
      <!-- pernas -->
      <g stroke="#1f2937" stroke-width="4" stroke-linecap="round">
        <line x1="150" y1="118" x2="120" y2="165"/><line x1="170" y1="120" x2="165" y2="170"/><line x1="190" y1="118" x2="225" y2="165"/>
        <line x1="150" y1="112" x2="105" y2="140"/><line x1="190" y1="112" x2="238" y2="140"/>
      </g>
      <g stroke="#f6f4ec" stroke-width="1.6"><line x1="132" y1="146" x2="125" y2="152"/><line x1="166" y1="148" x2="162" y2="158"/><line x1="209" y1="146" x2="218" y2="152"/></g>
      <!-- abdômen listrado -->
      <path d="M205 108 L288 118 L205 132 Z" fill="#111827"/>
      <g stroke="#f8fafc" stroke-width="3"><line x1="225" y1="110" x2="225" y2="130"/><line x1="243" y1="113" x2="243" y2="128"/><line x1="261" y1="115" x2="261" y2="126"/></g>
      <!-- tórax e cabeça -->
      <ellipse cx="168" cy="114" rx="26" ry="17" fill="#111827"/>
      <path d="M158 106 q10 8 22 0 M156 114 q12 9 26 0" stroke="#f8fafc" stroke-width="2.4" fill="none"/>
      <circle cx="134" cy="112" r="13" fill="#111827"/>
      <line x1="126" y1="104" x2="112" y2="86" stroke="#111827" stroke-width="2.4"/><circle cx="111" cy="84" r="2.6" fill="#111827"/>
      <line x1="130" y1="102" x2="124" y2="80" stroke="#111827" stroke-width="2.4"/><circle cx="123" cy="78" r="2.6" fill="#111827"/>
      <line x1="124" y1="113" x2="92" y2="118" stroke="#111827" stroke-width="3"/>
    </svg>
    <figcaption>Aedes aegypti — corpo escuro com listras brancas e desenho em forma de lira no tórax. Vetor da dengue, Zika, chikungunya e febre amarela urbana.</figcaption>
  </figure>`;

  const FIG_SUS = `
  <figure class="figure-block">
    <svg viewBox="0 0 340 230" role="img" aria-label="Organização do SUS">
      <rect x="70" y="8" width="200" height="34" rx="10" fill="#14532d"/><text x="170" y="29" fill="#fff" font-size="13" font-weight="800" text-anchor="middle">CF/88 + Lei 8.080/90</text>
      <line x1="170" y1="42" x2="170" y2="58" stroke="#14532d" stroke-width="3"/>
      <rect x="95" y="58" width="150" height="30" rx="9" fill="#15803d"/><text x="170" y="78" fill="#fff" font-size="12" font-weight="700" text-anchor="middle">SUS</text>
      <line x1="170" y1="88" x2="170" y2="104" stroke="#14532d" stroke-width="3"/>
      <line x1="55" y1="104" x2="285" y2="104" stroke="#14532d" stroke-width="3"/>
      <line x1="55" y1="104" x2="55" y2="120" stroke="#14532d" stroke-width="3"/>
      <line x1="170" y1="104" x2="170" y2="120" stroke="#14532d" stroke-width="3"/>
      <line x1="285" y1="104" x2="285" y2="120" stroke="#14532d" stroke-width="3"/>
      <rect x="8" y="120" width="94" height="40" rx="9" fill="#166534"/><text x="55" y="137" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">UNIÃO</text><text x="55" y="152" fill="#bbf7d0" font-size="8.5" text-anchor="middle">coordena · financia</text>
      <rect x="123" y="120" width="94" height="40" rx="9" fill="#166534"/><text x="170" y="137" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">ESTADO</text><text x="170" y="152" fill="#bbf7d0" font-size="8.5" text-anchor="middle">coordena · apoia</text>
      <rect x="238" y="120" width="94" height="40" rx="9" fill="#166534"/><text x="285" y="137" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">MUNICÍPIO</text><text x="285" y="152" fill="#bbf7d0" font-size="8.5" text-anchor="middle">executa (é aqui que o ACE atua)</text>
      <line x1="170" y1="160" x2="170" y2="176" stroke="#14532d" stroke-width="3"/>
      <rect x="55" y="176" width="230" height="44" rx="10" fill="#f59e0b"/><text x="170" y="194" fill="#422006" font-size="11" font-weight="800" text-anchor="middle">ATENÇÃO BÁSICA / ESF</text><text x="170" y="209" fill="#422006" font-size="8.5" text-anchor="middle">porta de entrada + território adscrito — campo de trabalho do ACE</text>
    </svg>
    <figcaption>O ACE é um trabalhador do SUS, vinculado à Atenção Básica — vigilância em saúde no território (quarteirões, imóveis, criadouros).</figcaption>
  </figure>`;

  const FIG_NOTIFICACAO = `
  <figure class="figure-block">
    <svg viewBox="0 0 340 150" role="img" aria-label="Fluxo de notificação compulsória">
      <rect x="4" y="52" width="76" height="46" rx="9" fill="#334155"/><text x="42" y="71" fill="#fff" font-size="9.5" font-weight="700" text-anchor="middle">SUSPEITA</text><text x="42" y="86" fill="#cbd5e1" font-size="8" text-anchor="middle">no território</text>
      <path d="M84 75 h22" stroke="#14532d" stroke-width="3" marker-end="url(#seta)"/>
      <rect x="108" y="52" width="76" height="46" rx="9" fill="#334155"/><text x="146" y="71" fill="#fff" font-size="9.5" font-weight="700" text-anchor="middle">UNIDADE</text><text x="146" y="86" fill="#cbd5e1" font-size="8" text-anchor="middle">de saúde / ACE</text>
      <path d="M188 75 h22" stroke="#14532d" stroke-width="3" marker-end="url(#seta)"/>
      <rect x="212" y="52" width="52" height="46" rx="9" fill="#334155"/><text x="238" y="71" fill="#fff" font-size="9.5" font-weight="700" text-anchor="middle">SINAN</text><text x="238" y="86" fill="#cbd5e1" font-size="8" text-anchor="middle">sistema</text>
      <path d="M268 75 h16" stroke="#14532d" stroke-width="3" marker-end="url(#seta)"/>
      <rect x="286" y="52" width="50" height="46" rx="9" fill="#f59e0b"/><text x="311" y="71" fill="#422006" font-size="9.5" font-weight="800" text-anchor="middle">VIGIL.</text><text x="311" y="86" fill="#422006" font-size="8" text-anchor="middle">epidem.</text>
      <defs><marker id="seta" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 z" fill="#14532d"/></marker></defs>
      <text x="170" y="140" fill="#6b7280" font-size="8.5" text-anchor="middle">Notificação compulsória = obrigatória (Lei 6.259/75 e Portaria de Consolidação nº 4/2017).</text>
    </svg>
    <figcaption>Toda doença de notificação compulsória SUSPEITA deve ser notificada — mesmo antes da confirmação laboratorial.</figcaption>
  </figure>`;

  const FIG_TIMELINE = `
  <figure class="figure-block">
    <svg viewBox="0 0 340 130" role="img" aria-label="Linha do tempo da profissão ACE">
      <line x1="15" y1="60" x2="325" y2="60" stroke="#14532d" stroke-width="3"/>
      <g font-size="8" text-anchor="middle">
        <circle cx="45" cy="60" r="6" fill="#15803d"/><text x="45" y="38" fill="#14532d" font-weight="800">SÉC. XX</text><text x="45" y="82" fill="#6b7280">campanhas de</text><text x="45" y="93" fill="#6b7280">combate a endemias</text>
        <circle cx="130" cy="60" r="6" fill="#15803d"/><text x="130" y="38" fill="#14532d" font-weight="800">1988</text><text x="130" y="82" fill="#6b7280">CF/88 —</text><text x="130" y="93" fill="#6b7280">saúde: direito de todos</text>
        <circle cx="215" cy="60" r="6" fill="#15803d"/><text x="215" y="38" fill="#14532d" font-weight="800">1990</text><text x="215" y="82" fill="#6b7280">Leis 8.080 e</text><text x="215" y="93" fill="#6b7280">8.142 — criação do SUS</text>
        <circle cx="300" cy="60" r="6" fill="#f59e0b"/><text x="300" y="38" fill="#14532d" font-weight="800">2006/2018</text><text x="300" y="82" fill="#6b7280">Leis 11.350 e</text><text x="300" y="93" fill="#6b7280">13.595 — regulamentação do ACE</text>
      </g>
    </svg>
    <figcaption>Da era das grandes campanhas sanitárias à profissionalização no SUS.</figcaption>
  </figure>`;

  const FIGURAS = [
    { re: /aedes|dengue|zika|chikungunya|febre amarela|mosquito/i, svg: FIG_MOSQUITO },
    { re: /organização do sus|princípios do sus|\bsus\b.*diretriz|legislação federal|atenção básica|PNAB/i, svg: FIG_SUS },
    { re: /notificação/i, svg: FIG_NOTIFICACAO },
    { re: /história|evolução da profissão/i, svg: FIG_TIMELINE }
  ];

  function figurasPara(titulo, html) {
    const hay = titulo + ' ' + html.slice(0, 400);
    const usadas = FIGURAS.filter(f => f.re.test(hay)).map(f => f.svg);
    // evita repetir figura de SUS em capítulos de doenças
    return usadas.slice(0, 2).join('\n');
  }

  /* ---------- Karaokê: divide o texto em frases destacáveis ---------- */
  let segmentosKaraoke = [];       // spans na ordem de leitura
  function dividirEmFrases(texto) {
    // cobre o texto inteiro: frases com pontuação final + o restante sem pontuação
    const m = texto.match(/[^.!?…\n]*[.!?…\n]+["')\]]*\s*|[^.!?…\n]+$/g);
    return m && m.length ? m : [texto];
  }
  function prepararKaraoke(root) {
    const spans = [];
    root.querySelectorAll('h1,h3,h4,p,li,td').forEach(el => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const texto = node.textContent;
        if (!texto.trim()) return;
        const partes = dividirEmFrases(texto);
        const frag = document.createDocumentFragment();
        partes.forEach(p => {
          if (!p) return;
          const s = document.createElement('span');
          s.className = 'tts-seg';
          s.textContent = p;
          frag.appendChild(s);
          spans.push(s);
        });
        node.replaceWith(frag);
      });
    });
    return spans;
  }
  function limparDestaque() {
    document.querySelectorAll('.tts-seg.tts-active').forEach(s => s.classList.remove('tts-active'));
  }
  const TTS_KEY = 'ace-tts';
  function textoLimpo(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent.replace(/\s+/g, ' ').trim();
  }
  function salvarTts() { try { localStorage.setItem(TTS_KEY, JSON.stringify(ttsSettings)); } catch (e) {} }
  function carregarTts() {
    try { return Object.assign({ voiceURI: null, rate: 1.05, pitch: 1.0 }, JSON.parse(localStorage.getItem(TTS_KEY) || '{}')); }
    catch (e) { return { voiceURI: null, rate: 1.05, pitch: 1.0 }; }
  }
  let ttsSettings = carregarTts();

  function pontuarVoz(v) {
    let score = 0;
    if (/pt[-_]BR/i.test(v.lang)) score += 100; else if (/^pt/i.test(v.lang)) score += 60; else return -1;
    if (/google|natural|neural|online|enhanced|premium/i.test(v.name)) score += 50;
    if (/microsoft (maria|daniel|ricardo)|luciana|fernanda/i.test(v.name)) score += 20;
    if (/compact|espeak|pico|novelty/i.test(v.name)) score -= 30;
    if (v.localService === false) score += 15; // vozes de rede tendem a ser neurais
    return score;
  }
  function vozesOrdenadas() {
    if (!('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices()
      .map(v => ({ v, score: pontuarVoz(v) }))
      .filter(x => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map(x => x.v);
  }
  function vozEscolhida() {
    const vozes = vozesOrdenadas();
    if (!vozes.length) return null;
    return vozes.find(v => v.voiceURI === ttsSettings.voiceURI) || vozes[0];
  }
  function preencherSeletorVoz() {
    const sel = document.getElementById('ttsVoz');
    if (!sel) return;
    const vozes = vozesOrdenadas();
    if (!vozes.length) { sel.innerHTML = '<option>Nenhuma voz em português encontrada — instale uma voz pt-BR nas configurações do aparelho</option>'; return; }
    const atual = vozEscolhida();
    sel.innerHTML = vozes.map(v =>
      `<option value="${v.voiceURI}" ${atual && v.voiceURI === atual.voiceURI ? 'selected' : ''}>${v.name} (${v.lang})${v.localService === false ? ' · online' : ''}</option>`).join('');
  }
  /* Vigia silencioso: se o motor de voz morrer parado no meio do capítulo,
     segue para a próxima frase. Não pausa nem retoma — nunca repete frase. */
  let vigilancia = null;
  let ultimaAtividade = 0;
  function iniciarVigilancia() {
    pararVigilancia();
    ultimaAtividade = Date.now();
    vigilancia = setInterval(() => {
      const synth = window.speechSynthesis;
      if (!falando) { pararVigilancia(); return; }
      if (!synth.speaking && !synth.pending && !synth.paused && Date.now() - ultimaAtividade > 2500) {
        ultimaAtividade = Date.now();
        if (watchdogAvancar) watchdogAvancar();
      }
    }, 1500);
  }
  function pararVigilancia() { if (vigilancia) { clearInterval(vigilancia); vigilancia = null; } }
  let watchdogAvancar = null;

  function pararVoz() {
    pararVigilancia();
    watchdogAvancar = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    falando = false;
    limparDestaque();
    const b = document.getElementById('btnOuvir'); if (b) b.textContent = '🔊';
  }
  /* leitura frase a frase, destacando a frase atual e rolando a tela */
  function falarSegmentos(segmentos) {
    const synth = window.speechSynthesis;
    synth.cancel();
    limparDestaque();
    let i = 0;
    const proxima = () => {
      if (i >= segmentos.length) { falando = false; pararVigilancia(); watchdogAvancar = null; limparDestaque(); document.getElementById('btnOuvir').textContent = '🔊'; return; }
      const seg = segmentos[i++];
      const texto = seg.textContent.trim();
      if (texto.length < 2) { proxima(); return; }
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR';
      u.rate = ttsSettings.rate; u.pitch = ttsSettings.pitch; u.volume = 1;
      const voz = vozEscolhida(); if (voz) u.voice = voz;
      u.onstart = () => { ultimaAtividade = Date.now(); limparDestaque(); seg.classList.add('tts-active'); seg.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      u.onend = u.onerror = () => { ultimaAtividade = Date.now(); seg.classList.remove('tts-active'); proxima(); };
      synth.speak(u);
    };
    watchdogAvancar = () => { limparDestaque(); proxima(); };
    iniciarVigilancia();
    falando = true;
    document.getElementById('btnOuvir').textContent = '⏸';
    proxima();
  }
  function falarTexto(texto, aoTerminar) {
    const synth = window.speechSynthesis;
    synth.cancel();
    // blocos curtos para não travar no meio de capítulos longos e manter prosódia
    const blocos = (texto.match(/[^.!?…;:\n]+[.!?…;:\n]+["')\]]*/g) || [texto]).map(s => s.trim()).filter(s => s.length > 1);
    let i = 0;
    const proxima = () => {
      if (i >= blocos.length) { falando = false; pararVigilancia(); watchdogAvancar = null; document.getElementById('btnOuvir').textContent = '🔊'; if (aoTerminar) aoTerminar(); return; }
      const u = new SpeechSynthesisUtterance(blocos[i++]);
      u.lang = 'pt-BR';
      u.rate = ttsSettings.rate; u.pitch = ttsSettings.pitch; u.volume = 1;
      const voz = vozEscolhida(); if (voz) u.voice = voz;
      u.onend = u.onerror = () => { ultimaAtividade = Date.now(); proxima(); };
      synth.speak(u);
    };
    watchdogAvancar = proxima;
    iniciarVigilancia();
    falando = true;
    document.getElementById('btnOuvir').textContent = '⏸';
    proxima();
  }
  function alternarVoz() {
    if (!('speechSynthesis' in window)) { showToast('Este navegador não suporta leitura em voz.'); return; }
    const synth = window.speechSynthesis;
    if (falando) { synth.pause(); falando = false; document.getElementById('btnOuvir').textContent = '🔊'; return; }
    if (synth.paused) { synth.resume(); falando = true; document.getElementById('btnOuvir').textContent = '⏸'; return; }
    const art = document.getElementById('capituloConteudo');
    // prepara o karaokê uma única vez por capítulo aberto
    if (!segmentosKaraoke.length) segmentosKaraoke = prepararKaraoke(art);
    if (segmentosKaraoke.length) { falarSegmentos(segmentosKaraoke); return; }
    // fallback: sem frases detectáveis, lê o texto corrido
    const texto = textoLimpo(art.innerText || art.textContent);
    if (!texto.trim()) return;
    falarTexto(texto);
  }
  function testarVoz() {
    if (!('speechSynthesis' in window)) { showToast('Este navegador não suporta leitura em voz.'); return; }
    falarTexto('Olá! Esta é a voz que você escolheu para estudar. Um agente de combate às endemias bem preparado protege a saúde da cidade inteira.');
  }
  function alternarPainelVoz() { document.getElementById('ttsPanel').classList.toggle('hidden'); preencherSeletorVoz(); }

  /* ---------- Render ---------- */
  function renderMaterias() {
    const wrap = document.getElementById('apostilaMaterias');
    wrap.innerHTML = MATERIAS.map(m => {
      const caps = conteudo[m.id] || [];
      return `<button class="apostila-materia" data-materia="${m.id}">
        <span class="am-ico">${m.ico}</span>
        <span class="am-body"><h3>${m.nome}</h3><small>${caps.length} capítulo(s) do edital</small></span>
        <span class="am-count">${m.questoesProva} questões na prova →</span>
      </button>`;
    }).join('');
    wrap.querySelectorAll('.apostila-materia').forEach(btn => {
      btn.addEventListener('click', () => abrirMateria(btn.dataset.materia));
    });
  }

  function abrirMateria(id) {
    const m = materiaById(id);
    const caps = conteudo[id] || [];
    if (!caps.length) { showToast('Conteúdo desta matéria ainda não foi carregado.'); return; }
    materiaAberta = m;
    // transforma o card em lista de capítulos dentro do próprio card
    const wrap = document.getElementById('apostilaMaterias');
    wrap.innerHTML = `
      <button class="btn btn-ghost btn-small" id="btnVoltarMaterias">← Todas as matérias</button>
      <div class="card"><h2 style="color:var(--green-900);font-size:1.1rem">${m.ico} ${m.nome}</h2>
      <ul class="capitulo-lista">${caps.map((c, i) => `
        <li class="capitulo-item" data-idx="${i}"><span class="num">${String(i+1).padStart(2,'0')}</span><span>${c.titulo}</span></li>`).join('')}
      </ul></div>`;
    document.getElementById('btnVoltarMaterias').addEventListener('click', renderMaterias);
    wrap.querySelectorAll('.capitulo-item').forEach(li => li.addEventListener('click', () => abrirCapitulo(+li.dataset.idx)));
    window.scrollTo(0, 0);
  }

  function abrirCapitulo(idx) {
    const caps = conteudo[materiaAberta.id];
    capIndex = Math.max(0, Math.min(idx, caps.length - 1));
    const cap = caps[capIndex];
    pararVoz();
    segmentosKaraoke = []; // capítulo novo → refaz o karaokê
    document.getElementById('capituloMateriaTag').textContent = materiaAberta.nome;
    document.getElementById('capituloConteudo').innerHTML =
      `<h1>${cap.titulo}</h1>` + figurasPara(cap.titulo, cap.html) + cap.html;
    document.getElementById('capituloConteudo').scrollTop = 0;
    document.getElementById('btnCapAnterior').disabled = capIndex === 0;
    document.getElementById('btnCapProximo').disabled = capIndex === caps.length - 1;
    document.getElementById('capituloView').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function fecharCapitulo() {
    pararVoz();
    document.getElementById('ttsPanel').classList.add('hidden');
    document.getElementById('capituloView').classList.add('hidden');
    document.body.style.overflow = '';
  }

  async function init() {
    try { conteudo = await Data.conteudo(); }
    catch (e) { console.error(e); showToast('Não foi possível carregar a apostila.'); conteudo = {}; }
    renderMaterias();
    document.getElementById('btnFecharCapitulo').addEventListener('click', fecharCapitulo);
    document.getElementById('btnCapAnterior').addEventListener('click', () => abrirCapitulo(capIndex - 1));
    document.getElementById('btnCapProximo').addEventListener('click', () => abrirCapitulo(capIndex + 1));
    document.getElementById('btnOuvir').addEventListener('click', alternarVoz);
    document.getElementById('btnPararVoz').addEventListener('click', pararVoz);
    document.getElementById('btnConfigVoz').addEventListener('click', alternarPainelVoz);
    document.getElementById('btnTestarVoz').addEventListener('click', testarVoz);
    document.getElementById('ttsVoz').addEventListener('change', e => { ttsSettings.voiceURI = e.target.value; salvarTts(); });
    const rate = document.getElementById('ttsRate'), pitch = document.getElementById('ttsPitch');
    rate.value = ttsSettings.rate; pitch.value = ttsSettings.pitch;
    document.getElementById('ttsRateVal').textContent = ttsSettings.rate.toFixed(2);
    document.getElementById('ttsPitchVal').textContent = ttsSettings.pitch.toFixed(2);
    rate.addEventListener('input', e => { ttsSettings.rate = +e.target.value; document.getElementById('ttsRateVal').textContent = ttsSettings.rate.toFixed(2); salvarTts(); });
    pitch.addEventListener('input', e => { ttsSettings.pitch = +e.target.value; document.getElementById('ttsPitchVal').textContent = ttsSettings.pitch.toFixed(2); salvarTts(); });
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = preencherSeletorVoz;
    }
  }

  return { init };
})();
