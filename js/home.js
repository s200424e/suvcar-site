/* SITE DE REVENDA - página inicial */
document.addEventListener("sc:ready", () => {
  const { L, EST, I, RETRATO, G, notaFmt, googleLink, selo, brl, kmFmt, ano, nome, titModelo, capa, esc, waLink, waCarro, urlVeiculo, mapsLink, FAIXAS, contar, card, rail } = window.SC;
  const $ = s => document.querySelector(s);
  const icons = root => root.querySelectorAll("[data-icon]").forEach(n => { n.outerHTML = I[n.dataset.icon] || ""; });
  // {estoque} nos textos da loja vira o número de veículos
  // {tipo:SUV} e {marca:Honda} viram a contagem daquela carroceria/marca
  const fill = t => String(t || "").replace(/\{estoque\}/g, EST.length)
    .replace(/\{tipo:([^}]+)\}/g, (_, x) => EST.filter(v => v.carroceria === x).length)
    .replace(/\{marca:([^}]+)\}/g, (_, x) => EST.filter(v => v.marca === x).length);

  /* ---------- HERO (slides vêm de LOJA.slides) ---------- */
  // carro do slide "destaque": o mais caro entre os marcados como destaque (impacto no topo)
  const dest = [...EST].filter(v => v.destaque && v.capaHD).sort((a, b) => b.preco - a.preco)[0] || EST.find(v => v.capaHD);
  const botoes = bs => (bs || []).map((b, i) => b.wa
    ? [b.texto, waLink(b.wa), i ? "outline" : "primary", true]
    : [b.texto, b.link, i ? "outline" : "primary"]);
  // "carro": "<id>" num slide usa a foto daquele carro e põe a legenda com link para o anúncio
  const legenda = v => v && { href: urlVeiculo(v), txt: `${esc(v.marca)} ${esc(titModelo(v))}`, sub: `${ano(v)} · ${brl(v.preco)}` };
  const slides = (L.slides || []).map(sl => {
    if (sl.tipo === "destaque") return dest && {
      img: dest.capaHD,
      eyebrow: sl.eyebrow || "Destaque da semana",
      titulo: `${esc(dest.marca)}<br>${esc(dest.modelo)}`,
      specs: `<span>${esc(dest.versao)}</span><span>${ano(dest)}</span><span>${kmFmt(dest.km)}</span><b>${brl(dest.preco)}</b>`,
      ctas: [["Ver detalhes", urlVeiculo(dest), "primary"], ["Tenho interesse", waCarro(dest), "outline", true]],
      leg: legenda(dest)
    };
    const vc = sl.carro && EST.find(v => v.id === String(sl.carro));
    return { img: sl.img || (vc && (vc.capaHD || capa(vc))), eyebrow: fill(sl.eyebrow), titulo: fill(sl.titulo), texto: fill(sl.texto), ctas: botoes(sl.botoes), leg: legenda(vc) };
  }).filter(s => s && s.img);

  // tema do mês (ex.: Natal) entra como primeiro destaque
  const TS = window.SC_TEMA && window.SC_TEMA.slide;
  if (TS) slides.unshift({
    img: TS.img, eyebrow: TS.eyebrow, titulo: TS.titulo, texto: TS.texto, tema: true,
    ctas: [[TS.cta[0], TS.cta[1], "primary"], [TS.wa[0], waLink(TS.wa[1]), "outline", true]]
  });

  const track = $("#heroTrack");
  track.innerHTML = slides.map((s, i) => `
    <div class="hero__slide${i === 0 ? " is-active" : ""}${s.tema ? " hero__slide--tema" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${slides.length}">
      <div class="hero__media">${RETRATO
        ? `<img class="hero__blur" src="${esc(s.img)}" alt="" aria-hidden="true" ${i ? 'loading="lazy"' : ""}>
           <figure class="hero__frame"><img src="${esc(s.img)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
           ${s.leg ? `<figcaption><a href="${s.leg.href}"><b>${s.leg.txt}</b><span>${s.leg.sub}</span>${I.arrow}</a></figcaption>` : ""}</figure>`
        : `<img src="${esc(s.img)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`}</div>
      <div class="hero__content">
        <span class="eyebrow reveal-up">${s.eyebrow}</span>
        <${i === 0 ? "h1" : "h2"} class="t-display hero__title reveal-up">${s.titulo}</${i === 0 ? "h1" : "h2"}>
        ${s.texto ? `<p class="hero__text reveal-up">${s.texto}</p>` : ""}
        ${s.specs ? `<div class="hero__specs reveal-up">${s.specs}</div>` : ""}
        <div class="hero__ctas reveal-up">${s.ctas.map(([t, h, k, ext]) => `<a class="btn btn--${k}" href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${ext ? I.wa : ""}${t}</a>`).join("")}</div>
      </div>
    </div>`).join("");
  const dots = $("#heroDots");
  dots.innerHTML = slides.map((s, i) => `<button class="hero__dot${i === 0 ? " is-on" : ""}" aria-label="Ir para destaque ${i + 1}"></button>`).join("");
  $("#heroTotal").textContent = String(slides.length).padStart(2, "0");
  document.querySelector('[data-hero="-1"]').innerHTML = I.left;
  document.querySelector('[data-hero="1"]').innerHTML = I.right;

  const hero = $(".hero");
  const DUR = 7000;
  hero.style.setProperty("--dur", DUR + "ms");
  let atual = 0, timer;
  function ir(n) {
    atual = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${atual * 100}%)`;
    track.querySelectorAll(".hero__slide").forEach((el, i) => el.classList.toggle("is-active", i === atual));
    dots.querySelectorAll(".hero__dot").forEach((d, i) => {
      d.classList.remove("is-on"); void d.offsetWidth; d.classList.toggle("is-on", i === atual);
    });
    $("#heroNow").textContent = String(atual + 1).padStart(2, "0");
    agendar();
  }
  function agendar() { clearTimeout(timer); if (!hero.classList.contains("is-paused")) timer = setTimeout(() => ir(atual + 1), DUR); }
  dots.addEventListener("click", e => { const b = e.target.closest(".hero__dot"); if (b) ir([...dots.children].indexOf(b)); });
  document.querySelectorAll("[data-hero]").forEach(b => b.addEventListener("click", () => ir(atual + Number(b.dataset.hero))));
  hero.addEventListener("mouseenter", () => { hero.classList.add("is-paused"); clearTimeout(timer); });
  hero.addEventListener("mouseleave", () => { hero.classList.remove("is-paused"); agendar(); });
  let tx = null;
  hero.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) ir(atual + (dx < 0 ? 1 : -1)); tx = null; });
  document.addEventListener("visibilitychange", () => document.hidden ? clearTimeout(timer) : agendar());
  agendar();

  /* ---------- BUSCA RÁPIDA ---------- */
  const marcas = contar("marca"), tipos = contar("carroceria");
  $("#qMarca").insertAdjacentHTML("beforeend", marcas.map(([m, n]) => `<option value="${esc(m)}">${esc(m)} (${n})</option>`).join(""));
  $("#qTipo").insertAdjacentHTML("beforeend", tipos.map(([t, n]) => `<option value="${esc(t)}">${esc(t)} (${n})</option>`).join(""));
  $("#qFaixa").insertAdjacentHTML("beforeend", FAIXAS.map(f => `<option value="${f.id}">${f.label}</option>`).join(""));
  const qf = $("#quickForm");
  const contarQuick = () => {
    const d = Object.fromEntries(new FormData(qf));
    const f = FAIXAS.find(x => x.id === d.faixa);
    const n = EST.filter(v => (!d.marca || v.marca === d.marca) && (!d.tipo || v.carroceria === d.tipo) && (!d.cambio || v.cambio === d.cambio) && (!f || (v.preco >= f.min && v.preco < f.max))).length;
    $("#quickCount").textContent = `Ver ${n} ${n === 1 ? "veículo" : "veículos"}`;
  };
  qf.addEventListener("change", contarQuick); contarQuick();
  qf.addEventListener("submit", e => {
    e.preventDefault();
    const p = new URLSearchParams([...new FormData(qf)].filter(([, v]) => v));
    location.href = "estoque.html" + (p.toString() ? "?" + p : "");
  });

  /* ---------- RECÉM-CHEGADOS ---------- */
  $("#railChegados").innerHTML = EST.filter(v => capa(v)).slice(0, 12).map(card).join("");
  document.querySelector("[data-rail-prev]").innerHTML = I.left;
  document.querySelector("[data-rail-next]").innerHTML = I.right;
  rail(document.querySelector("#chegados .rail"));

  /* ---------- SHOWROOM (LOJA.vitrine): duas faixas de fotos que andam com a rolagem ---------- */
  const VT = L.vitrine;
  if (VT) {
    const sec = $("#vitrine");
    sec.hidden = false;
    if (VT.eyebrow) $("#vitrineEyebrow").textContent = fill(VT.eyebrow);
    if (VT.titulo) $("#vitrineTitulo").innerHTML = fill(VT.titulo);
    if (VT.texto) $("#vitrineTexto").textContent = fill(VT.texto);
    const comFoto = EST.filter(v => capa(v) && v.carroceria !== "Moto" && (!RETRATO || (v.orient || "r")[0] === "r"));
    const metade = Math.ceil(comFoto.length / 2);
    const linha = lista => {
      const l = lista.length < 8 ? [...lista, ...lista] : lista;   // a faixa precisa passar da largura da tela
      return l.map(v => `<a class="vitrine__item" href="${urlVeiculo(v)}" tabindex="-1"><img src="${esc(capa(v))}" alt="${esc(nome(v))}" loading="lazy">
        <span><b>${esc(v.marca)} ${esc(titModelo(v))}</b>${ano(v)} · ${brl(v.preco)}</span></a>`).join("");
    };
    const rows = sec.querySelectorAll(".vitrine__row");
    rows[0].innerHTML = linha(comFoto.slice(0, Math.min(metade, 14)));
    rows[1].innerHTML = linha(comFoto.slice(metade, metade + 14));
    let pend = false;
    const mover = () => {
      pend = false;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (innerHeight - r.top) / (innerHeight + r.height);   // 0 → 1 enquanto a seção cruza a tela
      rows.forEach((row, k) => {
        const max = Math.max(0, row.scrollWidth - row.parentElement.clientWidth);
        const x = k ? -max * (1 - p) : -max * p;
        row.style.transform = `translate3d(${x}px,0,0)`;
      });
    };
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
    addEventListener("resize", mover); mover();
  }

  /* ---------- MARCAS ---------- */
  // marcas de carro (motos ficam numa célula própria no fim)
  const carrosSoh = EST.filter(v => v.carroceria !== "Moto");
  const motos = EST.filter(v => v.carroceria === "Moto");
  const marcasCarro = [...carrosSoh.reduce((m, v) => m.set(v.marca, (m.get(v.marca) || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const celulas = marcasCarro.slice(0, motos.length ? 14 : 15).map(([m, n]) => ({
    href: `estoque.html?marca=${encodeURIComponent(m)}`, nome: m, n, foto: carrosSoh.find(v => v.marca === m && capa(v))
  }));
  if (motos.length) celulas.push({ href: "estoque.html?tipo=Moto", nome: "Motos", n: motos.length, foto: motos.find(v => capa(v)) });
  $("#brandGrid").innerHTML = celulas.map((c, i) => `
    <a class="brand-cell" href="${c.href}" aria-label="Ver ${esc(c.nome)}, ${c.n} ${c.n > 1 ? "veículos" : "veículo"}">
      ${c.foto ? `<img src="${esc(capa(c.foto))}" alt="" loading="lazy">` : ""}
      <span class="brand-cell__num">${String(i + 1).padStart(2, "0")}</span>
      <span class="brand-cell__name">${esc(c.nome)}</span>
      <span class="brand-cell__count">${c.n} ${c.n > 1 ? "veículos" : "veículo"} <b>Explorar →</b></span>
    </a>`).join("");
  $("#tipoChips").insertAdjacentHTML("beforeend", tipos.map(([t, n]) => `<a class="chip" href="estoque.html?tipo=${encodeURIComponent(t)}">${esc(t)} <small>${n}</small></a>`).join(""));

  /* ---------- FAIXAS ---------- */
  $("#priceTiles").innerHTML = FAIXAS.map((f, i) => {
    const lista = EST.filter(v => v.preco >= f.min && v.preco < f.max);
    const foto = lista.filter(v => v.capaHD).sort((a, b) => b.preco - a.preco)[0];
    const menor = lista.length ? Math.min(...lista.map(v => v.preco)) : 0;
    return `<a class="price-tile reveal${i ? " reveal-d" + i : ""}" href="estoque.html?faixa=${f.id}">
      ${foto ? `<img src="${esc(foto.capaHD)}" alt="" loading="lazy">` : ""}
      <span class="eyebrow">${lista.length} ${lista.length === 1 ? "veículo" : "veículos"}</span>
      <span class="t-h3">${f.label}</span>
      <span class="price-tile__foot"><span>${lista.length ? "A partir de " + brl(menor) : "Em breve"}</span><span class="link-arrow">Ver ${I.arrow}</span></span>
    </a>`;
  }).join("");

  /* ---------- SIMULADOR ---------- */
  const sCarro = $("#simCarro"), sValor = $("#simValor"), sEnt = $("#simEntrada");
  sCarro.insertAdjacentHTML("beforeend", [...EST].sort((a, b) => nome(a).localeCompare(nome(b))).map(v => `<option value="${esc(v.id)}">${esc(nome(v))} ${ano(v)} · ${brl(v.preco)}</option>`).join(""));
  let parcelas = 48;
  const pct = el => ((el.value - el.min) / (el.max - el.min)) * 100 + "%";
  const sim = () => {
    const valor = +sValor.value, ent = Math.round(valor * (+sEnt.value / 100) / 100) * 100;
    $("#simValorOut").textContent = brl(valor);
    $("#simEntradaOut").textContent = `${sEnt.value}% · ${brl(ent)}`;
    $("#simFin").textContent = brl(valor - ent);
    $("#simEnt").textContent = brl(ent);
    sValor.style.setProperty("--p", pct(sValor)); sEnt.style.setProperty("--p", pct(sEnt));
    return { valor, ent };
  };
  sCarro.addEventListener("change", () => { const v = EST.find(x => x.id === sCarro.value); if (v) { sValor.value = v.preco; } sim(); });
  sValor.addEventListener("input", () => { sCarro.value = ""; sim(); });
  sEnt.addEventListener("input", sim);
  $("#simParc").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $("#simParc").querySelectorAll("button").forEach(x => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-checked", x === b); });
    parcelas = parseInt(b.textContent, 10);
  });
  $("#simForm").addEventListener("submit", e => {
    e.preventDefault();
    const { valor, ent } = sim();
    const v = EST.find(x => x.id === sCarro.value);
    const msg = `Olá! Vim pelo site e quero uma simulação de financiamento:\n` +
      (v ? `• Veículo: ${nome(v)} ${ano(v)}\n` : "") +
      `• Valor: ${brl(valor)}\n• Entrada: ${brl(ent)}\n• Parcelas: ${parcelas}x`;
    window.open(waLink(msg), "_blank", "noopener");
  });
  const params = new URLSearchParams(location.search);
  if (params.get("simular")) { sCarro.value = params.get("simular"); sCarro.dispatchEvent(new Event("change")); }
  sim();

  /* ---------- FINANCIAMENTO / VENDA ---------- */
  if (L.parcelasMax) document.querySelectorAll("#simParc button").forEach(b => { if (parseInt(b.textContent, 10) > L.parcelasMax) b.remove(); });
  $("#vendaCta").href = waLink("Olá! Vim pelo site e quero avaliar meu carro.\nModelo:\nAno:\nKm:\n(vou mandar as fotos aqui)");

  /* ---------- NÚMEROS (LOJA.numeros, ou calculados do estoque) ---------- */
  const carros = EST.filter(v => v.carroceria !== "Moto");
  const minPreco = Math.min(...(carros.length ? carros : EST).map(v => v.preco));
  const numeros = L.numeros && L.numeros.length ? L.numeros.map(n => [fill(n.valor) + (n.sufixo ? `<em>${esc(n.sufixo)}</em>` : ""), esc(fill(n.texto))]) : [
    [`${EST.length}`, "veículos no estoque agora"],
    [`${marcas.length}`, "marcas diferentes para escolher"],
    [`${L.parcelasMax || 60}<em>x</em>`, "parcelamento máximo no financiamento"],
    [`${Math.floor(minPreco / 1000)}<em>mil</em>`, "é o valor do carro mais em conta hoje"]
  ];
  $("#stats").innerHTML = numeros.map(([n, t]) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");

  /* ---------- DIFERENCIAIS (LOJA.diferenciais) ---------- */
  if (L.diferenciais && L.diferenciais.length) {
    $("#why").innerHTML = L.diferenciais.slice(0, 4).map((d, i) =>
      `<div class="why__item reveal${i ? " reveal-d" + i : ""}">${I[d.icone] || I.check}<h3>${esc(d.titulo)}</h3><p>${esc(fill(d.texto))}</p></div>`).join("");
  }

  /* ---------- TEXTOS OPCIONAIS DA LOJA ---------- */
  const F = L.financiamento || {};
  if (F.texto) $("#finLead").textContent = fill(F.texto);
  if (F.itens && F.itens.length) $("#finChecks").innerHTML = F.itens.map(t => `<li>${I.check}${esc(fill(t))}</li>`).join("");
  if (L.bancos && L.bancos.length) { $("#bancos").hidden = false; $("#bancosLista").innerHTML = L.bancos.map(b => `<span class="chip">${esc(b)}</span>`).join(""); }
  const V = L.venda || {};
  if (V.titulo) $("#vendaTitulo").textContent = V.titulo;
  if (V.texto) $("#vendaTexto").textContent = V.texto;
  if (V.selo) $("#vendaSelo").innerHTML = `<b>${esc(V.selo[0])}</b><span>${esc(V.selo[1])}</span>`;
  if (V.passos && V.passos.length) $("#vendaPassos").innerHTML = V.passos.map((p, i) => `<li><span class="steps__n">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></div></li>`).join("");
  if (L.depoimentos && L.depoimentos.length) {
    $("#depoimentos").hidden = false;
    if (G) $("#depsSelo").innerHTML = selo("g-selo--grande");
    $("#depsLista").innerHTML = L.depoimentos.slice(0, 3).map((d, i) => `<figure class="dep reveal${i ? " reveal-d" + i : ""}">
      <svg class="dep__aspas" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 24V14C0 6 4 1 12 0l1 4c-4 1-6 4-6 8h6v12H0zm18 0V14c0-8 4-13 12-14l1 4c-4 1-6 4-6 8h6v12H18z" fill="currentColor"/></svg>
      <blockquote>${esc(d.texto)}</blockquote>
      <figcaption><span class="dep__estrelas" aria-label="5 estrelas">★★★★★</span><span>${esc(d.nome)}${d.fonte ? ` <small>· avaliação no ${esc(d.fonte)}</small>` : ""}</span></figcaption></figure>`).join("");
  }

  /* ---------- INSTAGRAM ---------- */
  $("#instaCta").href = L.instagram;
  $("#instaUser").textContent = L.instagramUsuario;
  // no modo retrato, só fotos em pé (o quadro é 3:4); senão alterna capa e 3ª foto
  const instaFotos = EST.filter(v => v.fotos && v.fotos.length > 2).map((v, i) => {
    if (!RETRATO) return v.fotos[i % 2 ? 2 : 0];
    const o = v.orient || "", k = [...o].findIndex((c, j) => c === "r" && j >= (i % 2 ? 1 : 0));
    return k >= 0 ? v.fotos[k] : null;
  }).filter(Boolean).slice(0, 6);
  $("#instaGrid").innerHTML = instaFotos
    .map(f => `<a href="${esc(L.instagram)}" target="_blank" rel="noopener" aria-label="Instagram da ${esc(L.nomeCurto || L.nome)}"><img src="${esc(f)}" alt="" loading="lazy"></a>`).join("");

  /* ---------- LOJA ---------- */
  $("#store").innerHTML = `
    <div class="store__map"><iframe title="Mapa da ${esc(L.nome)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
      src="https://maps.google.com/maps?q=${encodeURIComponent(L.mapsBusca)}&z=16&output=embed"></iframe></div>
    <div class="store__info">
      <div class="store__row">${I.pin}<div><h3>${L.lojas && L.lojas.length > 1 ? "Nossas lojas" : "Endereço"}</h3>${L.lojas && L.lojas.length > 1
        ? `<ul class="hours lojas">${L.lojas.map(l => `<li><b>${esc(l.nome)}</b><span>${esc(l.endereco)}</span></li>`).join("")}</ul><p style="margin-top:.5rem">${esc(L.referencia)} · ${esc(L.cidade)}</p>`
        : `<p>${esc(L.endereco)}<br>${esc(L.referencia)} · ${esc(L.cidade)}</p>`}</div></div>
      <div class="store__row">${I.clock}<div><h3>Horário</h3><ul class="hours">${L.horarios.map(h => `<li><span>${esc(h.dias)}</span><b>${esc(h.horas)}</b></li>`).join("")}</ul></div></div>
      <div class="store__row">${I.phone}<div><h3>Contato</h3><p>${esc(L.telefoneExibicao)} (WhatsApp)<br><a href="mailto:${esc(L.email)}">${esc(L.email)}</a></p></div></div>
      <div class="store__ctas">
        <a class="btn btn--primary btn--sm" href="${mapsLink}" target="_blank" rel="noopener">${I.pin} Como chegar</a>
        <a class="btn btn--wa btn--sm" href="${waLink("Olá! Vim pelo site e quero agendar uma visita.")}" target="_blank" rel="noopener">${I.wa} Agendar visita</a>
      </div>
    </div>`;

  icons(document);
  // ícone do link "ver estoque" das marcas
});
