import * as THREE from 'three';
import { Font } from './vendor/FontLoader.js';
import { TextGeometry } from './vendor/TextGeometry.js';
import fontDaten from './vendor/font.js';

// Mitternacht in der Zeitzone des Geräts (Monat 0 = Januar)
const ZIEL = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

const testKnopf = document.getElementById('test');
const vollbildKnopf = document.getElementById('vollbild');
const zeitText = document.getElementById('zeit');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

const zufall = (a, b) => a + Math.random() * (b - a);
const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)];
const sanft = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- Renderer, Szene, Kamera ---------- */

let renderer;
try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (fehler) {
    ohneDreiD();
    throw fehler;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const szene = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(50, 1, 1, 4000);

const BASIS = { y: 26, z: 75, blickY: 31.5 };

// Werte, die sich alle Shader teilen: Zeit und Lichtblitz der Explosionen
const gemeinsam = {
    uZeit: { value: 0 },
    uBlitz: { value: new THREE.Color(0, 0, 0) }
};

/* ---------- Himmel, Sterne, Mond ---------- */

const himmel = new THREE.Mesh(
    new THREE.SphereGeometry(1800, 32, 24),
    new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: gemeinsam,
        vertexShader: `
            varying vec3 vRichtung;
            void main() {
                vRichtung = normalize(position);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            uniform vec3 uBlitz;
            varying vec3 vRichtung;
            void main() {
                float h = max(vRichtung.y, 0.0);
                vec3 schein = vec3(0.36, 0.19, 0.30);
                vec3 daemmer = vec3(0.10, 0.09, 0.24);
                vec3 zenit = vec3(0.018, 0.026, 0.085);
                vec3 farbe = mix(schein, daemmer, smoothstep(0.0, 0.16, h));
                farbe = mix(farbe, zenit, smoothstep(0.14, 0.65, h));
                farbe += uBlitz * (0.10 + 0.12 * (1.0 - h));
                farbe = mix(farbe, vec3(0.018, 0.024, 0.07), smoothstep(0.0, -0.06, vRichtung.y));
                gl_FragColor = vec4(farbe, 1.0);
            }`
    })
);
szene.add(himmel);

function punktWolke(positionen, farbe, groesse, deckkraft) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positionen, 3));
    const mat = new THREE.PointsMaterial({
        color: farbe, size: groesse, sizeAttenuation: false,
        transparent: true, opacity: deckkraft, depthWrite: false
    });
    const punkte = new THREE.Points(geo, mat);
    szene.add(punkte);
    return punkte;
}

for (const [anzahl, groesse, deckkraft] of [[900, 1.4, 0.55], [140, 2.6, 0.9]]) {
    const p = [];
    for (let i = 0; i < anzahl; i++) {
        const winkel = zufall(-Math.PI, Math.PI);
        const hoehe = Math.asin(zufall(0.07, 1));
        p.push(
            1600 * Math.cos(hoehe) * Math.sin(winkel),
            1600 * Math.sin(hoehe),
            -1600 * Math.cos(hoehe) * Math.cos(winkel)
        );
    }
    punktWolke(p, 0xdfe6ff, groesse * Math.min(devicePixelRatio, 2), deckkraft);
}

function verlaufTextur(stufen) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [ort, farbe] of stufen) v.addColorStop(ort, farbe);
    g.fillStyle = v;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
}

const mond = new THREE.Sprite(new THREE.SpriteMaterial({
    map: verlaufTextur([
        [0, '#fffbe9'], [0.22, '#f3ead0'], [0.235, 'rgba(200,200,235,0.22)'],
        [1, 'rgba(120,130,200,0)']
    ]),
    transparent: true, depthWrite: false
}));
mond.position.set(430, 420, -1300);
mond.scale.set(230, 230, 1);
szene.add(mond);

/* ---------- Stadt ---------- */

