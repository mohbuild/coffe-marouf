import { BH, FLAVOURS, clamp } from './data';
import { createPouchBackCanvas, createPouchFrontCanvas } from './pouchArt';

export interface BarState {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  sx: number;
  sy: number;
  shadow: number;
}

interface BarSlot {
  group: any;
  frontMesh: any;
  backMesh: any;
  frontMat: any;
  backMat: any;
  shadowMesh: any;
  shadowMat: any;
  flavourIdx: number;
  heroOffsetK: number | null;
}

const DEG2RAD = Math.PI / 180;

function createShadowTexture(THREE: any) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.save();
  ctx.translate(64, 128);
  ctx.scale(1, 2);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 62);
  grad.addColorStop(0, 'rgba(30,18,40,0.55)');
  grad.addColorStop(0.5, 'rgba(30,18,40,0.22)');
  grad.addColorStop(1, 'rgba(30,18,40,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(-64, -64, 128, 128);
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBarGeometries(THREE: any) {
  const frontGeo = new THREE.PlaneGeometry(1, BH, 30, 64);
  const backGeo = new THREE.PlaneGeometry(1, BH, 30, 64);
  const CR = 0.062;

  const displace = (geo: any, sign: number, mirrorU: boolean) => {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      const ex = Math.abs(2 * u - 1);
      const ev = Math.min(v, 1 - v);

      let z: number;
      if (ev < CR) {
        z = 0.006 + 0.006 * Math.abs(Math.sin(u * Math.PI * 34));
      } else {
        const across = Math.pow(Math.max(0, 1 - Math.pow(ex, 2.6)), 0.62);
        const along = Math.pow(clamp((ev - CR) / 0.11, 0, 1), 0.7);
        z =
          0.012 +
          0.118 * across * along +
          0.004 * Math.sin(23 * u + 31 * v) * across;
      }

      pos.setZ(i, sign * z);
      if (mirrorU) {
        uv.setX(i, 1 - u);
      }
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
  };

  displace(frontGeo, 1, false);
  displace(backGeo, -1, true);

  const idx = backGeo.index;
  if (idx) {
    const arr = idx.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    idx.needsUpdate = true;
  }

  frontGeo.computeVertexNormals();
  backGeo.computeVertexNormals();
  frontGeo.computeBoundingBox();
  frontGeo.computeBoundingSphere();
  backGeo.computeBoundingBox();
  backGeo.computeBoundingSphere();

  return { frontGeo, backGeo };
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export class BarEngine {
  private THREE: any = null;
  private renderer: any = null;
  private scene: any = null;
  private camera: any = null;
  private raycaster: any = null;
  private mouseNDC: any = null;
  private envRT: any = null;
  private frontGeo: any = null;
  private backGeo: any = null;
  private shadowGeo: any = null;
  private shadowTex: any = null;
  private frontTextures: any[] = [];
  private backTextures: any[] = [];
  private pool: BarSlot[] = [];
  public traveller: BarSlot | null = null;
  public ready = false;
  public isSoftwareGl = false;
  private vw = 1440;
  private vh = 900;
  private disposed = false;

  async init(
    canvas: HTMLCanvasElement,
    onTexturesReady?: (frontUrls: string[]) => void,
  ) {
    const threeSpec = 'three';
    const roomEnvSpec = 'three/addons/environments/RoomEnvironment.js';
    const [THREE, { RoomEnvironment }] = await Promise.all([
      import(/* @vite-ignore */ threeSpec),
      import(/* @vite-ignore */ roomEnvSpec),
    ]);
    if (this.disposed) return;

    this.THREE = THREE;

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xfef9f2, 0x4c3b2f, 0.64);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e8, 1.15);
    key.position.set(-0.6, 0.95, 1.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffe1be, 0.55);
    rim.position.set(1.2, 0.4, -1.1);
    scene.add(rim);

    this.camera = new THREE.PerspectiveCamera(40, 1, 10, 8000);
    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2();

    const { frontGeo, backGeo } = buildBarGeometries(THREE);
    this.frontGeo = frontGeo;
    this.backGeo = backGeo;
    this.shadowGeo = new THREE.PlaneGeometry(1.25, 1.04 * BH);
    this.shadowTex = createShadowTexture(THREE);

    for (let i = 0; i < 11; i++) {
      this.pool.push(this.createBarSlot());
    }
    this.traveller = this.createBarSlot();

    this.resize(window.innerWidth, window.innerHeight);

    const fontsPromise = Promise.all([
      document.fonts.load('900 48px "Cairo"'),
      document.fonts.load('800 36px "Cairo"'),
      document.fonts.load('500 20px "IBM Plex Sans Arabic"'),
      document.fonts.load('700 20px "IBM Plex Sans Arabic"'),
      document.fonts.load('400 20px "DM Mono"'),
    ]).catch(() => undefined);

    const photosPromise = Promise.all(FLAVOURS.map((f) => loadImage(f.imageUrl)));

    const [photos] = await Promise.all([photosPromise, fontsPromise]);
    if (this.disposed) return;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const frontUrls: string[] = [];

    this.frontTextures = FLAVOURS.map((f, idx) => {
      const c = createPouchFrontCanvas(f, photos[idx]);
      frontUrls.push(c.toDataURL('image/png'));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      tex.needsUpdate = true;
      return tex;
    });

    this.backTextures = FLAVOURS.map((f) => {
      const c = createPouchBackCanvas(f);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      tex.needsUpdate = true;
      return tex;
    });

    this.ready = true;
    for (const slot of this.pool) {
      if (slot.flavourIdx >= 0) this.applyFlavour(slot, slot.flavourIdx);
    }
    if (this.traveller && this.traveller.flavourIdx >= 0) {
      this.applyFlavour(this.traveller, this.traveller.flavourIdx);
    }
    onTexturesReady?.(frontUrls);
  }

  private createBarSlot(): BarSlot {
    const THREE = this.THREE;
    const frontMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.5,
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.42,
    });
    const backMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.5,
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.42,
    });

    const frontMesh = new THREE.Mesh(this.frontGeo, frontMat);
    const backMesh = new THREE.Mesh(this.backGeo, backMat);

    const group = new THREE.Group();
    group.add(frontMesh);
    group.add(backMesh);
    group.visible = false;
    this.scene.add(group);

    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const shadowMesh = new THREE.Mesh(this.shadowGeo, shadowMat);
    shadowMesh.renderOrder = -1;
    shadowMesh.visible = false;
    this.scene.add(shadowMesh);

    return {
      group,
      frontMesh,
      backMesh,
      frontMat,
      backMat,
      shadowMesh,
      shadowMat,
      flavourIdx: -1,
      heroOffsetK: null,
    };
  }

  private applyFlavour(slot: BarSlot, flavIdx: number) {
    slot.flavourIdx = flavIdx;
    if (!this.ready) return;
    const fTex = this.frontTextures[flavIdx];
    const bTex = this.backTextures[flavIdx];
    if (slot.frontMat.map !== fTex) {
      slot.frontMat.map = fTex;
      slot.frontMat.needsUpdate = true;
    }
    if (slot.backMat.map !== bTex) {
      slot.backMat.map = bTex;
      slot.backMat.needsUpdate = true;
    }
  }

  resize(vw: number, vh: number) {
    this.vw = Math.max(1, vw);
    this.vh = Math.max(1, vh);
    if (!this.renderer || !this.camera) return;

    const canvas = this.renderer.domElement as HTMLCanvasElement;
    canvas.style.height = `${this.vh}px`;

    const dpr = this.isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, this.vw < 820 ? 1.75 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.vw, this.vh, false);

    const D = clamp(
      1500 * Math.min(this.vw / 1440, this.vh / 900),
      1000,
      2200,
    );
    this.camera.position.set(0, 0, D);
    this.camera.fov = (2 * Math.atan(this.vh / 2 / D) * 180) / Math.PI;
    this.camera.aspect = this.vw / this.vh;
    this.camera.near = 10;
    this.camera.far = 4 * D;
    this.camera.updateProjectionMatrix();
  }

  getPoolSlot(index: number): BarSlot | null {
    return this.pool[index] ?? null;
  }

  hidePoolFrom(startIndex: number) {
    for (let i = startIndex; i < this.pool.length; i++) {
      const s = this.pool[i];
      s.group.visible = false;
      s.shadowMesh.visible = false;
      s.heroOffsetK = null;
    }
  }

  placeBar(
    slot: BarSlot | null,
    flavIdx: number,
    state: BarState,
    heroOffsetK: number | null = null,
  ) {
    if (!slot) return;
    this.applyFlavour(slot, flavIdx);
    slot.heroOffsetK = heroOffsetK;

    if (!this.ready || state.op <= 0.01) {
      slot.group.visible = false;
      slot.shadowMesh.visible = false;
      return;
    }

    slot.group.visible = true;
    slot.group.position.set(
      state.x - this.vw / 2,
      this.vh / 2 - state.y,
      state.z,
    );

    const baseScale = state.h / BH;
    slot.group.scale.set(
      baseScale * state.sx,
      baseScale * state.sy,
      baseScale,
    );
    slot.group.rotation.order = 'ZYX';
    slot.group.rotation.set(
      state.rx * DEG2RAD,
      state.ry * DEG2RAD,
      -state.rz * DEG2RAD,
    );

    slot.frontMat.opacity = state.op;
    slot.backMat.opacity = state.op;

    if (state.shadow > 0.01) {
      slot.shadowMesh.visible = true;
      slot.shadowMesh.position.set(
        state.x - this.vw / 2,
        this.vh / 2 - (state.y + 0.05 * state.h),
        state.z - 0.32 * state.h,
      );
      slot.shadowMesh.rotation.set(0, 0, -state.rz * DEG2RAD);
      slot.shadowMesh.scale.set(
        baseScale * state.sx * Math.max(0.3, Math.abs(Math.cos(state.ry * DEG2RAD))),
        baseScale * state.sy,
        1,
      );
      slot.shadowMat.opacity = 0.5 * state.op * state.shadow;
    } else {
      slot.shadowMesh.visible = false;
    }
  }

  raycastHeroBars(clientX: number, clientY: number): number | null {
    if (!this.ready || !this.camera || !this.raycaster) return null;
    this.mouseNDC.x = (clientX / this.vw) * 2 - 1;
    this.mouseNDC.y = -(clientY / this.vh) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);

    const targets: any[] = [];
    const offsetMap = new Map<any, number>();

    const checkSlot = (slot: BarSlot | null) => {
      if (!slot || !slot.group.visible || slot.heroOffsetK === null) return;
      targets.push(slot.frontMesh, slot.backMesh);
      offsetMap.set(slot.frontMesh, slot.heroOffsetK);
      offsetMap.set(slot.backMesh, slot.heroOffsetK);
    };

    checkSlot(this.traveller);
    for (const s of this.pool) checkSlot(s);

    if (targets.length === 0) return null;
    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length === 0) return null;
    return offsetMap.get(hits[0].object) ?? null;
  }

  render() {
    if (!this.renderer || !this.scene || !this.camera) return;
    const gl = this.renderer.getContext();
    if (gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) return;
    this.renderer.render(this.scene, this.camera);
  }

  afterDraw(cb: () => void): number {
    if (!this.renderer) return window.setTimeout(cb, 80);
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        window.setTimeout(cb, 80);
      }
    };
    return window.setTimeout(poll, 5);
  }

  dispose() {
    this.disposed = true;
    this.frontGeo?.dispose();
    this.backGeo?.dispose();
    this.shadowGeo?.dispose();
    this.shadowTex?.dispose();
    this.frontTextures.forEach((t) => t.dispose());
    this.backTextures.forEach((t) => t.dispose());
    this.envRT?.dispose();
    for (const s of [...this.pool, this.traveller]) {
      if (!s) continue;
      s.frontMat.dispose();
      s.backMat.dispose();
      s.shadowMat.dispose();
    }
    this.renderer?.dispose();
  }
}
