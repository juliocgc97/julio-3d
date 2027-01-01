import * as T from "three";
import { DISENOS, PASOS } from "./disenos.js";

const $ = (i) => document.getElementById(i), quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lienzo = $("lienzo"), escenaCaja = $("escena"), raiz = document.documentElement.style;
let d = null, turno = 0;

// ---------- Textos ----------
const hijo = (padre, etiqueta, texto) => { const e = document.createElement(etiqueta); if (texto) e.textContent = texto; padre.append(e); return e; };
PASOS.forEach(([a, b]) => { const li = hijo($("pasos"), "li"); hijo(li, "b", a); hijo(li, "span", b); });
DISENOS.forEach((x) => { const b = hijo($("bobinas"), "button"); b.type = "button"; b.dataset.id = x.id; b.setAttribute("aria-label", x.titulo); b.style.setProperty("--c", x.bobina); hijo(b, "span"); b.onclick = () => elegir(x); });

const mezcla = (a, b, k) => "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString();
function sala(noche) {
  const c = noche ? mezcla(d.sala, "#05060a", .8) : d.sala, t = noche ? "#fff3e4" : d.tinta;
  raiz.setProperty("--sala", c); raiz.setProperty("--tinta", t); document.body.style.cssText = `--sala:${c};--tinta:${t}`;
  document.querySelector("meta[name=theme-color]").content = c;
}
function textos() {
  $("nombre").textContent = d.nombre; $("nombre").style.setProperty("--letras", d.nombre.length); $("frase").textContent = d.frase; $("titulo").textContent = d.titulo;
  $("pedir").href = "https://wa.me/34614750523?text=" + encodeURIComponent(`Hola Julio, me interesa el diseño «${d.nombre}»`);
  $("datos").replaceChildren(...d.datos.map(([a, b]) => { const g = document.createElement("div"); hijo(g, "dt", a); hijo(g, "dd", b); return g; }));
  $("aviso").textContent = d.real ? "La foto es de la pieza impresa." : "Lo que ves sale del mismo diseño que se imprime, en una versión ligera para la web. Es una simulación: la luz y el color pueden variar en la pieza real.";
  document.querySelectorAll("#bobinas button").forEach((b) => b.setAttribute("aria-current", b.dataset.id === d.id));
  $("luz").hidden = !d.luz; $("rotulo").hidden = !d.rotulo; $("frase").hidden = !!d.rotulo; $("negocio").value = "";
  $("tonos").replaceChildren(...(d.tonos?.lista || []).map((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.setProperty("--c", c); b.setAttribute("aria-label", "Color " + (i + 1)); b.setAttribute("aria-pressed", i === 0);
    b.onclick = () => { d.tonos.partes.forEach((p) => mats[p]?.color.set(c)); [...$("tonos").children].forEach((o) => o.setAttribute("aria-pressed", o === b)); }; return b; }));
}

// ---------- Escena ----------
let pinta = null;
try { pinta = new T.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true }); } catch { lienzo.hidden = true; }
const mundo = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60), cama = new T.Group(), reloj = new T.Clock();
const conjunto = new T.Group(); let movil, compara = 0, quiereTamano = false, mm = 1, rotulo = null, girado = false;
const corte = new T.Plane(new T.Vector3(0, -1, 0), 0), mats = {};
let pieza = null, luzPunto, principal, relleno, boquilla, foto = null, encendida = 0, quiereLuz = false, imprime = 1, alto = 2, radio = 1, ancho = 2, giro = 0, inercia = 0, arrastra = null, visible = true;