const fensterMaterial = (staerke) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...gemeinsam, uStaerke: { value: staerke } },
    vertexShader: `
        varying vec3 vLokal;
        varying vec3 vNormale;
        varying vec3 vMass;
        varying float vSaat;
        varying float vAbstand;
        void main() {
            vMass = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            vLokal = (position + vec3(0.5, 0.0, 0.5)) * vMass;
            vNormale = normal;
            vSaat = fract(instanceMatrix[3].x * 0.1731 + instanceMatrix[3].z * 0.0917);
            vec4 sicht = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
            vAbstand = -sicht.z;
            gl_Position = projectionMatrix * sicht;
        }`,
    fragmentShader: `
        uniform float uZeit;
        uniform float uStaerke;
        uniform vec3 uBlitz;
        varying vec3 vLokal;
        varying vec3 vNormale;
        varying vec3 vMass;
        varying float vSaat;
        varying float vAbstand;
        float wuerfel(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
            bool dach = vNormale.y > 0.5;
            bool seite = abs(vNormale.x) > 0.5;
            vec3 wand = vec3(0.030, 0.036, 0.085) * (seite ? 0.7 : 1.15);
            wand += uBlitz * (dach ? 0.22 : 0.09);
            vec3 farbe = wand;
            if (!dach) {
                vec2 uv = vec2(seite ? vLokal.z : vLokal.x, vLokal.y);
                vec2 raster = uv / vec2(2.1, 2.8);
                vec2 zelle = floor(raster);
                vec2 innen = fract(raster);
                float breite = seite ? vMass.z : vMass.x;
                bool rand = uv.x < 0.6 || uv.x > breite - 0.6 || uv.y > vMass.y - 1.0;
                float fenster = step(0.22, innen.x) * step(innen.x, 0.74) * step(0.28, innen.y) * step(innen.y, 0.72);
                // ab und zu geht irgendwo das Licht an oder aus
                float takt = floor(uZeit / 9.0 + wuerfel(zelle + vSaat) * 20.0);
                float an = step(0.68 - 0.12 * vSaat, wuerfel(zelle + vSaat * 57.0 + step(0.94, wuerfel(zelle)) * takt));
                vec3 licht = wuerfel(zelle * 1.7 + vSaat) > 0.22 ? vec3(1.0, 0.72, 0.36) : vec3(0.60, 0.79, 1.0);
                // in der Ferne wird aus einzelnen Fenstern ein gleichmäßiges Glimmen
                float fern = smoothstep(280.0, 620.0, vAbstand);
                float muster = rand ? 0.0 : fenster * an;
                farbe += licht * mix(muster * (0.45 + 0.5 * wuerfel(zelle + 3.0)), 0.07, fern);
            }
            float dunst = smoothstep(150.0, 700.0, vAbstand);
            farbe = mix(farbe, vec3(0.20, 0.12, 0.24) + uBlitz * 0.1, dunst * 0.75);
            gl_FragColor = vec4(farbe * uStaerke, 1.0);
        }`
});

const haeuser = [];
const antennen = [];
for (let z = -88; z > -520; z -= 30) {
    for (let x = -620; x < 620;) {
        const b = zufall(11, 24);
        const mitte = Math.max(0, 1 - Math.abs(x) / 200);
        const tief = -z - 88;
        // hinter der Zahl bleibt die Skyline niedrig, damit sie gut lesbar ist
        let h = zufall(8, 24) + tief * 0.035;
        if (Math.random() < 0.13) h += zufall(14, 40) * (1 - mitte * 0.7);
        const haus = { x: x + b / 2, z: z + zufall(-7, 7), b, h, t: zufall(11, 20) };
        haeuser.push(haus);
        if (h > 40 && Math.random() < 0.7) antennen.push(haus.x, h + 3, haus.z);
        x += b + zufall(1.5, 7);
    }
}

const wuerfelGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
function stadtNetz(material) {
    const netz = new THREE.InstancedMesh(wuerfelGeo, material, haeuser.length);
    const m = new THREE.Matrix4();
    haeuser.forEach((h, i) => {
        m.makeScale(h.b, h.h, h.t).setPosition(h.x, 0, h.z);
        netz.setMatrixAt(i, m);
    });
    netz.frustumCulled = false;
    szene.add(netz);
    return netz;
}
stadtNetz(fensterMaterial(1));
stadtNetz(fensterMaterial(0.55)).scale.y = -1;   // Spiegelbild im Fluss

const warnlichter = punktWolke(antennen, 0xff4a4a, 3.5 * Math.min(devicePixelRatio, 2), 1);

