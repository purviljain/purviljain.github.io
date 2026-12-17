import {
  AmbientLight,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

export function mountHeroShape(canvas: HTMLCanvasElement) {
  const size = Math.max(96, Math.round(canvas.clientWidth || 96));
  const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.75);
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(size, size, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 20);
  camera.position.z = 3.2;

  const group = new Group();
  const geometry = new IcosahedronGeometry(1, 0);
  group.add(
    new Mesh(
      geometry,
      new MeshStandardMaterial({
        color: 0x123632,
        metalness: 0.88,
        roughness: 0.22,
        emissive: 0x0c3f38,
        emissiveIntensity: 0.55,
      }),
    ),
  );
  group.add(
    new Mesh(
      geometry,
      new MeshBasicMaterial({
        color: 0x9ff7ea,
        wireframe: true,
        transparent: true,
        opacity: 0.82,
      }),
    ),
  );
  scene.add(group);
  scene.add(new AmbientLight(0xd7fff8, 0.55));
  const key = new DirectionalLight(0xffffff, 1.35);
  key.position.set(2.2, 2.4, 3);
  scene.add(key);
  const rim = new DirectionalLight(0x5eead4, 0.7);
  rim.position.set(-2.5, -1, -1);
  scene.add(rim);

  let frame = 0;
  let onScreen = true;
  let visible = document.visibilityState === 'visible';
  let tx = 0;
  let ty = 0;

  const onPointer = (event: PointerEvent) => {
    tx = (event.clientX / window.innerWidth - 0.5) * 0.7;
    ty = (event.clientY / window.innerHeight - 0.5) * 0.45;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const onTilt = (event: DeviceOrientationEvent) => {
    if (event.gamma == null || event.beta == null) return;
    tx = Math.max(-0.8, Math.min(0.8, event.gamma / 45));
    ty = Math.max(-0.6, Math.min(0.6, (event.beta - 35) / 50));
  };
  if (window.matchMedia('(pointer: coarse)').matches) {
    window.addEventListener('deviceorientation', onTilt);
  }

  const loop = (now: number) => {
    frame = 0;
    if (!onScreen || !visible) return;
    group.rotation.y += 0.004;
    group.rotation.x += (ty * 0.6 - group.rotation.x) * 0.05;
    group.rotation.z += (tx * 0.35 - group.rotation.z) * 0.05;
    group.position.y = Math.sin(now * 0.001) * 0.1;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };
  const start = () => {
    if (frame || !onScreen || !visible) return;
    frame = requestAnimationFrame(loop);
  };

  const watch = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? false;
    if (onScreen) start();
  });
  watch.observe(canvas);
  document.addEventListener('visibilitychange', () => {
    visible = document.visibilityState === 'visible';
    if (visible) start();
  });
  start();
  return true;
}
