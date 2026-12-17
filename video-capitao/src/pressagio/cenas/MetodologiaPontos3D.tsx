import React, { useLayoutEffect, useMemo } from "react";
import { interpolate, random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { clamp, COR, EASE } from "../marca";
import { Palco3D } from "../motion/Palco3D";

// Nuvem de 1.000 pontos (instanced) da cena 11: dispersos no espaço, formam uma esfera (a amostra
// de 1.000 entrevistas) e se dividem em 4 grupos de cotas. Cada quadrante da esfera vira um grupo,
// então a divisão parece a esfera se abrindo. Tudo vem do quadro (props), nada de useFrame.

export const N = 1000;
const CAMERA_Z = 20;
const FOV = 40;

// Unidades do mundo por pixel no plano z = 0 (câmera em z = 20 olhando a origem)
export const unidadePorPx = (altura: number) => (2 * CAMERA_Z * Math.tan(((FOV / 2) * Math.PI) / 180)) / altura;

const fib = (k: number, n: number): [number, number, number] => {
  const y = 1 - (2 * (k + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const th = k * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(th) * r, y, Math.sin(th) * r];
};

// Pré-cálculo determinístico: ponto na esfera, grupo (quadrante), ponto no grupo, dispersão
const PONTOS = (() => {
  const base = Array.from({ length: N }, (_, i) => fib(i, N));
  const grupo = base.map(([x, y]) => (x < 0 ? 0 : 1) + (y > 0 ? 0 : 2));
  const total = [0, 0, 0, 0];
  grupo.forEach((g) => total[g]++);
  const visto = [0, 0, 0, 0];
  return base.map((esfera, i) => {
    const g = grupo[i];
    const k = visto[g]++;
    return {
      esfera,
      g,
      noGrupo: fib(k, total[g]),
      solto: [random(`mp-x-${i}`) * 2 - 1, random(`mp-y-${i}`) * 2 - 1, -14 + random(`mp-z-${i}`) * 18] as [number, number, number],
      atraso: random(`mp-a-${i}`),
      tom: random(`mp-t-${i}`),
    };
  });
})();

type V2 = { x: number; y: number };
export type EstadoPontos = {
  f: number;
  esfera: { centro: V2; raio: number }; // em px da tela
  grupos: { centro: V2; raio: number }[];
  forma: number; // quadro em que os pontos começam a formar a esfera
  divide: number[]; // quadro em que cada grupo se separa
  margem: number; // quadro em que a casca de margem aparece
};

const gira = (p: [number, number, number], a: number): [number, number, number] => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};

// Soltos no palco escuro: dourado claro. Pousados no painel branco: navy (frente) a
// azul acinzentado (fundo), com alguns pontos em dourado escuro.
const OURO = new THREE.Color(COR.douradoClaro);
const NAVY = new THREE.Color(COR.navy);
const OURO_ESCURO = new THREE.Color(COR.douradoEscuro);
const NEVOA = new THREE.Color("#B8C1D2");

const Nuvem: React.FC<EstadoPontos> = ({ f, esfera, grupos, forma, divide }) => {
  const { width, height } = useVideoConfig();
  const u = unidadePorPx(height);
  const malha = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: COR.branco, toneMapped: false });
    const m = new THREE.InstancedMesh(geo, mat, N);
    m.frustumCulled = false;
    return m;
  }, []);
  useLayoutEffect(() => () => {
    malha.geometry.dispose();
    (malha.material as THREE.Material).dispose();
  }, [malha]);

  useLayoutEffect(() => {
    const mundo = (p: V2) => ({ x: (p.x - width / 2) * u, y: (height / 2 - p.y) * u });
    const ce = mundo(esfera.centro);
    const R = esfera.raio * u;
    const larg = (width / 2) * u * 1.15;
    const alt = (height / 2) * u * 1.1;
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const cor = new THREE.Color();
    const pousado = new THREE.Color();
    const escala = new THREE.Vector3();
    const pos = new THREE.Vector3();
    const anguloEsfera = f * 0.012;
    PONTOS.forEach((pt, i) => {
      // 1) solto, derivando devagar
      const deriva = Math.sin(f * 0.02 + pt.atraso * 6.28) * 0.25;
      const solto: [number, number, number] = [pt.solto[0] * larg + deriva, pt.solto[1] * alt + deriva * 0.6, pt.solto[2]];
      // 2) esfera da amostra
      const e = gira(pt.esfera, anguloEsfera);
      const naEsfera: [number, number, number] = [ce.x + e[0] * R, ce.y + e[1] * R, e[2] * R];
      // 3) grupo de cota
      const gr = grupos[pt.g];
      const cg = mundo(gr.centro);
      const r = gr.raio * u;
      const l = gira(pt.noGrupo, f * 0.016 + pt.g * 1.3);
      const noGrupo: [number, number, number] = [cg.x + l[0] * r, cg.y + l[1] * r, l[2] * r];

      const t1 = interpolate(f, [forma + pt.atraso * 14, forma + pt.atraso * 14 + 30], [0, 1], { ...clamp, easing: EASE.entrada });
      const ini2 = divide[pt.g] + pt.atraso * 8;
      const t2 = interpolate(f, [ini2, ini2 + 26], [0, 1], { ...clamp, easing: EASE.suave });
      const a = [0, 1, 2].map((k) => solto[k] + (naEsfera[k] - solto[k]) * t1);
      const b = [0, 1, 2].map((k) => a[k] + (noGrupo[k] - a[k]) * t2);
      pos.set(b[0], b[1], b[2]);

      // Profundidade: pontos de trás mais escuros e menores
      const zLocal = t2 > 0.5 ? l[2] : e[2];
      const frente = t1 < 1 ? 0.55 + 0.45 * t1 * (zLocal * 0.5 + 0.5) : zLocal * 0.5 + 0.5;
      const tam = (2.2 + 2.2 * frente) * u * (pt.tom > 0.93 ? 1.4 : 1);
      escala.set(tam, tam, tam);
      m4.compose(pos, q, escala);
      malha.setMatrixAt(i, m4);
      pousado.copy(NEVOA).lerp(pt.tom > 0.9 ? OURO_ESCURO : NAVY, 0.25 + 0.75 * frente);
      cor.copy(OURO).lerp(pousado, t1);
      malha.setColorAt(i, cor);
    });
    malha.instanceMatrix.needsUpdate = true;
    if (malha.instanceColor) {
      malha.instanceColor.needsUpdate = true;
    }
  }, [malha, f, esfera, grupos, forma, divide, width, height, u]);

  return <primitive object={malha} />;
};