/* ---------- Fluss und Uferlaternen ---------- */

const wasser = new THREE.Mesh(
    new THREE.PlaneGeometry(2600, 420),
    new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: gemeinsam,
        vertexShader: `
            varying vec3 vWelt;
            void main() {
                vec4 w = modelMatrix * vec4(position, 1.0);
                vWelt = w.xyz;
                gl_Position = projectionMatrix * viewMatrix * w;
            }`,
        fragmentShader: `
            uniform float uZeit;
            uniform vec3 uBlitz;
            varying vec3 vWelt;
            void main() {
                float w = sin(vWelt.z * 1.7 + uZeit * 1.8 + sin(vWelt.x * 0.23 + uZeit * 0.6) * 2.4)
                        * sin(vWelt.z * 0.61 - uZeit * 1.1 + vWelt.x * 0.09);
                float glanz = smoothstep(-0.15, 0.55, w);
                float nah = smoothstep(-70.0, 30.0, vWelt.z);
                vec3 farbe = vec3(0.016, 0.026, 0.074) + vec3(0.03, 0.02, 0.05) * glanz * nah + uBlitz * 0.1 * glanz;
                gl_FragColor = vec4(farbe, mix(0.42 + 0.45 * nah, 0.94, glanz));
            }`
    })
);
wasser.rotation.x = -Math.PI / 2;
wasser.position.set(0, 0, 135);   // reicht vom Ufer (z = -75) nach vorne
wasser.renderOrder = 1;
szene.add(wasser);

const ufer = new THREE.Mesh(
    new THREE.BoxGeometry(2600, 1.4, 3),
    new THREE.MeshBasicMaterial({ color: 0x0b0d1f })
);
ufer.position.set(0, 0.7, -76);
szene.add(ufer);

const scheinTextur = verlaufTextur([
    [0, 'rgba(255,240,205,1)'], [0.18, 'rgba(255,190,100,0.75)'], [1, 'rgba(255,150,60,0)']
]);
const laternenMat = new THREE.SpriteMaterial({ map: scheinTextur, blending: THREE.AdditiveBlending, depthWrite: false });
const streifenMat = new THREE.SpriteMaterial({ map: scheinTextur, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 });
for (let x = -320; x <= 320; x += 17) {
    const lampe = new THREE.Sprite(laternenMat);
    lampe.position.set(x, 3.2, -74);
    lampe.scale.set(4.5, 4.5, 1);
    const streifen = new THREE.Sprite(streifenMat);
    streifen.position.set(x, -5, -73);
    streifen.scale.set(2.6, 16, 1);
    streifen.renderOrder = 2;
    szene.add(lampe, streifen);
}

/* ---------- 3D-Text ---------- */

const font = new Font(fontDaten);
const vorne = new THREE.MeshBasicMaterial({ color: 0xfff1d0 });
const seiten = new THREE.MeshPhongMaterial({ color: 0xc98a2e, emissive: 0x4a2a08, shininess: 80 });
szene.add(new THREE.AmbientLight(0x6670b0, 1.4));
const licht = new THREE.DirectionalLight(0xffd9a0, 2.4);
licht.position.set(-0.5, -0.6, 0.7);
szene.add(licht);

const zeichenCache = new Map();
function zeichen(z) {
    if (!zeichenCache.has(z)) {
        const geo = new TextGeometry(z, {
            font, size: 10, height: 2.6, curveSegments: 8,
            bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.16, bevelSegments: 3
        });
        geo.computeBoundingBox();
        const breite = (fontDaten.glyphs[z]?.ha ?? 500) * 10 / fontDaten.resolution;
        zeichenCache.set(z, { geo, breite });
    }
    return zeichenCache.get(z);
}

// Alle Ziffern bekommen gleich viel Platz, damit beim Zählen nichts wackelt
const ZIFFERNBREITE = Math.max(...'0123456789'.split('').map((z) => zeichen(z).breite));

