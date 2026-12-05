/* The solid medals of Science is Fun: shows a medal's 3D model (a GLB made by tools/medal3d.py) inside the medal viewer,
   in place of the layered picture. This file and three.js (vendor/, r169, unchanged apart from their import paths) are
   fetched only when a medal that has a model is opened. The viewer keeps its own controls (drag, pinch, wheel, the
   buttons, auto-rotate): it only tells this file the pose to draw, the same three numbers it gives the picture. */
import { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight, Group, NeutralToneMapping } from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const FOV = 30, DIST = 3.2, RAD = Math.PI / 180;

/* stage: the viewer's stage element; url: the GLB; size: the side, in CSS pixels, the medal's picture has at zoom 1.
   Resolves to { set(rx, ry, zoom), dispose() }; rejects when there is no WebGL or the model cannot be read. */
export async function mount(stage, url, size) {
  const canvas = document.createElement('canvas'); canvas.className = 'm3d';
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new Scene(), cam = new PerspectiveCamera(FOV, 1, .1, 20); cam.position.z = DIST;
  /* a neutral studio to reflect in the gold, and one light for the glints on the relief */
  const pm = new PMREMGenerator(renderer), room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, .03).texture; pm.dispose(); room.dispose && room.dispose();
  const key = new DirectionalLight(0xfff4dd, 1.5); key.position.set(-1.4, 1.8, 2.6); scene.add(key);
  let gltf;
  try { gltf = await new GLTFLoader().loadAsync(url); }
  catch (e) { renderer.dispose(); renderer.forceContextLoss(); throw e; }
  const aniso = renderer.capabilities.getMaxAnisotropy();
  gltf.scene.traverse(o => { const m = o.material; if (m && m.map) { m.map.anisotropy = aniso; m.map.needsUpdate = true; } });
  const g = new Group(); g.add(gltf.scene); scene.add(g);

  let base = 1, pose = [0, 0, 1], asked = 0, dead = false;
  const draw = () => { asked = 0; if (dead) return;
    g.rotation.set(-pose[0] * RAD, pose[1] * RAD, 0); g.scale.setScalar(base * pose[2]); renderer.render(scene, cam); };
  const ask = () => { if (!asked) asked = requestAnimationFrame(draw); };
  const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || dead) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    base = size / h * 2 * DIST * Math.tan(FOV / 2 * RAD);      /* the model's square (side 1) covers `size` pixels */
    draw(); };
  if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
  stage.append(canvas); fit();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(fit) : null; if (ro) ro.observe(stage); else addEventListener('resize', fit);
  return {
    canvas,
    set(rx, ry, z) { pose = [rx, ry, z]; ask(); },
    dispose() { dead = true; if (ro) ro.disconnect(); else removeEventListener('resize', fit); cancelAnimationFrame(asked);
      gltf.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material;
        if (m) { for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]) m[k].dispose(); m.dispose(); } });
      if (scene.environment) scene.environment.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); }
  };
}
