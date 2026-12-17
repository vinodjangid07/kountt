import * as THREE from "three";

/**
 * Builds an HDR Studio Environment Map via PMREMGenerator.fromScene
 * with a cool steel enclosure, dark horizon gobo bands, and HDR (> 1.0)
 * softbox blades so bare metallic chrome surfaces read as mirror mercury.
 */
export function buildChromiumHdrEnv(renderer: THREE.WebGLRenderer) {
  const envScene = new THREE.Scene();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const disposables: Array<{ dispose: () => void }> = [boxGeo];

  const roomMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.32, 0.36, 0.43),
    side: THREE.BackSide,
  });
  const room = new THREE.Mesh(boxGeo, roomMat);
  room.scale.set(28, 24, 28);
  envScene.add(room);
  disposables.push(roomMat);

  const addHdrPanel = (
    r: number,
    g: number,
    b: number,
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(r, g, b),
    });
    const mesh = new THREE.Mesh(boxGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
    disposables.push(mat);
  };

  addHdrPanel(6.5, 6.8, 7.2, [0, 11.2, 2], [20, 0.25, 10]);
  addHdrPanel(
    5.2,
    5.4,
    5.8,
    [-6.5, 5.5, 10.5],
    [13, 2.2, 0.25],
    [0.22, -0.25, 0.18]
  );
  addHdrPanel(0.015, 0.02, 0.03, [0, -0.8, 12.2], [24, 2.4, 0.2], [0, 0, 0.08]);
  addHdrPanel(0.015, 0.02, 0.03, [-12.2, 0, 0], [0.2, 5.0, 24]);
  addHdrPanel(0.015, 0.02, 0.03, [12.2, -1.5, 0], [0.2, 4.2, 24]);
  addHdrPanel(0.015, 0.02, 0.03, [0, 0.2, -12.2], [24, 3.2, 0.2]);
  addHdrPanel(3.2, 3.5, 4.0, [2, -6.5, 10.5], [16, 2.5, 0.25], [-0.25, 0, 0]);
  addHdrPanel(4.8, 5.1, 5.6, [-11.5, 4.5, 2], [0.25, 6, 14]);
  addHdrPanel(2.4, 3.2, 4.8, [11.5, 3.5, 1], [0.25, 6, 12]);
  addHdrPanel(5.5, 6.0, 6.8, [0, 7.5, -11], [18, 3.5, 0.25]);
  addHdrPanel(0.55, 0.6, 0.68, [0, -11.4, 0], [26, 0.2, 26]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.018);
  pmrem.dispose();

  for (const res of disposables) {
    res.dispose();
  }

  return envRT;
}