class Zeile {
    constructor() {
        this.gruppe = new THREE.Group();
        this.netze = [];
        this.schluessel = '';
        this.breite = 0;
    }
    // teile: [[text, größe], ...] auf einer gemeinsamen Grundlinie
    setze(...teile) {
        const schluessel = JSON.stringify(teile);
        if (schluessel === this.schluessel) return;
        this.schluessel = schluessel;
        const liste = [];
        let x = 0;
        for (const [text, groesse] of teile) {
            for (const z of text) {
                if (z === ' ') { x += 3.4 * groesse; continue; }
                const { geo, breite } = zeichen(z);
                const istZiffer = z >= '0' && z <= '9';
                const platz = (istZiffer ? ZIFFERNBREITE : breite) * 1.04;
                liste.push({ geo, x: x + ((platz - breite) / 2) * groesse, groesse });
                x += platz * groesse;
            }
        }
        this.breite = x;
        while (this.netze.length < liste.length) {
            const netz = new THREE.Mesh(undefined, [vorne, seiten]);
            this.netze.push(netz);
            this.gruppe.add(netz);
        }
        this.netze.forEach((netz, i) => {
            const e = liste[i];
            netz.visible = !!e;
            if (!e) return;
            netz.geometry = e.geo;
            netz.position.set(e.x - x / 2, 0, 0);
            netz.scale.setScalar(e.groesse);
        });
    }
}

const textGruppe = new THREE.Group();
const gross = new Zeile();
const klein = new Zeile();
textGruppe.add(gross.gruppe, klein.gruppe);
szene.add(textGruppe);

// weicher Schatten hinter dem Text, damit er sich von den Fenstern abhebt
const schatten = new THREE.Sprite(new THREE.SpriteMaterial({
    map: verlaufTextur([[0, 'rgba(5,7,24,0.72)'], [0.55, 'rgba(5,7,24,0.4)'], [1, 'rgba(5,7,24,0)']]),
    transparent: true, depthWrite: false
}));
schatten.position.set(0, BASIS.blickY - 1, -9);
szene.add(schatten);

const zwei = (n) => String(n).padStart(2, '0');

function setzeText(rest, gefeiert) {
    let grundHoehe;
    let massstab = 1;
    if (gefeiert) {
        gross.setze(['2027', 1.7]);
        klein.setze(['Frohes neues Jahr!', 0.62]);
        grundHoehe = -5;
    } else if (rest <= 10000) {
        const sekunde = Math.ceil(rest / 1000);
        gross.setze([String(sekunde), 2.3]);
        klein.setze(['bis 2027', 0.5]);
        grundHoehe = -9;
        massstab = 1 + 0.16 * Math.pow((rest % 1000) / 1000, 4);   // Puls bei jeder Sekunde
    } else {
        const s = Math.floor(rest / 1000);
        const uhr = `${zwei(Math.floor(s / 3600))}:${zwei(Math.floor(s / 60) % 60)}:${zwei(s % 60)}`;
        gross.setze([uhr, 1], [',' + zwei(Math.floor(rest / 10) % 100), 0.55]);
        klein.setze(['bis 2027', 0.56]);
        grundHoehe = -3;
    }
    gross.gruppe.position.y = grundHoehe;
    gross.gruppe.scale.setScalar(massstab);
    klein.gruppe.position.y = grundHoehe - (gefeiert ? 11 : 9.5);

    // Auf schmalen Bildschirmen wird der Text verkleinert, bis er ganz hineinpasst
    const sichtbar = 2 * BASIS.z * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * kamera.aspect;
    const breit = Math.max(gross.breite, klein.breite);
    const passend = Math.min(1, (sichtbar * 0.9) / breit);
    textGruppe.scale.setScalar(passend);
    textGruppe.position.set(0, BASIS.blickY, 0);
    schatten.scale.set(breit * passend * 1.5, 46 * passend, 1);
}

/* ---------- Feuerwerk ---------- */

const MAX = 30000;
const pos = new Float32Array(MAX * 3);
const farben = new Float32Array(MAX * 3);
const helligkeit = new Float32Array(MAX);
const groessen = new Float32Array(MAX);
const funken = Array.from({ length: MAX }, () => ({ leben: 0 }));
let naechster = 0;

const funkenGeo = new THREE.BufferGeometry();
const attribut = (daten, n) => new THREE.BufferAttribute(daten, n).setUsage(THREE.DynamicDrawUsage);
funkenGeo.setAttribute('position', attribut(pos, 3));
funkenGeo.setAttribute('aFarbe', attribut(farben, 3));
funkenGeo.setAttribute('aHell', attribut(helligkeit, 1));
funkenGeo.setAttribute('aGroesse', attribut(groessen, 1));

