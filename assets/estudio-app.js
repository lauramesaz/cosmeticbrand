/* Estudio de diseño de CosmeticBrand (tipo Canva básico).
   Paso 1 Tu marca → 2 Envase (recomendado según el producto) → 3 Etiqueta → 4 Listo.
   - El botón "atrás" del celular/navegador regresa al paso anterior (no saca de la página).
   - Tocar la etiqueta de la foto lleva a escribir el texto.
   - El diseño se guarda en el navegador: si cierras y vuelves, sigue ahí. */
(function () {
  const NUMERO = '';   // POR CONFIRMAR: WhatsApp de CosmeticBrand
  const U = 'https://d8j0ntlcm91z4.cloudfront.net/user_3EEBPGDLtm2PxOCJZ18SHldD4hQ/';
  /* etq = [izquierda, arriba, ancho, alto] de la etiqueta en % de la foto (medido sobre la foto, borde a borde del papel) */
  const ENVASES = [
    { id: 'california', nombre: 'Perfumero rectangular', material: 'Vidrio', ml: '50 ml', foto: U + 'hf_20261126_225455_09dec43f-f476-4f12-8096-1ce7dda876f0.png', etq: [32.6, 46.8, 35.0, 17.8], para: ['Perfume'] },
    { id: 'perfumero', nombre: 'Perfumero esbelto', material: 'Plástico PET', ml: '180 ml', sello: 'Más vendido', foto: U + 'hf_20261126_225455_fcdf8db3-2cf3-4c5a-95ae-13e11c0d1349.png', etq: [37.7, 41.9, 24.9, 34.7], para: ['Body splash', 'Agua de lino'] },
    { id: 'pote', nombre: 'Pote esmerilado', material: 'Vidrio', ml: '200 ml', foto: U + 'hf_20261126_225455_ba6b2eba-05fc-4a7b-820e-c6db6aa51497.png', etq: [21.2, 53.8, 58.2, 14.8], para: ['Crema corporal'] },
    { id: 'dosificador', nombre: 'Botella dosificadora', material: 'Plástico PET', ml: '250 ml', foto: U + 'hf_20261126_225456_269c5c64-27a2-4d82-823b-dae8e3e39464.png', etq: [33.8, 47.6, 32.6, 28.9], para: ['Gel antibacterial', 'Jabón de manos'] }
  ];
  const EN_CAMINO = 'Cápsula, splash clásico, pote de vidrio con tapa dorada, gotero de vidrio, perfumero alto y gel de bolsillo';
  const PRODUCTOS = ['Perfume', 'Body splash', 'Agua de lino', 'Crema corporal', 'Gel antibacterial', 'Jabón de manos'];
  const PLANTILLAS = [
    ['minimal', 'Minimal', '<b style="font-family:Questrial;letter-spacing:.14em">MARCA</b><span>Body splash</span>'],
    ['clasica', 'Clásica', '<b style="font-family:\'Cormorant Garamond\';font-style:italic;font-weight:500;font-size:21px">Marca</b><span>Body splash</span>'],
    ['moderna', 'Moderna', '<b style="font-family:Manrope;font-weight:800">MARCA</b><span>Body splash</span>']
  ];
  const PAPELES = [['blanco', 'Blanco', 'transparent', '#f4f1ec'], ['rosa', 'Rosa', '#f3cddb', '#f3cddb'], ['lila', 'Lila', '#dccff6', '#dccff6'], ['kraft', 'Kraft', '#d8bd93', '#d8bd93'], ['negro', 'Negro', '#1f1c22', '#1f1c22']];
  const TINTAS = [['negra', 'Negra', '#1d1a20'], ['fucsia', 'Fucsia', '#c2189f'], ['dorada', 'Dorada', '#a8843c']];
  const TINTA_SOBRE_NEGRO = { negra: '#f1e9dc', fucsia: '#ff7fe0', dorada: '#d9b66e' };
  const PASOS = [[1, 'Tu marca'], [2, 'Envase'], [3, 'Etiqueta'], [4, 'Listo']];
  const CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';

  const $ = s => document.querySelector(s);
  const app = $('#app');
  if (!app) return;

  /* --- estado (se guarda en el navegador) --- */
  const BASE = { envase: 'california', elegidoAMano: false, plantilla: 'minimal', papel: 'blanco', tinta: 'negra', marca: '', producto: 'Perfume', detalle: '' };
  let d = Object.assign({}, BASE);
  try { Object.assign(d, JSON.parse(localStorage.getItem('cb-diseno') || '{}')); } catch (e) {}
  if (!ENVASES.some(e => e.id === d.envase)) d.envase = 'california';
  let paso = 1, filtro = 'todos';
  const guardar = () => { try { localStorage.setItem('cb-diseno', JSON.stringify(d)); localStorage.setItem('cb-marca', d.marca); } catch (e) {} };
  const envase = () => ENVASES.find(e => e.id === d.envase);
  const nombreDe = (lista, k) => lista.find(x => x[0] === k)[1];
  const recomendado = () => ENVASES.find(e => e.para.includes(d.producto));

  /* --- paso 1: productos --- */
  function pintarProductos() {
    const esPropio = d.producto && !PRODUCTOS.includes(d.producto);
    $('#productos-app').innerHTML = PRODUCTOS.map(p => `<button type="button" class="opcion-chip" data-producto="${p}" aria-pressed="${p === d.producto}">${p === d.producto ? CHECK : ''}${p}</button>`).join('') +
      `<button type="button" class="opcion-chip" data-producto="__otro" aria-pressed="${esPropio}">${esPropio ? CHECK : ''}Otro</button>`;
    $('#campo-otro').hidden = !esPropio && !$('#campo-otro').dataset.abierto;
  }
  /* --- paso 2: envases --- */
  function pintarEnvases() {
    const rec = recomendado();
    let lista = ENVASES.filter(e => filtro === 'todos' || (filtro === 'vidrio' ? e.material === 'Vidrio' : e.material !== 'Vidrio'));
    if (rec && lista.includes(rec)) lista = [rec, ...lista.filter(e => e !== rec)];
    $('#envases').innerHTML = lista.map(e => `<button type="button" class="envase" data-envase="${e.id}" aria-pressed="${e.id === d.envase}">
        <span class="envase-foto"><img src="${e.foto}" alt="" loading="lazy"></span>
        ${e === rec ? `<span class="sello rec">Recomendado</span>` : e.sello ? `<span class="sello">${e.sello}</span>` : ''}
        <span class="marca-check">${CHECK}</span>
        <b>${e.nombre}</b><span class="dato">${e.material} · ${e.ml}</span></button>`).join('') +
      `<div class="envase camino"><b>+6 envases en camino</b><span class="dato">${EN_CAMINO}.</span></div>`;
  }
  /* --- paso 3: etiqueta --- */
  $('#plantillas').innerHTML = PLANTILLAS.map(([k, n, m]) => `<button type="button" class="plantilla" data-plantilla="${k}" aria-pressed="false">${m}<em>${n}</em></button>`).join('');
  $('#papeles').innerHTML = PAPELES.map(([k, n, , c]) => `<button type="button" class="color" data-papel="${k}" aria-pressed="false" aria-label="Papel ${n}"><i style="background:${c}"></i><span>${n}</span></button>`).join('');
  $('#tintas-app').innerHTML = TINTAS.map(([k, n, c]) => `<button type="button" class="color" data-tinta="${k}" aria-pressed="false" aria-label="Tinta ${n}"><i style="background:${c}"></i><span>${n}</span></button>`).join('');

  /* --- la etiqueta sobre la foto --- */
  const etq = $('#etq-app'), foto = $('#foto-app');
  foto.crossOrigin = 'anonymous';
  function ajustar() {
    const cont = etq.querySelector('.contenido');
    [...cont.children].forEach(x => x.style.fontSize = '');
    const max = etq.clientWidth * .84;
    [...cont.children].forEach(el => {
      if (el.classList.contains('e-linea')) return;
      let z = parseFloat(getComputedStyle(el).fontSize), k = 0;
      while (el.scrollWidth > max && z > 4 && k++ < 60) { z *= .94; el.style.fontSize = z + 'px'; }
    });
    const vis = () => [...cont.children].filter(x => !x.hidden);
    const alto = () => { const v = vis(); return v[v.length - 1].getBoundingClientRect().bottom - v[0].getBoundingClientRect().top; };
    let j = 0;
    while (alto() > etq.getBoundingClientRect().height * .86 && j++ < 30) vis().forEach(x => { if (!x.classList.contains('e-linea')) x.style.fontSize = parseFloat(getComputedStyle(x).fontSize) * .93 + 'px'; });
  }
  function pintarEtiqueta(fotoNueva) {
    const e = envase();
    if (fotoNueva && foto.getAttribute('src') !== e.foto) { foto.src = e.foto; foto.classList.remove('entra'); void foto.offsetWidth; foto.classList.add('entra'); }
    const [l, t, w, h] = e.etq;
    Object.assign(etq.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' });
    etq.className = 'etq-app t-' + d.plantilla + (d.papel === 'negro' ? ' oscura' : '');
    etq.style.setProperty('--papel', PAPELES.find(p => p[0] === d.papel)[2]);
    etq.style.setProperty('--tinta-app', d.papel === 'negro' ? TINTA_SOBRE_NEGRO[d.tinta] : TINTAS.find(x => x[0] === d.tinta)[2]);
    etq.querySelector('.e-marca').textContent = d.marca.trim() || 'Tu marca';
    etq.querySelector('.e-producto').textContent = d.producto || 'Producto';
    const det = etq.querySelector('.e-detalle'); det.textContent = d.detalle.trim(); det.hidden = !d.detalle.trim();
    etq.querySelector('.e-ml').textContent = e.ml.toUpperCase();
    $('#info-envase').textContent = e.nombre + ' · ' + e.material + ' · ' + e.ml;
    requestAnimationFrame(ajustar);
  }
  foto.addEventListener('load', ajustar);

  function marcar() {
    document.querySelectorAll('[data-envase]').forEach(b => b.setAttribute('aria-pressed', b.dataset.envase === d.envase));
    document.querySelectorAll('[data-plantilla]').forEach(b => b.setAttribute('aria-pressed', b.dataset.plantilla === d.plantilla));
    document.querySelectorAll('[data-papel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.papel === d.papel));
    document.querySelectorAll('[data-tinta]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tinta === d.tinta));
  }
  function todo(fotoNueva) { pintarEtiqueta(fotoNueva); marcar(); resumen(); guardar(); }

  /* --- guía: un globo que dice qué hacer después --- */
  let tGuia, guiaVista = {};
  function guia(clave, html, espera = 700) {
    clearTimeout(tGuia);
    if (guiaVista[clave]) return;
    tGuia = setTimeout(() => {
      guiaVista[clave] = true;
      const g = $('#guia'); g.innerHTML = html; g.classList.add('ver');
      const b = $('#siguiente'); b.classList.remove('llama'); void b.offsetWidth; b.classList.add('llama');
    }, espera);
  }
  function sinGuia() { clearTimeout(tGuia); $('#guia').classList.remove('ver'); }
  function marcaLista() {
    const ok = d.marca.trim().length > 0;
    $('#campo-marca').classList.toggle('lleno', ok);
    if (ok) $('#campo-marca').classList.remove('error');
    return ok;
  }

  /* --- pasos, con historial (el "atrás" del celular regresa un paso) --- */
  function irA(n, conHistoria = true) {
    n = Math.max(1, Math.min(4, n));
    if (n === paso && conHistoria) return;
    const antes = paso; paso = n; sinGuia();
    if (conHistoria) history.pushState({ estudio: true, paso: n, n: (history.state && history.state.n || 0) + 1 }, '');
    document.querySelectorAll('.panel-paso').forEach(p => {
      const on = +p.dataset.paso === n; p.classList.toggle('on', on);
      p.classList.toggle('desde-atras', on && n < antes);
    });
    document.querySelectorAll('.paso-app').forEach(b => {
      const k = +b.dataset.ir; b.setAttribute('aria-current', k === n ? 'step' : 'false'); b.classList.toggle('hecho', k < n);
    });
    $('#progreso').style.width = (n / 4 * 100) + '%';
    $('#paso-texto').textContent = `Paso ${n} de 4 · ${PASOS[n - 1][1]}`;
    const sig = PASOS[n] ? PASOS[n][1] : '';
    $('#siguiente .txt').textContent = n === 4 ? 'Enviar a una asesora' : n === 3 ? 'Ver mi producto' : 'Siguiente: ' + sig.toLowerCase();
    $('#siguiente').classList.toggle('enviar', n === 4);
    $('#atras .txt').textContent = n === 1 ? 'Salir' : 'Atrás';
    app.dataset.paso = n;
    $('.panel-scroll').scrollTop = 0;
    if (n === 2) pintarEnvases();
    if (n === 4) { resumen(); const c = $('.lienzo-foto'); c.classList.remove('celebra'); void c.offsetWidth; c.classList.add('celebra'); guiaVista.p4 = false; guia('p4', 'Toca <b>Enviar a una asesora</b> y te ayudamos a hacerlo realidad.', 900); }
    if (n === 1 && matchMedia('(min-width:901px)').matches) setTimeout(() => $('#app-marca').focus(), 260);
    if (n === 2) guia('p2a', 'Toca el envase que quieras. Si te gusta el marcado, toca <b>Siguiente</b>.', 1800);
    marcar();
  }
  function resumen() {
    const e = envase();
    $('#resumen').innerHTML = [
      ['Marca', d.marca.trim() || 'Sin escribir', 1],
      ['Producto', d.producto + (d.detalle.trim() ? ' · ' + d.detalle.trim() : ''), 1],
      ['Envase', `${e.nombre} · ${e.material} · ${e.ml}`, 2],
      ['Etiqueta', `${nombreDe(PLANTILLAS, d.plantilla)} · papel ${nombreDe(PAPELES, d.papel).toLowerCase()} · tinta ${nombreDe(TINTAS, d.tinta).toLowerCase()}`, 3]
    ].map(([a, b, p]) => `<button type="button" class="fila-resumen" data-ir="${p}"><span class="r-t">${a}</span><span class="r-v">${b}</span><span class="r-c">Cambiar</span></button>`).join('');
  }

  /* --- abrir y cerrar --- */
  let volverA = null, abierta = false;
  function mostrar() { abierta = true; app.classList.add('abierta'); app.removeAttribute('aria-hidden'); document.body.classList.add('con-app'); }
  function abrir(conEnvase) {
    volverA = document.activeElement;
    const heroMarca = $('#marca');
    if (heroMarca && heroMarca.value.trim()) d.marca = heroMarca.value;
    if (conEnvase && ENVASES.some(e => e.id === conEnvase)) { d.envase = conEnvase; d.elegidoAMano = true; d.producto = ENVASES.find(e => e.id === conEnvase).para[0]; }
    $('#app-marca').value = d.marca; $('#app-detalle').value = d.detalle; $('#app-otro').value = PRODUCTOS.includes(d.producto) ? '' : d.producto;
    pintarProductos(); pintarEnvases(); todo(true); marcaLista(); guiaVista = {};
    $('#campo-marca').classList.remove('error');
    mostrar();
    history.pushState({ estudio: true, paso: 1, n: 1 }, '');
    paso = 0; irA(1, false);
  }
  function cerrarUI() {
    abierta = false;
    app.classList.remove('abierta'); app.setAttribute('aria-hidden', 'true'); document.body.classList.remove('con-app');
    const heroMarca = $('#marca');
    if (heroMarca && heroMarca.value !== d.marca) { heroMarca.value = d.marca; heroMarca.dispatchEvent(new Event('input')); }
    if (volverA && volverA.focus) volverA.focus();
  }
  function cerrar() {
    const n = history.state && history.state.estudio ? history.state.n : 0;
    if (n > 0) history.go(-n); else cerrarUI();
  }
  addEventListener('popstate', ev => {
    const st = ev.state;
    if (st && st.estudio) { if (!abierta) mostrar(); irA(st.paso, false); }
    else if (abierta) cerrarUI();
  });
  document.querySelectorAll('[data-abrir-estudio]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); abrir(b.dataset.abrirEstudio || null); }));
  $('.cerrar-app').addEventListener('click', cerrar);
  addEventListener('keydown', e => { if (e.key === 'Escape' && abierta) cerrar(); });

  /* --- interacciones --- */
  app.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ir) irA(+b.dataset.ir);
    else if (b.dataset.producto) {
      if (b.dataset.producto === '__otro') { $('#campo-otro').hidden = false; $('#campo-otro').dataset.abierto = '1'; $('#app-otro').focus(); return; }
      d.producto = b.dataset.producto; $('#campo-otro').hidden = true; delete $('#campo-otro').dataset.abierto;
      const r = recomendado(); if (r && !d.elegidoAMano) d.envase = r.id;
      pintarProductos(); todo(true);
    }
    else if (b.dataset.envase) { d.envase = b.dataset.envase; d.elegidoAMano = true; todo(true); guia('p2', 'Buena elección. Ahora toca <b>Siguiente</b> para vestir la etiqueta.'); }
    else if (b.dataset.filtro) { filtro = b.dataset.filtro; document.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b)); pintarEnvases(); marcar(); }
    else if (b.dataset.plantilla) { d.plantilla = b.dataset.plantilla; todo(); guia('p3', '¿Te gusta? Prueba otro papel o toca <b>Ver mi producto</b>.', 1200); }
    else if (b.dataset.papel) { d.papel = b.dataset.papel; todo(); guia('p3', '¿Te gusta? Prueba otra tinta o toca <b>Ver mi producto</b>.', 1200); }
    else if (b.dataset.tinta) { d.tinta = b.dataset.tinta; todo(); guia('p3', '¡Se ve muy bien! Toca <b>Ver mi producto</b>.', 1200); }
  });
  $('#siguiente').addEventListener('click', () => {
    if (paso === 4) { $('#enviar-diseno').click(); return; }
    if (paso === 1 && !marcaLista()) {
      const c = $('#campo-marca'); c.classList.remove('error'); void c.offsetWidth; c.classList.add('error');
      $('#app-marca').focus(); return;
    }
    irA(paso + 1);
  });
  $('#atras').addEventListener('click', () => { if (paso === 1) cerrar(); else history.back(); });
  $('#app-marca').addEventListener('input', ev => {
    d.marca = ev.target.value; todo();
    if (marcaLista() && d.marca.trim().length >= 2) guia('p1', '¡Así se ve tu marca! Cuando quieras, toca <b>Siguiente</b>.', 1100);
  });
  $('#app-detalle').addEventListener('input', ev => { d.detalle = ev.target.value; todo(); });
  $('#app-otro').addEventListener('input', ev => { d.producto = ev.target.value.trim() || 'Producto'; pintarProductos(); $('#campo-otro').hidden = false; todo(); });
  ['#app-marca', '#app-detalle', '#app-otro'].forEach(s => $(s).addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); irA(paso + 1); } }));
  etq.addEventListener('click', () => { irA(1); setTimeout(() => { $('#app-marca').focus(); $('#app-marca').select(); }, 280); });
  addEventListener('resize', () => { if (abierta) ajustar(); });
  $('#reiniciar').addEventListener('click', () => {
    d = Object.assign({}, BASE); $('#app-marca').value = ''; $('#app-detalle').value = ''; $('#app-otro').value = '';
    pintarProductos(); todo(true); irA(1);
  });

  /* --- acercar la etiqueta --- */
  let cerca = false;
  $('#zoom-etq').addEventListener('click', () => {
    cerca = !cerca;
    const [l, t, w, h] = envase().etq, caja = $('.lienzo-foto');
    caja.style.transformOrigin = `${l + w / 2}% ${t + h / 2}%`;
    caja.style.transform = cerca ? 'scale(1.9)' : '';
    $('#zoom-etq .txt').textContent = cerca ? 'Ver el frasco' : 'Acercar';
  });

  /* --- WhatsApp con el diseño --- */
  function mensaje() {
    const e = envase(), m = d.marca.trim();
    return `${m ? `Hola, soy de ${m}.` : 'Hola.'} Diseñé mi producto en la página de CosmeticBrand: ${d.producto.toLowerCase()}${d.detalle.trim() ? ' (' + d.detalle.trim() + ')' : ''} en ${e.nombre.toLowerCase()} de ${e.material.toLowerCase()} ${e.ml}, etiqueta ${nombreDe(PLANTILLAS, d.plantilla).toLowerCase()} en papel ${nombreDe(PAPELES, d.papel).toLowerCase()} con tinta ${nombreDe(TINTAS, d.tinta).toLowerCase()}. Quiero asesoría para hacerlo realidad.`;
  }
  $('#enviar-diseno').addEventListener('click', () => window.open('https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(mensaje()), '_blank', 'noopener'));

  /* --- descargar la imagen del diseño --- */
  $('#descargar-diseno').addEventListener('click', async () => {
    const btn = $('#descargar-diseno .txt'), txt = btn.textContent; btn.textContent = 'Preparando…';
    const caja = $('.lienzo-foto'), antes = caja.style.transform;
    try {
      if (!foto.complete) await new Promise(r => foto.addEventListener('load', r, { once: true }));
      caja.style.transition = 'none'; caja.style.transform = '';
      const W = foto.naturalWidth, H = foto.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(foto, 0, 0, W, H);
      const fr = foto.getBoundingClientRect(), k = W / fr.width, er = etq.getBoundingClientRect();
      const ex = (er.left - fr.left) * k, ey = (er.top - fr.top) * k, ew = er.width * k, eh = er.height * k;
      x.save(); x.beginPath(); x.rect(ex, ey, ew, eh); x.clip();
      if (d.papel !== 'blanco') { x.globalCompositeOperation = 'multiply'; x.fillStyle = PAPELES.find(p => p[0] === d.papel)[2]; x.fillRect(ex, ey, ew, eh); }
      etq.querySelectorAll('.contenido > *').forEach(el => {
        if (el.hidden) return;
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        const px = (r.left - fr.left) * k, py = (r.top - fr.top) * k, pw = r.width * k, ph = r.height * k;
        x.globalCompositeOperation = d.papel === 'negro' ? 'source-over' : 'multiply'; x.globalAlpha = parseFloat(cs.opacity) || 1;
        if (el.classList.contains('e-linea')) {
          if (d.plantilla === 'clasica') { x.strokeStyle = cs.borderTopColor; x.lineWidth = k; x.beginPath(); x.arc(px + pw / 2, py + ph / 2, pw / 2, 0, Math.PI * 2); x.stroke(); }
          else { x.fillStyle = cs.backgroundColor; x.fillRect(px, py, pw, Math.max(k, ph)); }
          return;
        }
        let t = el.textContent; if (cs.textTransform === 'uppercase') t = t.toUpperCase();
        x.fillStyle = cs.color; x.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * k}px ${cs.fontFamily}`;
        try { x.letterSpacing = (parseFloat(cs.letterSpacing) || 0) * k + 'px'; } catch (z) {}
        x.textBaseline = 'middle';
        const izq = cs.textAlign === 'left' || cs.textAlign === 'start';
        x.textAlign = izq ? 'left' : 'center';
        x.fillText(t, izq ? px : px + pw / 2, py + ph / 2);
      });
      x.restore();
      x.globalAlpha = 1; x.fillStyle = 'rgba(255,255,255,.55)'; x.font = `600 ${W * .016}px Manrope, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
      x.fillText('Diseñado en CosmeticBrand', W * .96, H * .965);
      const a = document.createElement('a');
      a.download = 'mi-diseno-' + (d.marca.trim() || 'cosmeticbrand').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-') + '.jpg';
      a.href = c.toDataURL('image/jpeg', .92); a.click();
      btn.textContent = 'Imagen guardada ✓';
    } catch (err) { btn.textContent = 'No se pudo preparar la imagen'; }
    caja.style.transform = antes; requestAnimationFrame(() => { caja.style.transition = ''; });
    setTimeout(() => { btn.textContent = txt; }, 2600);
  });

  pintarProductos(); pintarEnvases(); todo(true); irA(1, false);
  window.abrirEstudio = abrir;
})();
