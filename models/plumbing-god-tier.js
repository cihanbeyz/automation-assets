// plumbing-god-tier.js v4 — premium manifold storytelling, cinematic camera & honest demo telemetry
import {
  createStage,
  THREE,
  smooth,
  damp,
  track,
  dotTexture,
  sparkTexture,
  roughTexture,
  noiseTexture,
  roundedBox,
  boltGeo,
  deviceTier,
  causticsMaterial,
} from "./core.js?v=17";

const mulberry = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const eOB = (t) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};


// Scroll choreography: [progress, azimuth, radius, cameraY, targetY, FOV].
// The path deliberately alternates close detail shots with wider reveals so the
// hub, gauge faces and full branching manifold each get a readable moment.
const CAMERA_TRACK = [
  [0.00, 0.12, 8.6, 2.05, 0.00, 39],
  [0.10, -0.16, 7.5, 1.82, 0.02, 37],
  [0.24, 0.52, 6.45, 1.58, 0.06, 35],
  [0.42, 1.30, 7.55, 2.02, 0.08, 36],
  [0.60, 2.08, 9.55, 2.55, 0.10, 38],
  [0.78, 2.82, 10.45, 2.72, 0.08, 40],
  [0.91, 3.48, 9.55, 2.20, 0.02, 39],
  [1.00, 3.88, 8.85, 1.96, 0.00, 38],
];

