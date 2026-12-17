import React, { useEffect, useMemo } from "react";
import { AbsoluteFill, random } from "remotion";
import * as THREE from "three";
import { COR } from "../marca";
import { Palco3D } from "../motion/Palco3D";

// Radar 3D da marca (o "360"), usado na abertura (cena 1) e no fechamento (cena 17).
// Disco no plano do chão: anéis dourados finos, marcas de grau na borda, feixe lima com
// rastro (shader), pontos de dados que acendem quando o feixe passa, ondas (pulsos) que se
// expandem do centro e poeira de luz. Tudo vem das props, calculadas a partir do quadro:
// nenhuma animação interna. Geometria enxuta (poucas chamadas de desenho).

export const RAIO = 6;
const ANEIS = [1.2, 2.4, 3.6, 4.8, RAIO];
const TOTAL_PONTOS = 46;
const TOTAL_POEIRA = 240;
const TOTAL_MARCAS = 120;
const VOLTA = Math.PI * 2;

// Pontos de dados no disco (ângulo, raio), determinísticos
const PONTOS = Array.from({ length: TOTAL_PONTOS }, (_, i) => {
  const r = (k: string) => random(`radar-ponto-${i}-${k}`);
  return {
    angulo: r("a") * VOLTA,
    raio: 0.7 + Math.sqrt(r("r")) * (RAIO - 1.0),
    forca: 0.55 + r("f") * 0.45,
  };
});

// Poeira de luz em volta e acima do disco
const POEIRA = (() => {
  const pos = new Float32Array(TOTAL_POEIRA * 3);
  for (let i = 0; i < TOTAL_POEIRA; i++) {
    const r = (k: string) => random(`radar-poeira-${i}-${k}`);
    pos[i * 3] = (r("x") - 0.5) * 34;
    pos[i * 3 + 1] = -1 + r("y") * 16;
    pos[i * 3 + 2] = 8 - r("z") * 40;
  }
  return pos;
})();

// Soma de luz pura sobre o canvas transparente: a cor soma e o alfa do destino não muda
// (com o aditivo padrão, cores escuras escureciam o fundo CSS atrás do canvas)
const ADITIVO = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
  fog: false,
} as const;

// Ângulo em [0, 2π)
const mod = (a: number) => ((a % VOLTA) + VOLTA) % VOLTA;

// Textura de brilho redondo (pontos e poeira)
const criarBrilho = () => {
  const tela = document.createElement("canvas");
  tela.width = 64;
  tela.height = 64;
  const ctx = tela.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,255,255,0.9)");
    g.addColorStop(0.45, "rgba(255,255,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const textura = new THREE.CanvasTexture(tela);
  textura.needsUpdate = true;
  return textura;
};

const VERTEX = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Feixe: setor com rastro que decai atrás da borda de ataque (giro horário)
const FRAG_FEIXE = /* glsl */ `
  uniform float uAng;
  uniform float uOpacidade;
  uniform float uRaio;
  uniform vec3 uCor;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float a = atan(vPos.y, vPos.x);
    float d = mod(a - uAng, 6.2831853);
    float rastro = exp(-d * 2.4);
    float borda = smoothstep(uRaio, uRaio * 0.97, r);
    float centro = smoothstep(0.0, 0.5, r);
    float alfa = rastro * borda * centro * uOpacidade * (0.35 + 0.65 * r / uRaio);
    gl_FragColor = vec4(uCor, alfa);
  }
`;

// Base do disco: brilho navy suave que some na borda
const FRAG_BASE = /* glsl */ `
  uniform float uOpacidade;
  uniform float uRaio;
  varying vec2 vPos;
  void main() {
    float r = length(vPos) / uRaio;
    float alfa = (0.30 * (1.0 - r) + 0.06) * smoothstep(1.0, 0.95, r) * uOpacidade;
    vec3 cor = mix(vec3(0.30, 0.36, 0.50), vec3(0.12, 0.18, 0.32), r);
    gl_FragColor = vec4(cor, alfa);
  }
`;