// Casca de margem: um anel lima fino e uma esfera translúcida em volta de cada grupo
const Casca: React.FC<{ centro: V2; raio: number; aparece: number; f: number; k: number }> = ({ centro, raio, aparece, f, k }) => {
  const { width, height } = useVideoConfig();
  const u = unidadePorPx(height);
  const x = (centro.x - width / 2) * u;
  const y = (height / 2 - centro.y) * u;
  const r = raio * u * 1.22;
  if (aparece <= 0) {
    return null;
  }
  return (
    <group position={[x, y, 0]}>
      <mesh>
        <sphereGeometry args={[r, 32, 16]} />
        <meshBasicMaterial color={COR.lima} transparent opacity={0.07 * aparece} depthWrite={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2 - 0.42, 0.25 * Math.sin(f * 0.02 + k), f * 0.01 + k]} scale={0.8 + 0.2 * aparece}>
        <torusGeometry args={[r, r * 0.014, 6, 96]} />
        <meshBasicMaterial color={COR.lima} transparent opacity={0.85 * aparece} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const MetodologiaPontos3D: React.FC<EstadoPontos> = (props) => {
  const casca = interpolate(props.f, [props.margem, props.margem + 24], [0, 1], { ...clamp, easing: EASE.entrada });
  return (
    <Palco3D camera={{ posicao: [0, 0, CAMERA_Z], alvo: [0, 0, 0], fov: FOV }}>
      <Nuvem {...props} />
      {props.grupos.map((g, k) => (
        <Casca key={k} k={k} centro={g.centro} raio={g.raio} aparece={interpolate(casca, [k * 0.12, k * 0.12 + 0.64], [0, 1], clamp)} f={props.f} />
      ))}
    </Palco3D>
  );
};