const funkenSkala = { value: 1 };
const funkenMaterial = (staerke) => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uSkala: funkenSkala, uStaerke: { value: staerke } },
    vertexShader: `
        attribute vec3 aFarbe;
        attribute float aHell;
        attribute float aGroesse;
        uniform float uSkala;
        varying vec3 vFarbe;
        varying float vHell;
        void main() {
            vFarbe = aFarbe;
            vHell = aHell;
            vec4 sicht = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aHell > 0.0 ? max(1.5, aGroesse * uSkala / -sicht.z) : 0.0;
            gl_Position = projectionMatrix * sicht;
        }`,
    fragmentShader: `
        uniform float uStaerke;
        varying vec3 vFarbe;
        varying float vHell;
        void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            if (d > 1.0 || vHell <= 0.0) discard;
            float kern = smoothstep(0.45, 0.0, d);
            float hof = pow(1.0 - d, 2.0);
            gl_FragColor = vec4(mix(vFarbe, vec3(1.0), kern * 0.6), (kern + hof * 0.7) * vHell * uStaerke);
        }`
});
for (const [staerke, spiegel] of [[1, 1], [0.35, -1]]) {
    const punkte = new THREE.Points(funkenGeo, funkenMaterial(staerke));
    punkte.frustumCulled = false;
    punkte.scale.y = spiegel;
    punkte.renderOrder = 3;
    szene.add(punkte);
}

function funke(x, y, z, vx, vy, vz, farbe, leben, groesse, bremse = 1.8, schwere = 7, art = 0) {
    const i = naechster;
    naechster = (naechster + 1) % MAX;
    const f = funken[i];
    f.vx = vx; f.vy = vy; f.vz = vz;
    f.leben = f.dauer = leben;
    f.bremse = bremse; f.schwere = schwere; f.art = art;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    farben[i * 3] = farbe.r; farben[i * 3 + 1] = farbe.g; farben[i * 3 + 2] = farbe.b;
    groessen[i] = groesse;
    helligkeit[i] = 1;
}

const FARBEN = ['#ff4d6d', '#ffd166', '#4ee8a0', '#4db8ff', '#b97bff', '#ff8c42', '#ff6ad5']
    .map((c) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace));
const GOLD = new THREE.Color().setRGB(1, 0.68, 0.26);
const WEISS = new THREE.Color().setRGB(1, 0.95, 0.85);
const schweifFarbe = new THREE.Color();

let raketen = [];
let geplant = [];   // Raketen, die erst gleich starten: { in: Sekunden, daten }

function starte({ x, z, hoehe, dauer, art = wahl(['kugel', 'kugel', 'doppel', 'ring', 'weide', 'knister']) }) {
    const y0 = zufall(2, 14);
    const v = (2 * (hoehe - y0)) / dauer;
    const r = {
        x, y: y0, z, vx: zufall(-3, 3), vy: v, a: -v / dauer,
        rest: dauer, art, farbe: wahl(FARBEN)
    };
    raketen.push(r);
    return r;
}