export type EstadoRadar = {
  camera: [number, number, number];
  alvo: [number, number, number];
  fov?: number;
  revela: number; // 0..1: anéis surgem do centro para fora
  angulo: number; // radianos: borda de ataque do feixe
  feixe: number; // 0..1: opacidade do feixe
  pulsos?: number[]; // progresso 0..1 de cada onda (até 4) que se expande do centro
  brilho?: number; // 0..1: realce geral (anéis e pontos)
};

const ConteudoRadar: React.FC<EstadoRadar> = ({ revela, angulo, feixe, pulsos = [], brilho = 0 }) => {
  const r = useMemo(() => {
    const brilhoTex = criarBrilho();
    const ouro = new THREE.Color(COR.douradoClaro);
    const lima = new THREE.Color(COR.lima);
    const geoAnel = ANEIS.map((raio, i) => new THREE.TorusGeometry(raio, i === ANEIS.length - 1 ? 0.026 : 0.014, 3, 180));
    const matAnel = ANEIS.map(
      () => new THREE.MeshBasicMaterial({ color: ouro, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
    );
    const aneis = geoAnel.map((g, i) => new THREE.Mesh(g, matAnel[i]));

    // Marcas de grau na borda e retícula (linhas de 1 px)
    const marcas: number[] = [];
    for (let i = 0; i < TOTAL_MARCAS; i++) {
      const a = (i / TOTAL_MARCAS) * VOLTA;
      const longa = i % 10 === 0;
      const r0 = RAIO + 0.14;
      const r1 = RAIO + (longa ? 0.55 : 0.3);
      marcas.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0);
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      marcas.push(Math.cos(a) * RAIO, Math.sin(a) * RAIO, 0, -Math.cos(a) * RAIO, -Math.sin(a) * RAIO, 0);
    }
    const geoMarcas = new THREE.BufferGeometry();
    geoMarcas.setAttribute("position", new THREE.Float32BufferAttribute(marcas, 3));
    const matMarcas = new THREE.LineBasicMaterial({ color: ouro, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const linhas = new THREE.LineSegments(geoMarcas, matMarcas);

    // Feixe e base
    const geoDisco = new THREE.CircleGeometry(RAIO, 120);
    const matFeixe = new THREE.ShaderMaterial({
      uniforms: {
        uAng: { value: 0 },
        uOpacidade: { value: 0 },
        uRaio: { value: RAIO },
        uCor: { value: new THREE.Vector3(lima.r, lima.g, lima.b) },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAG_FEIXE,
      transparent: true,
      depthWrite: false,
      ...ADITIVO,
    });
    const matBase = new THREE.ShaderMaterial({
      uniforms: { uOpacidade: { value: 0 }, uRaio: { value: RAIO } },
      vertexShader: VERTEX,
      fragmentShader: FRAG_BASE,
      transparent: true,
      depthWrite: false,
    });
    const discoFeixe = new THREE.Mesh(geoDisco, matFeixe);
    discoFeixe.position.z = 0.01;
    const discoBase = new THREE.Mesh(geoDisco, matBase);
    discoBase.position.z = -0.01;

    // Borda de ataque do feixe: lâmina fina e brilhante
    const geoLamina = new THREE.PlaneGeometry(RAIO, 0.04);
    geoLamina.translate(RAIO / 2, 0, 0.02);
    const matLamina = new THREE.MeshBasicMaterial({
      color: lima,
      transparent: true,
      opacity: 0,
      toneMapped: false,
      depthWrite: false,
      ...ADITIVO,
    });
    const lamina = new THREE.Mesh(geoLamina, matLamina);

    // Pontos de dados (uma chamada de desenho, cor por vértice)
    const posPontos = new Float32Array(TOTAL_PONTOS * 3);
    PONTOS.forEach((p, i) => {
      posPontos[i * 3] = Math.cos(p.angulo) * p.raio;
      posPontos[i * 3 + 1] = Math.sin(p.angulo) * p.raio;
      posPontos[i * 3 + 2] = 0.05;
    });
    const geoPontos = new THREE.BufferGeometry();
    geoPontos.setAttribute("position", new THREE.BufferAttribute(posPontos, 3));
    const corPontos = new THREE.BufferAttribute(new Float32Array(TOTAL_PONTOS * 3), 3);
    geoPontos.setAttribute("color", corPontos);
    const matPontos = new THREE.PointsMaterial({
      size: 0.7,
      map: brilhoTex,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      ...ADITIVO,
      toneMapped: false,
    });
    const pontos = new THREE.Points(geoPontos, matPontos);

    // Poeira
    const geoPoeira = new THREE.BufferGeometry();
    geoPoeira.setAttribute("position", new THREE.BufferAttribute(POEIRA, 3));
    const matPoeira = new THREE.PointsMaterial({
      size: 0.11,
      map: brilhoTex,
      color: new THREE.Color("#DCE4F2"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      ...ADITIVO,
      toneMapped: false,
    });
    const poeira = new THREE.Points(geoPoeira, matPoeira);

    // Ondas (pulsos): anéis lima que se expandem
    const geoPulso = new THREE.TorusGeometry(1, 0.035, 3, 160);
    const matPulsos = [0, 1, 2, 3].map(
      () =>
        new THREE.MeshBasicMaterial({
          color: lima,
          transparent: true,
          opacity: 0,
          toneMapped: false,
          depthWrite: false,
          ...ADITIVO,
        }),
    );
    const pulsosMesh = matPulsos.map((m) => new THREE.Mesh(geoPulso, m));

    const grupo = new THREE.Group();
    grupo.rotation.x = -Math.PI / 2;
    [discoBase, ...aneis, linhas, discoFeixe, lamina, pontos, ...pulsosMesh].forEach((o) => grupo.add(o));

    return {
      brilhoTex,
      geos: [...geoAnel, geoMarcas, geoDisco, geoLamina, geoPontos, geoPoeira, geoPulso],
      mats: [...matAnel, matMarcas, matFeixe, matBase, matLamina, matPontos, matPoeira, ...matPulsos],
      matAnel,
      aneis,
      matMarcas,
      matFeixe,
      matBase,
      lamina,
      matLamina,
      corPontos,
      matPoeira,
      pulsosMesh,
      matPulsos,
      grupo,
      poeira,
      lima,
      ouro,
    };
  }, []);

  useEffect(
    () => () => {
      r.geos.forEach((g) => g.dispose());
      r.mats.forEach((m) => m.dispose());
      r.brilhoTex.dispose();
    },
    [r],
  );

  // Anéis surgem do centro para fora, crescendo um pouco
  ANEIS.forEach((_, i) => {
    const t = Math.min(1, Math.max(0, revela * 1.7 - i * 0.16));
    const e = 1 - Math.pow(1 - t, 3);
    r.matAnel[i].opacity = Math.min(1, e * (i === ANEIS.length - 1 ? 0.9 : 0.55) * (1 + 0.6 * brilho));
    const s = 0.82 + 0.18 * e;
    r.aneis[i].scale.set(s, s, s);
  });
  r.matMarcas.opacity = Math.min(1, Math.max(0, revela * 1.4 - 0.4)) * 0.45;
  r.matBase.uniforms.uOpacidade.value = revela;
  r.matFeixe.uniforms.uAng.value = angulo;
  r.matFeixe.uniforms.uOpacidade.value = feixe * 0.7;
  r.lamina.rotation.z = angulo;
  r.matLamina.opacity = feixe;
  r.matPoeira.opacity = Math.min(1, revela * 1.3) * 0.6;

  // Pontos: base fraca + brilho que decai depois da passagem do feixe
  PONTOS.forEach((p, i) => {
    const desde = mod(p.angulo - angulo);
    const aceso = Math.exp(-desde * 1.4) * feixe;
    const nasce = Math.min(1, Math.max(0, revela * 1.6 - p.raio / RAIO));
    const k = (0.16 + aceso * p.forca * (1.2 + brilho)) * nasce;
    const m = Math.min(1, aceso * 1.4);
    r.corPontos.setXYZ(
      i,
      (r.ouro.r * (1 - m) + (r.lima.r * 0.8 + 0.2) * m) * k,
      (r.ouro.g * (1 - m) + (r.lima.g * 0.8 + 0.2) * m) * k,
      (r.ouro.b * (1 - m) + (r.lima.b * 0.8 + 0.2) * m) * k,
    );
  });
  r.corPontos.needsUpdate = true;

  // Ondas
  r.pulsosMesh.forEach((m, i) => {
    const t = pulsos[i];
    if (t === undefined || t <= 0 || t >= 1) {
      m.visible = false;
      return;
    }
    m.visible = true;
    const e = 1 - Math.pow(1 - t, 2.2);
    const s = 0.2 + e * (RAIO + 0.8);
    m.scale.set(s, s, 1);
    r.matPulsos[i].opacity = Math.sin(Math.min(1, t * 6) * Math.PI * 0.5) * (1 - t);
  });

  return (
    <>
      <fog attach="fog" args={[COR.navyProfundo, 14, 44]} />
      <primitive object={r.grupo} />
      <primitive object={r.poeira} />
    </>
  );
};

export const Radar3D: React.FC<EstadoRadar> = (props) => (
  <Palco3D camera={{ posicao: props.camera, alvo: props.alvo, fov: props.fov ?? 40 }}>
    <ConteudoRadar {...props} />
  </Palco3D>
);

// Fundo navy profundo do espaço do radar (sem grade nem radar CSS)
export const FundoRadar: React.FC<{ centroY?: number }> = ({ centroY = 64 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 85% 70% at 50% ${centroY}%, #20345C 0%, ${COR.navy} 30%, ${COR.navyProfundo} 62%, #050B1E 100%)`,
    }}
  />
);

// Clarão suave (branco e dourado) do centro, pico em opacidade 1
export const Clarao: React.FC<{ opacidade: number; centroY?: number }> = ({ opacidade, centroY = 55 }) =>
  opacidade <= 0.001 ? null : (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: opacidade,
        background: `radial-gradient(ellipse 110% 80% at 50% ${centroY}%, rgba(255,255,255,1) 0%, rgba(250,246,232,0.96) 32%, rgba(201,183,126,0.75) 64%, rgba(26,42,74,0.6) 100%)`,
      }}
    />
  );

// Marca animada: o arco desenha da esquerda, as duas hastes sobem (mesmo SVG do Logo)
export const LogoAnimado: React.FC<{ f: number; ini: number; tamanho: number; cor?: string; acento?: string }> = ({
  f,
  ini,
  tamanho,
  cor = COR.tinta,
  acento = COR.douradoClaro,
}) => {
  const e = (a: number, d: number) => {
    const t = Math.min(1, Math.max(0, (f - ini - a) / d));
    return 1 - Math.pow(1 - t, 4);
  };
  const arco = e(0, 22);
  const h1 = e(6, 18);
  const h2 = e(12, 18);
  return (
    <svg viewBox="0 0 280 300" width={(tamanho * 280) / 300} height={tamanho} style={{ flex: "none", overflow: "visible" }}>
      <defs>
        <clipPath id={`arco-${ini}`}>
          <rect x={-10} y={-10} width={300 * arco} height={320} />
        </clipPath>
      </defs>
      <path
        d="M0 0H150C230 0 280 50 280 125C280 190 240 235 180 248L170 207C215 197 235 165 235 125C235 80 205 45 150 45H0Z"
        fill={cor}
        clipPath={`url(#arco-${ini})`}
      />
      <rect x="13" y={130 + 170 * (1 - h1)} width="39" height={170 * h1} fill={cor} />
      <rect x="110" y={98 + 172 * (1 - h2)} width="30" height={172 * h2} fill={acento} />
    </svg>
  );
};
