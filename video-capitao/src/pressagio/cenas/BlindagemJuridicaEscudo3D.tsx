import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COR } from "../marca";

// Escudo 3D da cena 16 (three.js): corpo navy metálico extrudado, aro dourado, marca Presságio
// em relevo (corpo dourado, haste de acento lima) e um anel de energia com quatro nós, um por
// garantia. Tudo vem por props calculadas do quadro (sem useFrame). Geometria enxuta.

// Contorno do escudo (unidades do mundo, altura ~3,6)
const contorno = (s: number) => {
  const forma = new THREE.Shape();
  forma.moveTo(0, 1.78 * s);
  forma.quadraticCurveTo(0.8 * s, 1.48 * s, 1.5 * s, 1.62 * s);
  forma.lineTo(1.5 * s, 0.35 * s);
  forma.bezierCurveTo(1.5 * s, -0.95 * s, 0.62 * s, -1.5 * s, 0, -1.86 * s);
  forma.bezierCurveTo(-0.62 * s, -1.5 * s, -1.5 * s, -0.95 * s, -1.5 * s, 0.35 * s);
  forma.lineTo(-1.5 * s, 1.62 * s);
  forma.quadraticCurveTo(-0.8 * s, 1.48 * s, 0, 1.78 * s);
  return forma;
};

// Marca Presságio (SVG 280 x 300 do documento) em unidades do mundo, centrada
const ESCALA_LOGO = 1.25 / 300;
const lp = (x: number, y: number): [number, number] => [(x - 140) * ESCALA_LOGO, (150 - y) * ESCALA_LOGO];
const formaLogo = () => {
  const forma = new THREE.Shape();
  forma.moveTo(...lp(0, 0));
  forma.lineTo(...lp(150, 0));
  forma.bezierCurveTo(...lp(230, 0), ...lp(280, 50), ...lp(280, 125));
  forma.bezierCurveTo(...lp(280, 190), ...lp(240, 235), ...lp(180, 248));
  forma.lineTo(...lp(170, 207));
  forma.bezierCurveTo(...lp(215, 197), ...lp(235, 165), ...lp(235, 125));
  forma.bezierCurveTo(...lp(235, 80), ...lp(205, 45), ...lp(150, 45));
  forma.lineTo(...lp(0, 45));
  forma.closePath();
  return forma;
};
const retangulo = (x: number, y: number, w: number, h: number) => {
  const forma = new THREE.Shape();
  forma.moveTo(...lp(x, y));
  forma.lineTo(...lp(x + w, y));
  forma.lineTo(...lp(x + w, y + h));
  forma.lineTo(...lp(x, y + h));
  forma.closePath();
  return forma;
};

const PROF_CORPO = 0.34;
const PROF_ARO = 0.5;

const criarGeometrias = () => {
  const corpo = new THREE.ExtrudeGeometry(contorno(0.9), {
    depth: PROF_CORPO,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 18,
  });
  corpo.translate(0, 0, -PROF_CORPO / 2);
  const aroForma = contorno(1);
  aroForma.holes.push(new THREE.Path(contorno(0.9).getPoints(18)));
  const aro = new THREE.ExtrudeGeometry(aroForma, {
    depth: PROF_ARO,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 18,
  });
  aro.translate(0, 0, -PROF_ARO / 2);
  const opcoesLogo = { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 1, curveSegments: 10 };
  const logo = new THREE.ExtrudeGeometry([formaLogo(), retangulo(13, 130, 39, 170)], opcoesLogo);
  const acento = new THREE.ExtrudeGeometry(retangulo(110, 98, 30, 172), opcoesLogo);
  const z = PROF_CORPO / 2 + 0.08;
  logo.translate(0, 0.12, z);
  acento.translate(0, 0.12, z);
  return { corpo, aro, logo, acento };
};

// Ambiente de estúdio para os reflexos metálicos (gerado uma vez, de forma síncrona)
const Ambiente: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }, [gl, scene]);
  return null;
};

export type EstadoEscudo = {
  quadro: number;
  entrada: number; // 0..1 (mola)
  giro: number; // radianos em Y
  inclina: number; // radianos em X
  posicao: [number, number, number];
  escala: number;
  nos: number[]; // 0..1 por garantia (acende o nó do anel)
  validado: number; // 0..1: pulso lima do aro e onda
  onda: number; // 0..1: anel que se expande na validação
};

export const Escudo3D: React.FC<EstadoEscudo> = ({ quadro, entrada, giro, inclina, posicao, escala, nos, validado, onda }) => {
  const geo = useMemo(criarGeometrias, []);
  const anelGeo = useMemo(() => new THREE.TorusGeometry(2.3, 0.014, 6, 120), []);
  const ondaGeo = useMemo(() => new THREE.RingGeometry(2.0, 2.06, 96), []);
  const noGeo = useMemo(() => new THREE.SphereGeometry(0.085, 16, 12), []);
  const brilhoAro = 0.15 + 0.85 * validado;
  return (
    <>
      <Ambiente />
      <group position={posicao} scale={escala * (0.6 + 0.4 * entrada)}>
        <group rotation={[inclina, giro, 0]}>
          <mesh geometry={geo.corpo}>
            <meshStandardMaterial color={COR.navy} metalness={0.6} roughness={0.42} envMapIntensity={0.32} />
          </mesh>
          <mesh geometry={geo.aro}>
            <meshStandardMaterial
              color={COR.douradoClaro}
              metalness={0.95}
              roughness={0.22}
              emissive={COR.lima}
              emissiveIntensity={0.55 * brilhoAro * validado}
              envMapIntensity={1.2}
            />
          </mesh>
          <mesh geometry={geo.logo}>
            <meshStandardMaterial color={COR.douradoClaro} metalness={0.9} roughness={0.25} envMapIntensity={1.3} />
          </mesh>
          <mesh geometry={geo.acento}>
            <meshStandardMaterial color={COR.lima} emissive={COR.lima} emissiveIntensity={0.6} metalness={0.3} roughness={0.4} />
          </mesh>
        </group>
        {/* Anel de energia com os quatro nós das garantias */}
        <group rotation={[1.25, 0, quadro * 0.006]}>
          <mesh geometry={anelGeo}>
            <meshBasicMaterial color={COR.douradoEscuro} transparent opacity={0.75 * entrada} />
          </mesh>
          {nos.map((n, k) => {
            const a = (k / 4) * Math.PI * 2 + 0.6;
            return (
              <mesh key={k} geometry={noGeo} position={[Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0]} scale={0.6 + 0.9 * n}>
                <meshBasicMaterial color={n > 0.05 ? COR.lima : COR.douradoEscuro} transparent opacity={(0.4 + 0.6 * n) * entrada} />
              </mesh>
            );
          })}
        </group>
        {/* Onda de validação */}
        {onda > 0 && onda < 1 ? (
          <mesh geometry={ondaGeo} scale={1 + 0.9 * onda}>
            <meshBasicMaterial color={COR.lima} transparent opacity={0.8 * (1 - onda)} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
      </group>
    </>
  );
};