function explodiere(r) {
    const { x, y, z, farbe } = r;
    const zweite = wahl(FARBEN);
    const tempo = zufall(62, 88) * (r.art === 'weide' ? 0.75 : 1);
    const anzahl = r.art === 'ring' ? 140 : 400;
    const kippX = zufall(-0.9, 0.9);
    const kippZ = zufall(-0.9, 0.9);
    for (let i = 0; i < anzahl; i++) {
        let dx, dy, dz;
        if (r.art === 'ring') {
            const w = (i / anzahl) * Math.PI * 2;
            dx = Math.cos(w);
            dz = Math.sin(w) * 0.45;
            dy = Math.sin(w) * 0.9 * Math.cos(kippX) + dx * Math.sin(kippZ) * 0.4;
        } else {
            dy = zufall(-1, 1);
            const w = zufall(0, Math.PI * 2);
            const q = Math.sqrt(1 - dy * dy);
            dx = q * Math.cos(w);
            dz = q * Math.sin(w);
        }
        let s = tempo * (r.art === 'ring' ? 1 : zufall(0.82, 1));
        let f = farbe;
        if (r.art === 'doppel' && i % 3 === 0) { s *= 0.5; f = zweite; }
        if (r.art === 'weide') {
            funke(x, y, z, dx * s, dy * s, dz * s, GOLD, zufall(2.6, 3.6), 2.1, 1.3, 9, 1);
        } else {
            funke(x, y, z, dx * s, dy * s, dz * s, f, zufall(1.5, 2.5), 3.1, 1.9, 7, r.art === 'knister' ? 2 : 3);
        }
    }
    for (let i = 0; i < 50; i++) {
        funke(x, y, z, zufall(-15, 15), zufall(-15, 15), zufall(-15, 15), WEISS, zufall(0.15, 0.5), 2.4);
    }
    const blitz = r.art === 'weide' ? GOLD : farbe;
    const b = gemeinsam.uBlitz.value;
    b.r = Math.min(0.9, b.r + blitz.r * 0.55);
    b.g = Math.min(0.9, b.g + blitz.g * 0.55);
    b.b = Math.min(0.9, b.b + blitz.b * 0.55);
}

function feuerwerkSchritt(dt) {
    geplant = geplant.filter((p) => {
        p.in -= dt;
        if (p.in > 0) return true;
        starte(p.daten);
        return false;
    });

    raketen = raketen.filter((r) => {
        r.rest -= dt;
        r.vy += r.a * dt;
        r.y += r.vy * dt;
        r.x += r.vx * dt;
        // Funkenschweif
        for (let i = 0; i < 3; i++) {
            const t = Math.random() * dt;
            funke(
                r.x - r.vx * t + zufall(-0.3, 0.3), r.y - r.vy * t, r.z,
                zufall(-3, 3), zufall(-12, -2), zufall(-3, 3),
                GOLD, zufall(0.35, 0.9), 1.3, 2, 8, 2
            );
        }
        funke(r.x, r.y, r.z, 0, 0, 0, WEISS, 0.04, 4.2, 0, 0);
        if (r.rest > 0) return true;
        explodiere(r);
        return false;
    });

    for (let i = 0; i < MAX; i++) {
        const f = funken[i];
        if (f.leben <= 0) continue;
        f.leben -= dt;
        if (f.leben <= 0) { helligkeit[i] = 0; continue; }
        const d = Math.exp(-f.bremse * dt);
        f.vx *= d;
        f.vz *= d;
        f.vy = f.vy * d - f.schwere * dt;
        pos[i * 3] += f.vx * dt;
        pos[i * 3 + 1] += f.vy * dt;
        pos[i * 3 + 2] += f.vz * dt;
        const anteil = f.leben / f.dauer;
        let h = Math.min(1, anteil * 1.8);
        if (f.art === 2 && anteil < 0.6) h *= Math.random() < 0.55 ? 1 : 0.1;
        helligkeit[i] = h;
        // Sterne ziehen einen Schweif hinter sich her, bei Weiden besonders lang
        if ((f.art === 1 || f.art === 3) && anteil > 0.25 && Math.random() < dt * 11) {
            const weide = f.art === 1;
            schweifFarbe.fromArray(farben, i * 3);
            funke(
                pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], 0, -1, 0, schweifFarbe,
                weide ? zufall(0.4, 0.9) * anteil + 0.1 : zufall(0.15, 0.4),
                weide ? 1.2 : 1.7, 1, 3, weide ? 2 : 0
            );
        }
    }
    for (const a of Object.values(funkenGeo.attributes)) a.needsUpdate = true;
}

function raeumeAuf() {
    raketen = [];
    geplant = [];
    for (const f of funken) f.leben = 0;
    helligkeit.fill(0);
}

/* ---------- Ablauf der Show und Kamera ---------- */

// modus: 'countdown' → 'test' oder 'show' → 'feier' (nach Mitternacht)
let modus = 'countdown';
let showZeit = 0;
let bisZurNaechsten = 0;
let leitRakete = null;
let gefeiert = Date.now() >= ZIEL;
if (gefeiert) modus = 'feier';