function montar() {
  pinta.setPixelRatio(Math.min(devicePixelRatio, 2)); pinta.localClippingEnabled = true; pinta.shadowMap.enabled = true; pinta.shadowMap.type = T.PCFSoftShadowMap;
  pinta.toneMapping = T.ACESFilmicToneMapping; pinta.toneMappingExposure = 1.05;
  // estudio: una caja con tres paneles de luz, para que el plástico tenga reflejos
  const plato = new T.Scene(), panel = (x, y, z, a, b, f) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(f, f, f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); plato.add(m); };
  plato.background = new T.Color(.23, .23, .25); panel(-5, 4, 4, 4, 5, 5); panel(5, 2, 2, 2, 6, 2.2); panel(0, 6, -3, 7, 2, 3.5);
  const pm = new T.PMREMGenerator(pinta); mundo.environment = pm.fromScene(plato, .03).texture; mundo.environmentIntensity = .62;
  principal = new T.DirectionalLight("#fff6ea", 2.1); principal.position.set(-3.2, 5.5, 4); principal.castShadow = true; principal.shadow.mapSize.set(1536, 1536); principal.shadow.radius = 5; principal.shadow.bias = -.0006; principal.shadow.normalBias = .02;
  Object.assign(principal.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -2.6, near: 1, far: 14 });
  relleno = new T.DirectionalLight("#dfe8ff", .5); relleno.position.set(4, 2, 2);
  luzPunto = new T.PointLight("#ffb060", 0, 7, 1.6); mundo.add(principal, relleno, cama); cama.add(conjunto);
  // un móvil corriente (71,5 × 147 × 8 mm) para entender el tamaño
  const q = new T.Shape(), mx = 35.75, my = 147, mr = 9; q.moveTo(-mx + mr, 0); q.lineTo(mx - mr, 0); q.quadraticCurveTo(mx, 0, mx, mr); q.lineTo(mx, my - mr); q.quadraticCurveTo(mx, my, mx - mr, my); q.lineTo(-mx + mr, my); q.quadraticCurveTo(-mx, my, -mx, my - mr); q.lineTo(-mx, mr); q.quadraticCurveTo(-mx, 0, -mx + mr, 0);
  movil = new T.Group(); const cuerpo = new T.Mesh(new T.ExtrudeGeometry(q, { depth: 7, bevelSize: .6, bevelThickness: .6, bevelSegments: 2 }), new T.MeshStandardMaterial({ color: "#c9ccd2", roughness: .3, metalness: .5 })), cristal = new T.Mesh(new T.ShapeGeometry(q), new T.MeshStandardMaterial({ color: "#0c0d10", roughness: .12 }));
  cuerpo.position.z = -4; cristal.position.set(0, 2.9, 3.8); cristal.scale.set(.94, .96, 1); cuerpo.castShadow = true; movil.add(cuerpo, cristal); movil.visible = false; conjunto.add(movil, luzPunto);
  // la cama de la impresora: chapa con textura y su cuadrícula
  const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d"); g.fillStyle = "#34363c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26000; i++) { const v = 34 + Math.random() * 46; g.fillStyle = `rgba(${v},${v},${v + 5},.5)`; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
  g.strokeStyle = "rgba(255,255,255,.13)"; g.lineWidth = 2; for (let i = 1; i < 10; i++) { const p = i * 102.4; g.beginPath(); g.moveTo(p, 40); g.lineTo(p, 984); g.moveTo(40, p); g.lineTo(984, p); g.stroke(); }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; tx.repeat.set(1 / 3, 1 / 3); tx.offset.set(.5, .5);
  const L = 1.28, r = .18, f = new T.Shape(); f.moveTo(-L + r, -L); f.lineTo(L - r, -L); f.quadraticCurveTo(L, -L, L, -L + r); f.lineTo(L, L - r); f.quadraticCurveTo(L, L, L - r, L); f.lineTo(-L + r, L); f.quadraticCurveTo(-L, L, -L, L - r); f.lineTo(-L, -L + r); f.quadraticCurveTo(-L, -L, -L + r, -L);
  const chapa = new T.Mesh(new T.ExtrudeGeometry(f, { depth: .05, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 }), new T.MeshStandardMaterial({ map: tx, roughness: .62, metalness: .25 }));
  chapa.rotation.x = -Math.PI / 2; chapa.position.y = -.063; chapa.receiveShadow = true; cama.add(chapa);
  // boquilla
  const laton = new T.MeshStandardMaterial({ color: "#d9a441", metalness: .9, roughness: .3 }), bloque = new T.MeshStandardMaterial({ color: "#2b2d33", roughness: .5 });
  boquilla = new T.Group(); const punta = new T.Mesh(new T.ConeGeometry(.075, .13, 20), laton); punta.rotation.x = Math.PI; punta.position.y = .065; const cab = new T.Mesh(new T.BoxGeometry(.3, .24, .26), bloque); cab.position.y = .25; boquilla.add(punta, cab); boquilla.visible = false; mundo.add(boquilla);
  new ResizeObserver(medir).observe(escenaCaja); medir();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(escenaCaja);
  lienzo.addEventListener("pointerdown", (e) => { arrastra = e.clientX; inercia = 0; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener("pointermove", (e) => { if (arrastra === null) return; const dx = (e.clientX - arrastra) * .0095; giro += dx; inercia = dx * 55; arrastra = e.clientX; if (!girado && Math.abs(dx) > .005) { girado = true; $("pista").hidden = true; } });
  ["pointerup", "pointercancel"].forEach((n) => lienzo.addEventListener(n, () => { arrastra = null; }));
  pinta.setAnimationLoop(cuadro);
}
function medir() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight; pinta.setSize(w, h, false); cam.aspect = w / h;
  const a = w / h, dist = Math.max(8.6, 5.05 / a);
  cam.position.set(0, .8 + dist * .33, dist); cam.lookAt(0, a < .9 ? 1.0 : .86, 0); cam.updateProjectionMatrix();
}

