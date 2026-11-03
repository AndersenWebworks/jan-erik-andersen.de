// Eintrag für das gebaute Bündel vendor/three.min.js (three.js r186 + die fünf Nachbearbeitungs-Durchgänge der Seite), nur die Namen, die die Seite braucht.
// Die Quellen (three.module.js, three.core.js, addons/) bleiben unverändert daneben liegen; die Seite lädt nur das Bündel (Importmap in index.html).
// Bauen (im Seitenordner entwurf-2026-11/seite/, esbuild 0.25 lokal, nicht global installiert):
//   esbuild vendor/three-eintrag.js --bundle --minify --format=esm --target=es2022 --legal-comments=none "--banner:js=/* three.js r186 (MIT, Copyright 2010-2026 three.js authors, vendor/LICENSE), gebündelt aus vendor/three-eintrag.js */" --alias:three=./vendor/three.module.js --outfile=vendor/three.min.js
// Auch die Prüfwerkzeuge (werkzeug/*.mjs, über window.__seite.THREE) brauchen ihre Namen hier (Triangle). Braucht die Seite einen weiteren three-Namen (THREE.Name in einem Szenenmodul), hier ergänzen und neu bauen: fehlt er, ist er zur Laufzeit undefined.
export {
  Box3, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CustomBlending, CylinderGeometry, DepthTexture,
  DoubleSide, DynamicDrawUsage, EdgesGeometry, Float32BufferAttribute, FrontSide, Group, HalfFloatType, LineBasicMaterial, LineLoop, LineSegments, LinearFilter,
  LinearMipmapLinearFilter, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, NearestFilter, NeutralToneMapping, NoToneMapping, Object3D, OneFactor,
  OneMinusSrcAlphaFactor, OrthographicCamera, PerspectiveCamera, Plane, PlaneGeometry, Quaternion, Raycaster, RingGeometry, SRGBColorSpace, Scene, ShaderMaterial,
  TubeGeometry, Triangle, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer
} from "./three.module.js";
export { EffectComposer } from "./addons/postprocessing/EffectComposer.js";
export { RenderPass } from "./addons/postprocessing/RenderPass.js";
export { ShaderPass } from "./addons/postprocessing/ShaderPass.js";
export { OutputPass } from "./addons/postprocessing/OutputPass.js";
export { SMAAPass } from "./addons/postprocessing/SMAAPass.js";
export { Pass, FullScreenQuad } from "./addons/postprocessing/Pass.js";