const kameraStand = { y: BASIS.y, z: BASIS.z, blickY: BASIS.blickY };
const OBEN_AB = 16;      // ab dieser Sekunde sinkt die Kamera wieder
const UNTEN_AB = 21.5;   // hier ist sie zurück beim Text
const ENDE = 28;

function starteShow(neuerModus) {
    raeumeAuf();
    modus = neuerModus;
    showZeit = 0;
    bisZurNaechsten = 3.2;
    // Die erste Rakete steigt genau hinter dem Text auf, ihr folgt die Kamera
    leitRakete = starte({ x: 0, z: -95, hoehe: 215, dauer: 4.2, art: 'weide' });
    for (const [x, warte] of [[-38, 0.25], [38, 0.4], [-72, 0.8], [72, 0.95]]) {
        geplant.push({ in: warte, daten: { x, z: -110, hoehe: zufall(160, 205), dauer: zufall(3.4, 4) } });
    }
    aktualisiereKnopf();
}

function zufallsRakete() {
    const zurueck = showZeit > OBEN_AB - 1.5 || modus === 'feier';
    const spanne = Math.min(1, kamera.aspect * 0.8);   // auf dem Handy enger zusammen
    if (zurueck) {
        // tiefer und weiter hinten, damit man sie über dem Text sieht
        starte({ x: zufall(-190, 190) * spanne, z: zufall(-260, -170), hoehe: zufall(95, 165), dauer: zufall(2, 2.8) });
    } else {
        starte({ x: zufall(-110, 110) * spanne, z: zufall(-150, -70), hoehe: zufall(190, 255), dauer: zufall(2.1, 2.9) });
    }
}

function showSchritt(dt) {
    showZeit += dt;
    bisZurNaechsten -= dt;
    if (bisZurNaechsten <= 0 && (modus === 'feier' || showZeit < ENDE - 3)) {
        zufallsRakete();
        const finale = showZeit > 11 && showZeit < 15;
        if (finale) { zufallsRakete(); zufallsRakete(); }
        bisZurNaechsten = modus === 'feier' && showZeit > ENDE ? zufall(0.5, 1.3) : zufall(0.3, 0.6);
    }
    if (showZeit >= ENDE && modus !== 'feier') {
        if (modus === 'show') modus = 'feier';
        else if (raketen.length === 0) modus = 'countdown';
        aktualisiereKnopf();
    }
}

function kameraSchritt(dt) {
    let { y, z, blickY } = BASIS;
    const fliegt = (modus !== 'countdown') && leitRakete && showZeit < UNTEN_AB;
    if (fliegt) {
        const oben = { y: 176, z: 105, blickY: 198 };
        if (leitRakete.rest > 0) {
            // der Rakete hinterher
            y = Math.max(BASIS.y, leitRakete.y - 30);
            blickY = Math.max(BASIS.blickY, leitRakete.y - 6);
            z = BASIS.z + (oben.z - BASIS.z) * Math.min(1, showZeit / 4.2);
        } else {
            const t = sanft(Math.max(0, Math.min(1, (showZeit - OBEN_AB) / (UNTEN_AB - OBEN_AB))));
            y = THREE.MathUtils.lerp(oben.y, BASIS.y, t);
            z = THREE.MathUtils.lerp(oben.z, BASIS.z, t);
            blickY = THREE.MathUtils.lerp(oben.blickY, BASIS.blickY, t);
        }
    }
    const traege = 1 - Math.exp(-dt * 7);
    kameraStand.y += (y - kameraStand.y) * traege;
    kameraStand.z += (z - kameraStand.z) * traege;
    kameraStand.blickY += (blickY - kameraStand.blickY) * traege;
}

/* ---------- Bedienung ---------- */

function aktualisiereKnopf() {
    const rest = ZIEL - Date.now();
    testKnopf.textContent =
        modus === 'test' ? 'Test beenden' :
        gefeiert ? 'Nochmal mitfliegen' : 'Raketen testen';
    // In den letzten Sekunden und während der echten Show gibt es nichts zu testen
    testKnopf.hidden = modus === 'show' || (!gefeiert && rest <= 15000);
}

testKnopf.addEventListener('click', () => {
    if (modus === 'test') {
        raeumeAuf();
        leitRakete = null;
        modus = gefeiert ? 'feier' : 'countdown';
        showZeit = ENDE;
        aktualisiereKnopf();
    } else {
        starteShow(gefeiert ? 'show' : 'test');
    }
});