const guardadas = {}, indice = fetch("piezas/piezas.json").then((r) => r.json());
async function traer(x) {
  if (guardadas[x.id]) return guardadas[x.id];
  const [ficha, datos] = await Promise.all([indice.then((i) => i[x.id]), fetch(`piezas/${x.id}.bin`).then((r) => { if (!r.ok) throw new Error("no llega la pieza"); return r.arrayBuffer(); })]);
  return guardadas[x.id] = { ficha, partes: ficha.partes.map((p) => {
    const g = new T.BufferGeometry(), a = p.desde, b = a + p.vertices * 8, c = b + p.vertices * 4;
    g.setAttribute("position", new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int16Array(datos, a, p.vertices * 4), 4), 3, 0, true));
    g.setAttribute("normal", new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(datos, b, p.vertices * 4), 4), 3, 0, true));
    g.setIndex(new T.BufferAttribute(new (p.ancho === 4 ? Uint32Array : Uint16Array)(datos, c, p.indices), 1)); g.computeBoundingBox(); return { nombre: p.nombre, g };
  }) };
}
function vestir({ ficha, partes }) {
  if (pieza) { conjunto.remove(pieza); pieza.traverse((o) => o.material?.dispose()); }
  Object.keys(mats).forEach((k) => delete mats[k]); pieza = new T.Group(); foto = null;
  const caja = new T.Box3(); partes.forEach((p) => caja.union(p.g.boundingBox));
  const t = caja.getSize(new T.Vector3()), s = Math.min(1.95 / t.y, 2.6 / Math.hypot(t.x, t.z), 2.3 / Math.max(t.x, t.z)); alto = t.y * s; radio = Math.max(t.x, t.z) * s / 2;
  for (const p of partes) {
    const m = mats[p.nombre] = new T.MeshStandardMaterial({ color: d.colores[p.nombre] || "#ddd", roughness: d.brillo || .55, side: T.DoubleSide, clippingPlanes: [corte], clipShadows: true });
    if (d.luz?.parte === p.nombre) { m.emissive.set(d.luz.tono); m.emissiveIntensity = 0;   // más luz abajo, junto al LED, y menos en las puntas
      m.onBeforeCompile = (q) => { q.uniforms.uAlto = { value: 1 }; q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvH = position.y / ${(t.y || 1).toFixed(4)};`);
        q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= mix(1.0, .16, smoothstep(.12, 1.0, vH));"); }; }
    const o = new T.Mesh(p.g, m); o.castShadow = o.receiveShadow = true; pieza.add(o);
  }
  if (d.luz?.foto) {
    const im = new T.TextureLoader().load("piezas/foto.jpg"); im.colorSpace = T.SRGBColorSpace; im.anisotropy = 8; const e = 1 / ficha.medio;
    foto = new T.MeshStandardMaterial({ color: "#e9e4da", roughness: .7, emissive: d.luz.tono, emissiveMap: im, emissiveIntensity: 0, bumpMap: im, bumpScale: -1.2, clippingPlanes: [corte] });
    const o = new T.Mesh(new T.PlaneGeometry(120 * e, 150 * e), foto); o.position.set(0, 82 * e, caja.max.z - 4.2 * e); pieza.add(o);
  }
  if (ficha.rotulo) {                                            // el nombre del negocio, pintado sobre la placa
    const r = ficha.rotulo, c = document.createElement("canvas"); c.width = 1024; c.height = 192; const im = new T.CanvasTexture(c); im.colorSpace = T.SRGBColorSpace; im.anisotropy = 8;
    const m = new T.MeshStandardMaterial({ map: im, transparent: true, roughness: .55, clippingPlanes: [corte] }), o = new T.Mesh(new T.PlaneGeometry(r.ancho, r.alto), m);
    o.position.set(...r.centro); o.rotation.x = -r.inclina * Math.PI / 180; pieza.add(o);
    rotulo = (t) => { const g = c.getContext("2d"); g.clearRect(0, 0, 1024, 192); g.fillStyle = "#d08a3e"; g.textAlign = "center"; g.textBaseline = "middle"; let n = 112; do { g.font = `${n}px Young, serif`; n -= 4; } while (g.measureText(t).width > 1000 && n > 30); g.fillText(t, 512, 100); im.needsUpdate = true; };
    document.fonts.load("100px Young").finally(() => { if (d.rotulo) rotulo?.($("negocio").value.trim() || d.rotulo); });
  } else rotulo = null;
  mm = s / ficha.medio; ancho = t.x * s; pieza.scale.setScalar(s); conjunto.add(pieza);
  luzPunto.position.set(...(d.luz?.punto ? d.luz.punto.map((v, i) => i === 1 ? v * alto : v) : d.luz?.foto ? [0, alto * .5, .75] : [0, alto * .3, 0]));
}

async function elegir(x, primera) {
  const mio = ++turno; d = x; quiereLuz = false; sala(false); textos(); boton(); if (!primera) history.replaceState(null, "", "#" + x.id);
  if (!pinta) return respaldo();
  try { const q = await traer(x); if (mio !== turno) return; vestir(q); lienzo.hidden = false; $("respaldo").hidden = true; $("tamano").hidden = false; } catch { if (mio === turno) respaldo(); return; }
  tamano(false); compara = 0; giro = x.giro || 0; inercia = 0; encendida = 0; imprime = quieto ? 1 : 0; if (quieto) terminar();
}
function respaldo() { lienzo.hidden = true; const r = $("respaldo"); r.src = `imagenes/${d.id}.jpg`; r.alt = d.titulo; r.hidden = false; $("luz").hidden = $("tamano").hidden = $("pista").hidden = $("rotulo").hidden = true; $("frase").hidden = false; $("tonos").replaceChildren(); }
function terminar() { imprime = 1; $("pista").hidden = girado; boquilla.visible = false; if (d.luz) encender(true); }
function encender(si) { quiereLuz = si; sala(si); boton(); }
function tamano(si) { quiereTamano = si; $("tamano").setAttribute("aria-pressed", si); if (si) { giro = 0; inercia = 0; } }
$("tamano").onclick = () => { if (imprime < 1) terminar(); tamano(!quiereTamano); };
$("negocio").oninput = () => rotulo?.($("negocio").value.trim() || d.rotulo);
function boton() { $("luz").textContent = quiereLuz ? "Apagar" : "Encender"; $("luz").setAttribute("aria-pressed", quiereLuz); }
$("luz").onclick = () => { if (imprime < 1) terminar(); else encender(!quiereLuz); };

const CAPAS = 64; let t0 = 0;
function cuadro() {
  const dt = Math.min(reloj.getDelta(), .05); if (!visible || !pieza || document.hidden) return; t0 += dt;
  if (imprime < 1) {                                            // la pieza crece por capas mientras la boquilla la recorre
    imprime = Math.min(1, imprime + dt / 2.7); const capa = Math.ceil(imprime * CAPAS) / CAPAS, y = capa * (alto + .01), a = t0 * 15, r = radio * (.45 + .3 * Math.sin(t0 * 5.3));
    corte.constant = y; boquilla.visible = true; boquilla.position.set(Math.cos(a) * r, y, Math.sin(a) * r * .7); if (imprime === 1) terminar();
  } else corte.constant = alto + 1;
  encendida += ((quiereLuz ? 1 : 0) - encendida) * (1 - Math.exp(-dt * 4.5));
  if (arrastra === null) { inercia *= Math.exp(-dt * 2.6); giro += inercia * dt; if (!quieto && !d.vaiven && !quiereTamano) giro += dt * .32; }
  cama.rotation.y = giro + (d.vaiven && !quieto && !quiereTamano ? Math.sin(t0 * .55) * .5 : 0);
  compara += ((quiereTamano ? 1 : 0) - compara) * (quieto ? 1 : 1 - Math.exp(-dt * 6));
  const mw = 71.5 * mm, total = ancho + 14 * mm + mw, cabe = Math.min(1, 2.3 / total, 1.95 / Math.max(alto, 147 * mm));
  conjunto.scale.setScalar(1 + (cabe - 1) * compara); pieza.position.x = luzPunto.position.x = (total - ancho) / 2 * compara; movil.visible = compara > .03; movil.position.x = (mw - total) / 2 * compara; movil.scale.setScalar(mm * Math.max(.01, compara));
  const k = encendida; principal.intensity = 2.1 - 1.85 * k; relleno.intensity = .5 - .38 * k; mundo.environmentIntensity = .62 - .42 * k;
  if (d.luz) { luzPunto.color.set(d.luz.tono); luzPunto.intensity = k * (d.luz.punto ? 5 : 2.2); if (mats[d.luz.parte]) mats[d.luz.parte].emissiveIntensity = k * d.luz.fuerza; if (foto) { foto.emissiveIntensity = k * d.luz.fuerza; foto.color.setScalar(.82 - .74 * k); } } else luzPunto.intensity = 0;
  pinta.render(mundo, cam);
}

if (pinta) montar();
const deInicio = () => DISENOS.find((x) => x.id === location.hash.slice(1)) || DISENOS[0];
elegir(deInicio(), true); addEventListener("hashchange", () => elegir(deInicio(), true));