export function mount(canvas) {
  const Q_MAX = deviceTier();
  let level = Q_MAX;

  const S = createStage(canvas, {
    cam: [0, 2.2, 9],
    fov: 38,
    transparent: true,
    adaptive: true,
    envColors: [0xffd9a0, 0xa9cdf2, 0xfff1dc, 0xc9b8a4],
    exposure: 1.05,
  });
  const { scene, camera, renderer, mobile } = S;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const rng = mulberry(11);

  const _v1 = new THREE.Vector3();
  const _v2 = new THREE.Vector3();
  const _v3 = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _o = new THREE.Object3D();
  const UP = V(0, 1, 0);
  const Z_AXIS = V(0, 0, 1);
  const WHITE = new THREE.Color(1, 1, 1);
  const raycaster = new THREE.Raycaster();

  // Lights
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x8c7a66, 0.92));
  const key = new THREE.DirectionalLight(0xffe2b8, 2.6);
  key.position.set(2.5, 9, 4);
  key.castShadow = !mobile;
  if (!mobile) {
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 });
    key.shadow.camera.updateProjectionMatrix();
  }
  scene.add(key);
  const cy = new THREE.PointLight(0x9fd0ff, 28, 16);
  cy.position.set(-5, 3, 4);
  scene.add(cy);
  const vi = new THREE.PointLight(0xffb870, 32, 16);
  vi.position.set(5, -1, -3);
  scene.add(vi);
  const hubL = new THREE.PointLight(0x8fd6ff, 28, 9);
  scene.add(hubL);
  const orbit = new THREE.PointLight(0xffd9a0, 20, 12);
  scene.add(orbit);

  // Materials
  const rough = roughTexture();
  rough.repeat.set(4, 4);
  const noise = noiseTexture();
  noise.repeat.set(6, 6);
  const copper = new THREE.MeshStandardMaterial({
    color: 0xc97c4a,
    metalness: 1,
    roughness: 0.2,
    roughnessMap: rough,
    bumpMap: noise,
    bumpScale: 0.002,
  });
  const copperPatina = new THREE.MeshStandardMaterial({
    color: 0x6f8f7a,
    metalness: 0.85,
    roughness: 0.55,
    roughnessMap: rough,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xd9ac52,
    metalness: 1,
    roughness: 0.26,
    roughnessMap: rough,
  });
  const steel = new THREE.MeshPhysicalMaterial({
    color: 0xa9b6c8,
    metalness: 1,
    roughness: 0.28,
    clearcoat: 0.3,
  });
  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x5c6675,
    metalness: 0.95,
    roughness: 0.42,
    roughnessMap: rough,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8fd8ff,
    metalness: 0,
    roughness: 0.05,
    transparent: true,
    opacity: 0.2,
    clearcoat: 1,
    envMapIntensity: 1.9,
    depthWrite: false,
  });
  const glassCover = new THREE.MeshPhysicalMaterial({
    color: 0xdff6ff,
    metalness: 0,
    roughness: 0.03,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1,
    depthWrite: false,
  });

  const coreMat = () =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uPhase: { value: 0 },
        uOff: { value: 0 },
        uBoost: { value: 0 },
        uSurge: { value: 0 },
        uCol: { value: new THREE.Color(0x2f9fe0) },
        uCol2: { value: new THREE.Color(0xbfeeff) },
      },
      vertexShader:
        "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 vUv;uniform float uPhase,uOff,uBoost,uSurge;uniform vec3 uCol,uCol2;
        void main(){
          float s=vUv.x;
          float head=fract(uPhase+uOff);
          float d=head-s; d=d<0.?d+1.:d;
          float tail=exp(-d*7.)*step(d,.6);
          float tip=exp(-pow((s-head)*60.,2.));
          float h2=fract(uPhase+uOff+0.5);
          float d2=h2-s; d2=d2<0.?d2+1.:d2;
          float tail2=exp(-d2*9.)*step(d2,.5)*uSurge;
          float lines=.5+.5*sin(s*160.-uPhase*60.);
          float g=.16+.1*lines+tail*(1.4+uBoost)+tip*2.+tail2*1.3;
          vec3 col=mix(uCol,uCol2,clamp(tail2*1.6,0.,1.));
          col=mix(col,vec3(.9,.97,1.),clamp(tail*.45+tip,0.,1.));
          gl_FragColor=vec4(col,clamp(.45+.25*lines+g*.25,0.,.92));
        }`,
    });

  const root = new THREE.Group();
  scene.add(root);
  root.scale.setScalar(0.7);

  // ---------- HUB: premium glass manifold, valve assembly and flow telemetry ----------
  const hub = new THREE.Group();
  root.add(hub);
  const hubFlange = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.14, 40), brass);
  hubFlange.position.y = -1.0;
  hub.add(hubFlange);

  const hubBolts = new THREE.InstancedMesh(boltGeo(0.035, 0.03), steel, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    _o.position.set(Math.cos(a) * 1.0, -0.92, Math.sin(a) * 1.0);
    _o.rotation.set(-Math.PI / 2, 0, 0);
    _o.updateMatrix();
    hubBolts.setMatrixAt(i, _o.matrix);
  }
  hubBolts.instanceMatrix.needsUpdate = true;
  hub.add(hubBolts);

  hub.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 44, 36), glass));
  const hubCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 28, 24),
    new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.82 })
  );
  hub.add(hubCore);
  const hubCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0, wireframe: true, transparent: true, opacity: 0.5 })
  );
  hub.add(hubCage);
  const hubHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sparkTexture(),
      color: 0xbfe6ff,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  hubHalo.scale.set(3.2, 3.2, 1);
  hub.add(hubHalo);

  renderer.localClippingEnabled = true;
  const wPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const hubWater = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 36, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0x2a9ad6,
      roughness: 0.08,
      transparent: true,
      opacity: 0.5,
      clearcoat: 1,
      clippingPlanes: [wPlane],
      depthWrite: false,
    })
  );
  const hubSurf = new THREE.Mesh(
    new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: 0.45, depthWrite: false })
  );
  hub.add(hubWater, hubSurf);

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 14, 96), brass);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.03, 14, 96), brass);
  const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.02, 12, 96), copperPatina);
  ringB.rotation.x = Math.PI / 2;
  ringC.rotation.y = Math.PI / 2;
  hub.add(ringA, ringB, ringC);

  const wheel = new THREE.Group();
  wheel.position.y = 1.5;
  hub.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 12, 48).rotateX(Math.PI / 2), copper));
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.04), copper);
    sp.rotation.y = (i / 3) * Math.PI;
    wheel.add(sp);
  }
  const knurl = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 6), brass, 24);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    _o.position.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5);
    _o.rotation.set(0, 0, 0);
    _o.updateMatrix();
    knurl.setMatrixAt(i, _o.matrix);
  }
  knurl.instanceMatrix.needsUpdate = true;
  wheel.add(knurl);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 14), copper);
  stem.position.y = 1.1;
  hub.add(stem);
  const packing = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 16), brass);
  packing.position.y = 0.95;
  hub.add(packing);

  // Gauges
  function makeGauge() {
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 28), steel);
    back.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.2, 28),
      new THREE.MeshStandardMaterial({ color: 0xf3f4f0, roughness: 0.5, metalness: 0.05 })
    );
    face.position.z = 0.03;
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 10, 32), brass);
    bezel.position.z = 0.04;
    const redZone = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.185, 20, 1, Math.PI * 0.25, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: 0xd12a2a })
    );
    redZone.position.z = 0.0295;
    const tick = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.012, 0.028, 0.001),
      new THREE.MeshBasicMaterial({ color: 0x111111 }),
      12
    );
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI * 0.75 + i * ((Math.PI * 1.5) / 11);
      _o.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.031);
      _o.rotation.set(0, 0, a - Math.PI / 2);
      _o.updateMatrix();
      tick.setMatrixAt(i, _o.matrix);
    }
    tick.instanceMatrix.needsUpdate = true;
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.17, 0.002),
      new THREE.MeshBasicMaterial({ color: 0xd12a2a })
    );
    needle.geometry.translate(0, 0.085, 0);
    needle.position.z = 0.032;
    needle.rotation.z = -0.6;
    const pin = new THREE.Mesh(new THREE.CircleGeometry(0.02, 14), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    pin.position.z = 0.033;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      glassCover
    );
    dome.rotation.x = Math.PI / 2;
    dome.position.z = 0.03;
    dome.renderOrder = 5;
    const snub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 12), brass);
    snub.position.y = -0.26;
    g.add(back, face, bezel, redZone, tick, needle, pin, dome, snub);
    g.userData = { needle, pos: -0.6, vel: 0 };
    return g;
  }
  const gaugeA = makeGauge();
  gaugeA.position.set(-0.9, 0.15, 0.55);
  gaugeA.rotation.y = -0.35;
  hub.add(gaugeA);
  const gaugeB = makeGauge();
  gaugeB.position.set(0.9, 0.15, 0.55);
  gaugeB.rotation.y = 0.35;
  hub.add(gaugeB);

  // Flow meter & LCD
  const meter = new THREE.Group();
  meter.position.set(0, -1.75, 0.7);
  hub.add(meter);
  const meterTube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 24, 1, true), glass);
  meter.add(meterTube);
  const meterCap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.09, 20), brass, 2);
  _o.position.set(0, 0.58, 0);
  _o.rotation.set(0, 0, 0);
  _o.updateMatrix();
  meterCap.setMatrixAt(0, _o.matrix);
  _o.position.set(0, -0.58, 0);
  _o.updateMatrix();
  meterCap.setMatrixAt(1, _o.matrix);
  meterCap.instanceMatrix.needsUpdate = true;
  meter.add(meterCap);

  const impeller = new THREE.Group();
  meter.add(impeller);
  for (let i = 0; i < 6; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.1), steel);
    bl.position.x = 0.08;
    const hold = new THREE.Group();
    hold.add(bl);
    hold.rotation.y = (i / 6) * Math.PI * 2;
    bl.rotation.x = 0.5;
    impeller.add(hold);
  }
  const feed = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([V(0, -0.8, 0.3), V(0, -1.0, 0.5), V(0, -1.15, 0.7)], false, "catmullrom", 0.3),
      32,
      0.06,
      10,
      false
    ),
    copper
  );
  hub.add(feed);

  const lcdCanvas = document.createElement("canvas");
  lcdCanvas.width = 256;
  lcdCanvas.height = 128;
  const lcdCtx = lcdCanvas.getContext("2d");
  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: lcdTex }));
  lcd.position.set(0.55, 0.1, 0.17);
  lcd.rotation.y = 0.5;
  meter.add(lcd);
  const lcdBox = new THREE.Mesh(roundedBox(0.7, 0.4, 0.12, 0.03), steelDark);
  lcdBox.position.set(0.53, 0.1, 0.1);
  lcdBox.rotation.y = 0.5;
  meter.add(lcdBox);

  let demoPulses = 0, lcdClock = 0;
  let lcdGpm = 0, lcdPsi = 0;
  function drawLCD(gpm, psi) {
    lcdGpm = gpm;
    lcdPsi = psi;
    lcdCtx.fillStyle = "#04121a";
    lcdCtx.fillRect(0, 0, 256, 128);
    lcdCtx.strokeStyle = "#0e3a4a";
    lcdCtx.strokeRect(4, 4, 248, 120);
    lcdCtx.fillStyle = "#35e0ff";
    lcdCtx.font = "bold 30px monospace";
    lcdCtx.fillText(`SIM GPM ${gpm.toFixed(1)}`, 18, 44);
    lcdCtx.fillText(`SIM PSI ${psi.toFixed(0)}`, 18, 80);
    lcdCtx.fillStyle = "#8a6bff";
    lcdCtx.fillText(`DEMO ${String(demoPulses).padStart(4, "0")}`, 18, 114);
    lcdTex.needsUpdate = true;
  }
  drawLCD(0, 0);

  // ---------- BRANCHES: precise pipe growth and fitting reveals ----------
  const collarGeo = new THREE.TorusGeometry(0.17, 0.04, 12, 32);
  const threadGeo = new THREE.TorusGeometry(0.155, 0.012, 6, 20);
  const NB = mobile ? 5 : 7;
  const branches = [];
  const recs = [];
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const reg = (inst, idx, mat, b, at) => {
    recs.push({ inst, idx, mat: mat.clone(), b, at, vis: true });
    inst.setMatrixAt(idx, mat);
  };
  const boltInst = new THREE.InstancedMesh(boltGeo(0.02, 0.012), steel, NB * 3 * 6 + NB * 8);
  const threadInst = new THREE.InstancedMesh(threadGeo, copper, NB * 3 * 3);
  let boltIdx = 0, threadIdx = 0;

  for (let i = 0; i < NB; i++) {
    const a = (i / NB) * Math.PI * 2 + 0.4;
    const R = 4 + rng() * 2.2;
    const y = (rng() - 0.5) * 4;
    const d = V(Math.cos(a), 0, Math.sin(a));
    const sd = V(-d.z, 0, d.x);
    const sg = i % 2 ? 1 : -1;
    const pts = [
      V(0, 0, 0),
      d.clone().multiplyScalar(1.4).setY(sg * 0.9),
      d.clone().multiplyScalar(R * 0.45).addScaledVector(sd, sg * 1.5).setY(y * 0.4 + sg * 1.3),
      d.clone().multiplyScalar(R * 0.8).addScaledVector(sd, -sg * 0.8).setY(y * 0.9),
      d.clone().multiplyScalar(R).setY(y),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
    const cm = coreMat();
    const off = i * 0.151;
    cm.uniforms.uOff.value = off;
    const parts = [];

    const segs = mobile ? 100 : 140;
    const outer = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.14, 14, false), glass);
    outer.renderOrder = 0;
    const inner = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.075, 10, false), cm);
    inner.renderOrder = 1;
    root.add(outer, inner);
    const oc = outer.geometry.index.count;
    const ic = inner.geometry.index.count;

    const weldPt = curve.getPoint(0.5);
    const weldTan = curve.getTangent(0.5);
    const weld = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.015, 8, 20), copperPatina);
    weld.position.copy(weldPt);
    weld.quaternion.setFromUnitVectors(Z_AXIS, weldTan);
    root.add(weld);
    parts.push({ o: weld, at: 0.5, pop: 1 });

    const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.13, 6).rotateX(Math.PI / 2), brass);
    hx.position.copy(curve.getPoint(0.16));
    hx.quaternion.setFromUnitVectors(Z_AXIS, curve.getTangent(0.16));
    root.add(hx);
    parts.push({ o: hx, at: 0.16, pop: 1 });

    const fl = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 18), steelDark, 2);
    _q.setFromUnitVectors(UP, weldTan);
    _v1.copy(weldPt).addScaledVector(weldTan, 0.05);
    _o.position.copy(_v1);
    _o.quaternion.copy(_q);
    _o.updateMatrix();
    fl.setMatrixAt(0, _o.matrix);
    _v1.copy(weldPt).addScaledVector(weldTan, -0.05);
    _o.position.copy(_v1);
    _o.quaternion.copy(_q);
    _o.updateMatrix();
    fl.setMatrixAt(1, _o.matrix);
    fl.instanceMatrix.needsUpdate = true;
    root.add(fl);
    parts.push({ o: fl, at: 0.5 });

    const right = _v2.crossVectors(weldTan, UP).normalize().clone();
    const upAdj = _v3.crossVectors(right, weldTan).normalize().clone();
    for (let b = 0; b < 8; b++) {
      const ang = (b / 8) * Math.PI * 2;
      _v1
        .copy(right)
        .multiplyScalar(Math.cos(ang) * 0.19)
        .addScaledVector(upAdj, Math.sin(ang) * 0.19)
        .add(weldPt);
      _o.position.copy(_v1);
      _o.quaternion.setFromUnitVectors(Z_AXIS, _v1.sub(weldPt).normalize());
      _o.updateMatrix();
      if (boltIdx < NB * 3 * 6 + NB * 8) reg(boltInst, boltIdx++, _o.matrix, i, 0.5);
    }

    [0.22, 0.5, 0.78].forEach((tPos) => {
      const c = new THREE.Mesh(collarGeo, copper);
      const point = curve.getPoint(tPos);
      const tangent = curve.getTangent(tPos);
      c.position.copy(point);
      c.quaternion.setFromUnitVectors(Z_AXIS, tangent);
      root.add(c);
      parts.push({ o: c, at: tPos, pop: 1 });
      const rgt = _v2.crossVectors(tangent, UP).normalize().clone();
      const upA = _v3.crossVectors(rgt, tangent).normalize().clone();
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2;
        _v1
          .copy(rgt)
          .multiplyScalar(Math.cos(ang) * 0.19)
          .addScaledVector(upA, Math.sin(ang) * 0.19)
          .add(point);
        _o.position.copy(_v1);
        _o.quaternion.setFromUnitVectors(Z_AXIS, _v1.sub(point).normalize());
        _o.updateMatrix();
        if (boltIdx < NB * 3 * 6 + NB * 8) reg(boltInst, boltIdx++, _o.matrix, i, tPos);
      }
      for (let th = -1; th <= 1; th++) {
        _v1.copy(point).addScaledVector(tangent, th * 0.055);
        _o.position.copy(_v1);
        _o.quaternion.setFromUnitVectors(Z_AXIS, tangent);
        _o.updateMatrix();
        if (threadIdx < NB * 3 * 3) reg(threadInst, threadIdx++, _o.matrix, i, tPos);
      }
    });

    if (y < -0.6) {
      const rodH = y + 3.6;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, rodH, 10), steelDark);
      rod.position.set(pts[4].x, -3.6 + rodH / 2, pts[4].z);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 16), steelDark);
      plate.position.set(pts[4].x, -3.57, pts[4].z);
      const clampR = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 20), steelDark);
      clampR.position.copy(pts[4]);
      root.add(rod, plate, clampR);
      for (const o of [rod, plate, clampR]) parts.push({ o, at: 0.96 });
    }

    const node = new THREE.Group();
    node.position.copy(pts[4]);
    node.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.34, 1),
        new THREE.MeshBasicMaterial({ color: 0x35e0ff, wireframe: true })
      )
    );
    const nr1 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.012, 8, 48), copper);
    const nr2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.008, 8, 48), copperPatina);
    nr2.rotation.x = Math.PI / 2;
    const nc = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), new THREE.MeshBasicMaterial({ color: 0x35e0ff }));
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sparkTexture(),
        color: 0x35e0ff,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(1.4, 1.4, 1);
    // Slightly larger invisible target makes the node interaction reliable on touch.
    const hit = new THREE.Mesh(new THREE.SphereGeometry(mobile ? 0.72 : 0.58, 10, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.branch = i;
    node.add(nc, nr1, nr2, halo, hit);
    root.add(node);

    const SAM = 128;
    const samples = new Float32Array(SAM * 3);
    for (let sIdx = 0; sIdx < SAM; sIdx++) {
      const pp = curve.getPointAt(sIdx / (SAM - 1));
      samples[sIdx * 3] = pp.x;
      samples[sIdx * 3 + 1] = pp.y;
      samples[sIdx * 3 + 2] = pp.z;
    }
    branches.push({
      outer,
      inner,
      oc,
      ic,
      parts,
      grow: 0,
      nodePop: 0,
      cm,
      off,
      node,
      nc,
      halo,
      nr1,
      nr2,
      hit,
      samples,
      flash: 0,
      flowFlash: 0,
      prev: 0,
      hoverT: 0,
    });
  }
  boltInst.instanceMatrix.needsUpdate = true;
  threadInst.instanceMatrix.needsUpdate = true;
  root.add(boltInst, threadInst);
  // Environment: subtle floor grid, mist, steam, dust, in-pipe bubbles
  function grid(w, h, nx, ny, col) {
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uT: { value: 0 },
          uC: { value: new THREE.Color(col) },
          uN: { value: new THREE.Vector2(nx, ny) },
        },
        vertexShader:
          "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec2 vUv;uniform float uT;uniform vec3 uC;uniform vec2 uN;
          void main(){vec2 f=abs(fract(vUv*uN)-.5);float e=min(.5-f.x,.5-f.y);
          float l=1.-smoothstep(0.,.04,e);
          float fade=1.-smoothstep(.1,.72,length(vUv-.5));
          float sc=smoothstep(.96,1.,sin(vUv.y*8.-uT*.8))*0.6;
          gl_FragColor=vec4(uC*(.35+sc),l*fade*(.55+sc));}`,
      })
    );
  }
  const flr = grid(44, 44, 44, 44, 0x35e0ff);
  flr.rotation.x = -Math.PI / 2;
  flr.position.y = -2.52;
  flr.material.opacity = mobile ? 0.075 : 0.11;
  flr.visible = false;
  scene.add(flr);

  // Soft moving caustics add a restrained wet-metal / water-reflection cue.
  // Kept below the model and omitted on the lowest quality tier.
  const caustics = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    causticsMaterial(0x1e9fcc, mobile ? 0.10 : 0.17)
  );
  caustics.rotation.x = -Math.PI / 2;
  caustics.position.y = -2.495;
  caustics.visible = false;
  scene.add(caustics);

  const mist = [];
  if (level >= 1) {
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: dotTexture(),
          color: 0xfff3e2,
          transparent: true,
          opacity: 0.08,
          depthWrite: false,
        })
      );
      sp.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 8);
      sp.scale.set(6, 6, 1);
      sp.userData.seed = Math.random() * 10;
      scene.add(sp);
      mist.push(sp);
    }
  }

  const NS = mobile ? 10 : 16;
  const steam = [];
  const steamTex = dotTexture();
  const steamSrc = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  for (let i = 0; i < NS; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: steamTex, color: 0xfff6ea, transparent: true, opacity: 0, depthWrite: false })
    );
    sp.userData = { u: Math.random(), e: i % 4, sp: 0.12 + Math.random() * 0.1, dx: Math.random() * 2 - 1 };
    scene.add(sp);
    steam.push(sp);
  }

  const ND = mobile ? 180 : 450;
  const dp = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) {
    dp[i * 3] = (Math.random() - 0.5) * 22;
    dp[i * 3 + 1] = (Math.random() - 0.5) * 12;
    dp[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(
    dg,
    new THREE.PointsMaterial({
      size: 0.05,
      map: dotTexture(),
      color: 0xfff0d6,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  dust.frustumCulled = false;
  scene.add(dust);

  const BPN = level === 2 ? 20 : level === 1 ? 10 : 0;
  const NBUB = NB * BPN;
  const bubT = new Float32Array(NBUB);
  const bubSp = new Float32Array(NBUB);
  const bubPos = new Float32Array(NBUB * 3);
  for (let i = 0; i < NBUB; i++) {
    bubT[i] = Math.random();
    bubSp[i] = 0.05 + Math.random() * 0.08;
  }
  const bubGeo = new THREE.BufferGeometry();
  bubGeo.setAttribute("position", new THREE.BufferAttribute(bubPos, 3));
  const bubbles = new THREE.Points(
    bubGeo,
    new THREE.PointsMaterial({ size: 0.06, map: dotTexture(), color: 0xe8f8ff, transparent: true, opacity: 0.9, depthWrite: false })
  );
  bubbles.frustumCulled = false;
  bubbles.visible = NBUB > 0;
  scene.add(bubbles);

  // Grounded ripples around manifold base + shockwaves + sparks
  const RIPPLES = 6;
  const ripples = [];
  const rippleGeo = new THREE.RingGeometry(0.3, 0.34, 28);
  for (let i = 0; i < RIPPLES; i++) {
    const r = new THREE.Mesh(
      rippleGeo,
      new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, depthWrite: false })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.y = -2.51;
    r.visible = false;
    scene.add(r);
    ripples.push({ m: r, age: 9 });
  }
  function spawnRipple(x, z) {
    for (const r of ripples) {
      if (r.age > 0.8) {
        r.age = 0;
        r.m.visible = true;
        r.m.position.x = x;
        r.m.position.y = -2.47;
        r.m.position.z = z;
        return;
      }
    }
  }

  // A restrained curtain of falling water beads feeds the ground ripples.
  // Counts are intentionally conservative to protect mobile frame time.
  const NDR = mobile ? 12 : 30;
  const dropPos = new Float32Array(NDR * 3);
  const dropSpeed = new Float32Array(NDR);
  function reseedDrop(i, initial = false) {
    const a = rng() * Math.PI * 2;
    const radius = 2.6 + rng() * 2.0;
    const j = i * 3;
    dropPos[j] = Math.cos(a) * radius;
    dropPos[j + 1] = initial ? -0.35 + rng() * 2.5 : 1.7 + rng() * 1.6;
    dropPos[j + 2] = Math.sin(a) * radius;
    dropSpeed[i] = 0.8 + rng() * 1.1;
  }
  for (let i = 0; i < NDR; i++) reseedDrop(i, true);
  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
  const waterDrops = new THREE.Points(
    dropGeo,
    new THREE.PointsMaterial({
      size: mobile ? 0.065 : 0.075,
      map: dotTexture(),
      color: 0x9fd8f7,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.NormalBlending,
    })
  );
  waterDrops.frustumCulled = false;
  scene.add(waterDrops);

  const WAVES = 8;
  const waves = [];
  const waveGeo = new THREE.RingGeometry(0.5, 0.56, 36);
  for (let i = 0; i < WAVES; i++) {
    const w = new THREE.Mesh(
      waveGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffe2b8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    w.visible = false;
    scene.add(w);
    waves.push({ m: w, age: 9 });
  }
  function spawnWave(pos) {
    for (const w of waves) {
      if (w.age > 0.7) {
        w.age = 0;
        w.m.visible = true;
        w.m.position.copy(pos);
        return;
      }
    }
  }

  const NSP = 120;
  const spPos = new Float32Array(NSP * 3);
  const spVel = new Float32Array(NSP * 3);
  const spLife = new Float32Array(NSP).fill(9);
  const spCol = new Float32Array(NSP * 3);
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
  spGeo.setAttribute("color", new THREE.BufferAttribute(spCol, 3));
  const sparks = new THREE.Points(
    spGeo,
    new THREE.PointsMaterial({
      size: 0.12,
      map: sparkTexture(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sparks.frustumCulled = false;
  scene.add(sparks);
  let spCursor = 0;

  function spawnSparks(pos) {
    for (let n = 0; n < 14; n++) {
      const i = (spCursor = (spCursor + 1) % NSP);
      const j = i * 3;
      spPos[j] = pos.x;
      spPos[j + 1] = pos.y;
      spPos[j + 2] = pos.z;
      const a = Math.random() * Math.PI * 2;
      const b = (Math.random() - 0.5) * Math.PI;
      const sp = 1.5 + Math.random() * 2.5;
      spVel[j] = Math.cos(a) * Math.cos(b) * sp;
      spVel[j + 1] = Math.sin(b) * sp;
      spVel[j + 2] = Math.sin(a) * Math.cos(b) * sp;
      spLife[i] = 0;
    }
  }

  const _worldPoint = new THREE.Vector3();
  function triggerNodeDemo(b) {
    // This is an interactive visual demo, not a real customer booking.
    b.flash = 1;
    demoPulses++;
    b.node.getWorldPosition(_worldPoint);
    spawnWave(_worldPoint);
    spawnSparks(_worldPoint);
    spawnRipple(_worldPoint.x, _worldPoint.z);
    drawLCD(lcdGpm, lcdPsi);
  }

  let hovered = -1, frameNo = 0;
  const pointerNdc = new THREE.Vector2(2, 2);
  let pointerInside = false;
  let pointerStart = null;

  function setHovered(next) {
    if (next === hovered) return;
    hovered = next;
    canvas.style.cursor = hovered >= 0 ? "pointer" : "";
  }

  function setPointerNdc(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -(((event.clientY - rect.top) / rect.height) * 2 - 1)
    );
    return true;
  }

  function pickCurrentBranch() {
    raycaster.setFromCamera(pointerNdc, camera);
    const activeHits = [];
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      if (b.node.visible && b.grow > 0.92) activeHits.push(b.hit);
    }
    const hits = raycaster.intersectObjects(activeHits, false);
    return hits.length ? hits[0].object.userData.branch : -1;
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch") return;
    pointerInside = setPointerNdc(event);
  }
  function onPointerLeave() {
    pointerInside = false;
    setHovered(-1);
  }
  function onPointerDown(event) {
    if (!event.isPrimary) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    try { canvas.setPointerCapture(event.pointerId); } catch (_) { /* capture is optional */ }
  }
  function onPointerUp(event) {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
    pointerStart = null;
    if (moved > 12 || !setPointerNdc(event)) return; // don't turn a scroll gesture into a tap
    const hit = pickCurrentBranch();
    if (hit >= 0) triggerNodeDemo(branches[hit]);
  }
  function onPointerCancel() { pointerStart = null; }

  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
  canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
  canvas.addEventListener("pointerup", onPointerUp, { passive: true });
  canvas.addEventListener("pointercancel", onPointerCancel, { passive: true });

  function applyLevel() {
    dust.geometry.setDrawRange(0, level === 0 ? Math.min(150, ND) : ND);
    bubbles.visible = level >= 1 && NBUB > 0;
    flr.visible = level >= 1;
    caustics.visible = level >= 1;
    waterDrops.visible = true;
    dropGeo.setDrawRange(0, level === 0 ? Math.max(4, Math.floor(NDR * 0.4)) : NDR);
    for (const sp of mist) sp.visible = level >= 1;
  }
  applyLevel();
  S.onQuality((lvl) => {
    level = lvl;
    applyLevel();
  });

  let phase = 0, boost = 0, flow = 1;
  const cameraState = { azimuth: CAMERA_TRACK[0][1], radius: CAMERA_TRACK[0][2], height: CAMERA_TRACK[0][3], lookY: CAMERA_TRACK[0][4], fov: CAMERA_TRACK[0][5] };
  S.onFrame((dt, t, p, m) => {
    frameNo++;
    const openV = smooth(0.22, 0.36, p);
    const fill = 0.3 + 0.65 * smooth(0.2, 0.5, p);
    const hv = 1 - smooth(0.12, 0.65, Math.hypot(m.x + 0.34, m.y));
    boost = damp(boost, hv, 3, dt);
    flow = (0.35 + 0.65 * openV) * (1 + boost * 0.8 + p * 0.9);
    phase += dt * (0.16 + p * 0.45 + boost * 0.25) * (0.35 + 0.65 * openV);

    if (frameNo % 2 === 0 && pointerInside) setHovered(pickCurrentBranch());

    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      const g0 = 0.1 + i * 0.035;
      const g = smooth(g0, g0 + 0.3, p);
      b.grow = g;
      b.outer.visible = b.inner.visible = g > 0.002;
      if (g > 0.002) {
        b.outer.geometry.setDrawRange(0, Math.floor((b.oc * g) / 6) * 6);
        b.inner.geometry.setDrawRange(0, Math.floor((b.ic * g) / 6) * 6);
      }
      for (const q of b.parts) {
        const k = clamp01((g - q.at) / 0.06);
        q.o.visible = k > 0;
        if (q.pop) q.o.scale.setScalar(Math.max(0.001, eOB(k)));
      }
      b.nodePop = eOB(clamp01((g - 0.93) / 0.07));
      b.node.visible = b.nodePop > 0.002;
      b.hoverT = damp(b.hoverT, hovered === i ? 1 : 0, 6, dt);
      b.cm.uniforms.uPhase.value = phase;
      b.cm.uniforms.uBoost.value = p * 1.05 + boost * 0.7 + b.hoverT * 1.4 + b.flowFlash * 0.22;
      b.cm.uniforms.uSurge.value = p * 0.72 + b.hoverT + b.flowFlash * 0.18;
      const head = (phase + b.off) % 1;
      if (head < b.prev && b.grow > 0.95) b.flowFlash = 1;
      b.prev = head;
      b.flowFlash = Math.max(0, b.flowFlash - dt * 1.65);
      b.flash = Math.max(0, b.flash - dt * 1.8);
      b.node.scale.setScalar(Math.max(0.001, (1 + b.flash * 0.7 + b.hoverT * 0.25) * b.nodePop));
      b.nc.material.color.set(0x35e0ff).lerp(WHITE, b.flash);
      b.halo.material.opacity = 0.28 + b.flash * 0.58 + b.hoverT * 0.32 + b.flowFlash * 0.18 + Math.sin(t * 2.4 + i) * 0.045;
      const hs = 1.38 + b.flash * 1.15 + b.hoverT * 0.55 + b.flowFlash * 0.18;
      b.halo.scale.set(hs, hs, 1);
      b.nr1.rotation.y += dt * (0.6 + b.hoverT * 2);
      b.nr2.rotation.z += dt * 0.45;
      b.node.rotation.y += dt * 0.6;
    }

    let boltDirty = false;
    for (const r of recs) {
      const v = branches[r.b].grow >= r.at;
      if (v !== r.vis) {
        r.vis = v;
        r.inst.setMatrixAt(r.idx, v ? r.mat : ZERO);
        boltDirty = true;
      }
    }
    if (boltDirty) {
      boltInst.instanceMatrix.needsUpdate = true;
      threadInst.instanceMatrix.needsUpdate = true;
    }

    const stAmt = 0.35 + 0.65 * openV;
    steamSrc[0].set(0, packing.position.y, 0);
    hub.localToWorld(steamSrc[0]);
    for (let k = 0; k < 3; k++) branches[k].node.getWorldPosition(steamSrc[k + 1]);
    for (const sp of steam) {
      const d = sp.userData;
      const src = steamSrc[d.e];
      d.u = (d.u + dt * d.sp * (0.5 + 0.5 * stAmt)) % 1;
      sp.position.set(
        src.x + d.dx * 0.25 * d.u + Math.sin(t + d.dx * 5) * 0.08,
        src.y + d.u * 1.7,
        src.z + d.dx * 0.1 * d.u
      );
      sp.scale.setScalar(0.45 + d.u * 1.5);
      sp.material.opacity =
        Math.sin(Math.PI * d.u) * 0.2 * (d.e === 0 ? stAmt : branches[d.e - 1].grow > 0.9 ? 1 : 0);
    }

    if (bubbles.visible) {
      for (let i = 0; i < NBUB; i++) {
        bubT[i] += bubSp[i] * dt * flow;
        if (bubT[i] > 1) bubT[i] -= 1;
        const b = branches[i % NB];
        const SAM = 128;
        const f = bubT[i] * b.grow * (SAM - 1);
        const i0 = f | 0;
        const fr = f - i0;
        const i1 = Math.min(SAM - 1, i0 + 1);
        const s = b.samples;
        const j = i * 3;
        bubPos[j] = s[i0 * 3] + (s[i1 * 3] - s[i0 * 3]) * fr;
        bubPos[j + 1] = s[i0 * 3 + 1] + (s[i1 * 3 + 1] - s[i0 * 3 + 1]) * fr;
        bubPos[j + 2] = s[i0 * 3 + 2] + (s[i1 * 3 + 2] - s[i0 * 3 + 2]) * fr;
      }
      bubGeo.attributes.position.needsUpdate = true;
    }

    const press = 0.5 + 0.4 * Math.sin(t * 1.2) + p * 0.3 + boost * 0.2;
    for (const g of [gaugeA, gaugeB]) {
      const target = -0.75 + Math.min(1.5, press * (g === gaugeA ? 1 : 0.85)) * 1.5;
      const u = g.userData;
      u.vel += (target - u.pos) * 14 * dt - u.vel * 6 * dt;
      u.pos += u.vel * dt;
      u.needle.rotation.z = u.pos;
    }

    impeller.rotation.y += dt * flow * 7;
    lcdClock += dt;
    if (lcdClock > 0.25) {
      lcdClock = 0;
      drawLCD(8 + flow * 6 + Math.sin(t * 2.1) * 0.6, 45 + press * 20 + Math.sin(t * 3.3) * 1.5);
    }

    ringA.rotation.y += dt * 0.5;
    ringB.rotation.z += dt * 0.35;
    ringC.rotation.x += dt * 0.22;

    const ex = smooth(0.05, 0.2, p) * (1 - smooth(0.24, 0.36, p));
    wheel.rotation.y = openV * Math.PI * 5 + t * 0.15;
    wheel.position.y = 1.5 + 1.5 * ex;
    stem.position.y = 1.1 + 1.0 * ex;
    packing.position.y = 0.95 + 0.5 * ex;
    hubFlange.position.y = -1 - 0.6 * ex;
    hubBolts.position.y = -0.6 * ex;
    ringA.scale.setScalar(1 + 0.22 * ex);
    ringB.scale.setScalar(1 + 0.32 * ex);
    ringC.scale.setScalar(1 + 0.42 * ex);

    const L = -0.72 + 1.32 * fill;
    wPlane.constant = L * 0.7;
    hubSurf.position.y = L;
    hubSurf.scale.setScalar(Math.sqrt(Math.max(0.001, 0.64 - L * L)) * (1 + Math.sin(t * 2) * 0.012));
    hubSurf.rotation.y = t * 0.2;
    hubCage.rotation.y -= dt * 0.4;
    hubCage.rotation.x += dt * 0.15;
    hubCore.scale.setScalar(1 + Math.sin(t * 3) * 0.06 + boost * 0.12);
    hubHalo.material.opacity = 0.4 + boost * 0.3 + Math.sin(t * 2.5) * 0.08;
    hubL.intensity = 35 + boost * 25 + p * 20;
    orbit.position.set(Math.cos(t * 0.35) * 6, 2 + Math.sin(t * 0.5), Math.sin(t * 0.35) * 6);
    key.color.setHex(0xffe2b8).lerp(WHITE, openV * 0.22);
    const exposureTarget = 0.97 + 0.045 * openV + 0.012 * boost;
    renderer.toneMappingExposure = S.reduce
      ? exposureTarget
      : damp(renderer.toneMappingExposure, exposureTarget, 2.6, dt);

    flr.material.uniforms.uT.value = t;
    caustics.material.uniforms.uT.value = t;
    caustics.material.uniforms.uW.value = (mobile ? 0.10 : 0.17) * (0.55 + openV * 0.45);
    dust.rotation.y = t * 0.012;
    for (const sp of mist) {
      sp.position.x += Math.sin(t * 0.1 + sp.userData.seed) * dt * 0.2;
      sp.position.y += dt * 0.05;
      if (sp.position.y > 4) sp.position.y = -4;
    }
    // Gentle product turntable drift; the camera does the main cinematic travel.
    root.rotation.y = Math.sin(t * 0.12) * 0.018;

    for (let i = 0; i < NDR; i++) {
      const j = i * 3;
      dropPos[j + 1] -= dropSpeed[i] * dt * (0.75 + openV * 0.45);
      if (dropPos[j + 1] < -2.43) {
        spawnRipple(dropPos[j], dropPos[j + 2]);
        reseedDrop(i, false);
      }
    }
    dropGeo.attributes.position.needsUpdate = true;

    for (const r of ripples) {
      if (r.age < 0.8) {
        r.age += dt;
        const k = r.age / 0.8;
        r.m.scale.setScalar(0.4 + k * 2.4);
        r.m.material.opacity = (1 - k) * 0.5;
      } else {
        r.m.visible = false;
      }
    }

    for (const w of waves) {
      if (w.age < 0.7) {
        w.age += dt;
        const k = w.age / 0.7;
        w.m.scale.setScalar(0.5 + k * 3.2);
        w.m.material.opacity = (1 - k) * 0.8;
        w.m.lookAt(camera.position);
      } else {
        w.m.visible = false;
      }
    }

    let sparkDirty = false;
    for (let i = 0; i < NSP; i++) {
      if (spLife[i] < 1) {
        sparkDirty = true;
        spLife[i] += dt;
        const j = i * 3;
        spVel[j + 1] -= 3 * dt;
        spPos[j] += spVel[j] * dt;
        spPos[j + 1] += spVel[j + 1] * dt;
        spPos[j + 2] += spVel[j + 2] * dt;
        const f = 1 - spLife[i];
        spCol[j] = 0.94 * f;
        spCol[j + 1] = 0.88 * f;
        spCol[j + 2] = 1.0 * f;
      } else {
        spCol[i * 3] = spCol[i * 3 + 1] = spCol[i * 3 + 2] = 0;
      }
    }
    if (sparkDirty) {
      spGeo.attributes.position.needsUpdate = true;
      spGeo.attributes.color.needsUpdate = true;
    }

    const [targetAz, targetRadius, targetY, targetLookY, targetFov] = track(p, CAMERA_TRACK);
    const cameraBlend = S.reduce ? 1 : 1 - Math.exp(-dt * 6.8);
    cameraState.azimuth += (targetAz - cameraState.azimuth) * cameraBlend;
    cameraState.radius += (targetRadius - cameraState.radius) * cameraBlend;
    cameraState.height += (targetY - cameraState.height) * cameraBlend;
    cameraState.lookY += (targetLookY - cameraState.lookY) * cameraBlend;
    cameraState.fov += (targetFov - cameraState.fov) * cameraBlend;

    const pointerX = Math.max(-1, Math.min(1, m.x));
    const pointerY = Math.max(-1, Math.min(1, m.y));
    const idleOrbit = S.reduce ? 0 : Math.sin(t * 0.16) * 0.012;
    const azimuth = cameraState.azimuth + pointerX * 0.045 + idleOrbit;
    const portrait = camera.aspect < 1;
    const radius = cameraState.radius * (portrait ? 1.42 : 1);
    const eyeY = cameraState.height - pointerY * (portrait ? 0.08 : 0.13);

    camera.position.set(Math.sin(azimuth) * radius, eyeY, Math.cos(azimuth) * radius);
    camera.lookAt(0, cameraState.lookY, 0);
    const desiredFov = cameraState.fov + (portrait ? 1.5 : 0);
    if (Math.abs(camera.fov - desiredFov) > 0.015) {
      camera.fov = desiredFov;
      camera.updateProjectionMatrix();
    }
    // Keep desktop copy space clear while centring the complete assembly on phones.
    camera.projectionMatrix.elements[8] = portrait ? 0 : 0.34;
    camera.projectionMatrix.elements[9] = portrait ? -0.22 : 0;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  });

  // Warm the complete model after all geometry, textures and shaders are present.
  S.warmUp();
  S.render();

  const coreDispose = S.dispose.bind(S);
  let moduleDisposed = false;
  S.dispose = () => {
    if (moduleDisposed) return;
    moduleDisposed = true;
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerCancel);
    canvas.style.cursor = "";
    coreDispose();
  };
  return S;
}