if (!document.documentElement.requestFullscreen) vollbildKnopf.hidden = true;
vollbildKnopf.addEventListener('click', () => {
    const aktion = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
    aktion?.catch(() => { vollbildKnopf.hidden = true; });
});
document.addEventListener('fullscreenchange', () => {
    vollbildKnopf.textContent = document.fullscreenElement ? 'Vollbild beenden' : 'Vollbild';
});

// Maus oder Finger verschiebt den Blick leicht, so sieht man die Tiefe
const zeiger = { x: 0, y: 0, weichX: 0, weichY: 0 };
addEventListener('pointermove', (e) => {
    zeiger.x = (e.clientX / innerWidth) * 2 - 1;
    zeiger.y = (e.clientY / innerHeight) * 2 - 1;
});

function passeGroesseAn() {
    renderer.setSize(innerWidth, innerHeight, false);
    kamera.aspect = innerWidth / innerHeight;
    kamera.fov = kamera.aspect < 0.8 ? 58 : 50;
    kamera.updateProjectionMatrix();
    funkenSkala.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
}
addEventListener('resize', passeGroesseAn);
passeGroesseAn();

function ohneDreiD() {
    document.body.classList.add('ohne-3d');
    testKnopf.hidden = true;
    const zeige = () => {
        const s = Math.max(0, Math.ceil((ZIEL - Date.now()) / 1000));
        zeitText.textContent = s
            ? `Noch ${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min ${s % 60} s bis 2027`
            : 'Frohes neues Jahr 2027!';
    };
    zeige();
    setInterval(zeige, 250);
}

/* ---------- Hauptschleife ---------- */

let davor = performance.now();
let angesagt = '';

function schleife(jetzt) {
    const dt = Math.min(0.05, Math.max(0, (jetzt - davor) / 1000));
    davor = jetzt;
    gemeinsam.uZeit.value += dt;

    // Die Restzeit kommt jedes Bild neu aus der Uhr, sie kann nicht "weglaufen"
    const rest = Math.max(0, ZIEL - Date.now());
    if (!gefeiert && rest === 0) {
        gefeiert = true;
        // Wer erst viel später zum Tab zurückkommt, landet direkt bei der Feier
        if (Date.now() - ZIEL < 30000) starteShow('show');
        else { modus = 'feier'; aktualisiereKnopf(); }
    } else if (!gefeiert && rest <= 15000 && !testKnopf.hidden) {
        if (modus === 'test') { raeumeAuf(); modus = 'countdown'; }
        aktualisiereKnopf();
    }

    if (modus !== 'countdown') showSchritt(dt);
    feuerwerkSchritt(dt);
    kameraSchritt(dt);

    const b = gemeinsam.uBlitz.value;
    b.multiplyScalar(Math.exp(-dt * 3.2));

    setzeText(rest, gefeiert || modus === 'test');

    zeiger.weichX += (zeiger.x - zeiger.weichX) * (1 - Math.exp(-dt * 3));
    zeiger.weichY += (zeiger.y - zeiger.weichY) * (1 - Math.exp(-dt * 3));
    const wiegen = ruhig ? 0 : Math.sin(gemeinsam.uZeit.value * 0.23) * 3;
    kamera.position.set(zeiger.weichX * 9 + wiegen, kameraStand.y - zeiger.weichY * 3, kameraStand.z);
    kamera.lookAt(0, kameraStand.blickY, 0);

    warnlichter.visible = (gemeinsam.uZeit.value % 1.6) < 0.8;

    const ansage = gefeiert ? 'Frohes neues Jahr 2027!'
        : `Noch ${Math.floor(rest / 3600000)} Stunden ${Math.floor(rest / 60000) % 60} Minuten ${Math.floor(rest / 1000) % 60} Sekunden bis 2027`;
    if (ansage !== angesagt) zeitText.textContent = angesagt = ansage;

    renderer.render(szene, kamera);
}

aktualisiereKnopf();
if (gefeiert) {
    showZeit = ENDE;
    leitRakete = null;
}
renderer.setAnimationLoop(schleife);
