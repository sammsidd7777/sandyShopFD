/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Maximize2,
  Minimize2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { imageUrl } from "../../lib/api";

const CAMERA_PRESETS = [
  { id: "front", label: "FRONT", phi: 0, theta: 1.48, distFactor: 1.0 },
  { id: "side", label: "SIDE", phi: Math.PI / 2, theta: 1.45, distFactor: 1.05 },
  { id: "back", label: "BACK", phi: Math.PI, theta: 1.48, distFactor: 1.0 },
  { id: "detail", label: "DETAIL", phi: 0.35, theta: 1.25, distFactor: 0.62 },
];

/**
 * Interactive Three.js GLB/GLTF 3D Product Viewer.
 * Dynamically imports Three.js, GLTFLoader, OrbitControls & RoomEnvironment so the
 * storefront's initial bundle stays fast. Includes an editorial high-res fallback
 * whenever a product does not yet have a 3D GLB/GLTF model URL or WebGL is unavailable.
 */
const Product3DViewer = ({
  modelUrl = "",
  images = [],
  productName = "Product",
  className = "",
}) => {
  const hostRef = useRef(null);
  const viewerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const baseDistRef = useRef(3.2);
  const targetGoalRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);
  const [activePreset, setActivePreset] = useState("front");
  const [loadProgress, setLoadProgress] = useState(0);
  const [status, setStatus] = useState(modelUrl ? "loading" : "fallback"); // "loading" | "ready" | "error" | "fallback"
  const [errorText, setErrorText] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fallback multi-angle editorial inspection state
  const [imgIdx, setImgIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const dragStartRef = useRef(null);

  const resolvedModelUrl = modelUrl ? imageUrl(modelUrl) : "";

  useEffect(() => {
    setImgIdx(0);
    setZoom(1);
    setActivePreset("front");
  }, [productName, resolvedModelUrl]);

  useEffect(() => {
    if (!resolvedModelUrl) {
      setStatus("fallback");
      return undefined;
    }

    const container = hostRef.current;
    if (!container) return undefined;

    let cancelled = false;
    let renderer;
    let frameId;
    let resizeObserver;
    let pmrem;
    let envTex;
    let loadedModel;
    let controls;

    setStatus("loading");
    setLoadProgress(0);
    setErrorText("");

    (async () => {
      try {
        const [THREE, { OrbitControls }, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/controls/OrbitControls.js"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]);

        if (cancelled || !hostRef.current) return;

        const width = Math.max(1, container.clientWidth);
        const height = Math.max(1, container.clientHeight);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf4f2ee);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 100);
        camera.position.set(0, 0.2, 3.2);
        cameraRef.current = camera;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        // Soft studio lighting environment
        pmrem = new THREE.PMREMGenerator(renderer);
        envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(3.5, 5, 4);
        keyLight.castShadow = true;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xf6f3ec, 0.65);
        fillLight.position.set(-4, 2, -2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.45);
        rimLight.position.set(0, 3, -5);
        scene.add(rimLight);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.enablePan = false;
        controls.minDistance = 0.8;
        controls.maxDistance = 8.5;
        controls.autoRotate = autoRotateRef.current;
        controls.autoRotateSpeed = 1.15;
        controls.addEventListener("start", () => {
          targetGoalRef.current = null;
        });
        controlsRef.current = controls;

        // Subtle studio floor plane
        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(6, 48),
          new THREE.ShadowMaterial({ opacity: 0.12 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.9;
        floor.receiveShadow = true;
        scene.add(floor);

        const loader = new GLTFLoader();
        loader.setCrossOrigin("anonymous");
        loader.load(
          resolvedModelUrl,
          (gltf) => {
            if (cancelled) return;
            loadedModel = gltf.scene;
            loadedModel.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            // Auto-center and normalize scale so any garment/object GLB frames beautifully
            const box = new THREE.Box3().setFromObject(loadedModel);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const normScale = 1.8 / maxDim;
            loadedModel.scale.setScalar(normScale);
            loadedModel.position.set(
              -center.x * normScale,
              -center.y * normScale,
              -center.z * normScale
            );
            floor.position.y = -(size.y * normScale) / 2 - 0.02;
            scene.add(loadedModel);

            const dist = 3.15;
            baseDistRef.current = dist;
            camera.position.set(0, 0.25, dist);
            controls.target.set(0, 0, 0);
            controls.update();
            setLoadProgress(100);
            setStatus("ready");
          },
          (evt) => {
            if (!cancelled && evt.total > 0) {
              setLoadProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
            }
          },
          () => {
            if (cancelled) return;
            setErrorText("3D model file could not be loaded. Displaying studio photography instead.");
            setStatus("error");
          }
        );

        resizeObserver = new ResizeObserver(() => {
          if (!container || cancelled) return;
          const w = Math.max(1, container.clientWidth);
          const h = Math.max(1, container.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        resizeObserver.observe(container);

        const spherical = new THREE.Spherical();
        const animate = () => {
          if (cancelled) return;
          frameId = requestAnimationFrame(animate);

          if (targetGoalRef.current && controls) {
            const goal = targetGoalRef.current;
            const offset = camera.position.clone().sub(controls.target);
            spherical.setFromVector3(offset);
            spherical.theta += (goal.phi - spherical.theta) * 0.1;
            spherical.phi += (goal.theta - spherical.phi) * 0.1;
            spherical.radius += (goal.radius - spherical.radius) * 0.1;
            offset.setFromSpherical(spherical);
            camera.position.copy(controls.target).add(offset);
            if (
              Math.abs(goal.phi - spherical.theta) < 0.01 &&
              Math.abs(goal.theta - spherical.phi) < 0.01 &&
              Math.abs(goal.radius - spherical.radius) < 0.02
            ) {
              targetGoalRef.current = null;
            }
          }

          controls.update();
          renderer.render(scene, camera);
        };
        animate();
      } catch {
        if (!cancelled) {
          setErrorText("WebGL 3D engine is unavailable on this device. Showing high-resolution studio images.");
          setStatus("error");
        }
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      controls?.dispose();
      envTex?.dispose?.();
      pmrem?.dispose?.();
      if (loadedModel) {
        loadedModel.traverse((child) => {
          if (child.isMesh) {
            child.geometry?.dispose?.();
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m?.dispose?.());
            } else {
              child.material?.dispose?.();
            }
          }
        });
      }
      renderer?.dispose?.();
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [resolvedModelUrl]);

  // Keep autoRotate synced without rebuilding scene
  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  const applyPreset = useCallback((preset) => {
    setActivePreset(preset.id);
    if (controlsRef.current && cameraRef.current) {
      targetGoalRef.current = {
        phi: preset.phi,
        theta: preset.theta,
        radius: baseDistRef.current * preset.distFactor,
      };
    } else if (images.length > 0) {
      const idxMap = { front: 0, side: 1, back: 2, detail: 0 };
      setImgIdx((idxMap[preset.id] ?? 0) % images.length);
      setZoom(preset.id === "detail" ? 1.55 : 1);
    }
  }, [images.length]);

  const zoomCamera = (factor) => {
    if (controlsRef.current && cameraRef.current) {
      const cam = cameraRef.current;
      const tgt = controlsRef.current.target;
      const dir = cam.position.clone().sub(tgt).multiplyScalar(factor);
      const len = dir.length();
      if (len >= 0.9 && len <= 7.5) {
        cam.position.copy(tgt).add(dir);
      }
    } else {
      setZoom((z) => Math.min(2.4, Math.max(1, Number((z / factor).toFixed(2)))));
    }
  };

  const resetView = () => {
    setActivePreset("front");
    setZoom(1);
    setImgIdx(0);
    if (controlsRef.current && cameraRef.current) {
      targetGoalRef.current = { phi: 0, theta: 1.48, radius: baseDistRef.current };
    }
  };

  const toggleFullscreen = async () => {
    const el = viewerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const show3DCanvas = Boolean(resolvedModelUrl) && (status === "loading" || status === "ready");
  const currentImg = images[imgIdx] || images[0] || "";

  return (
    <div ref={viewerRef} className={`studio-3d-shell${isFullscreen ? " fullscreen" : ""} ${className}`.trim()}>
      <div className="studio-3d-stage">
        {show3DCanvas ? (
          <>
            <div ref={hostRef} className="studio-3d-canvas-host" aria-label={`Interactive 3D view of ${productName}`} />
            {status === "loading" && (
              <div className="studio-3d-loader" role="status">
                <Box size={22} strokeWidth={1.3} />
                <span>LOADING 3D GARMENT · {loadProgress}%</span>
                <div className="studio-3d-bar">
                  <span style={{ transform: `scaleX(${Math.max(0.08, loadProgress / 100)})` }} />
                </div>
              </div>
            )}
          </>
        ) : (
          <div
            className="studio-3d-fallback"
            onPointerDown={(e) => {
              if (images.length > 1) dragStartRef.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (dragStartRef.current !== null && images.length > 1) {
                const delta = e.clientX - dragStartRef.current;
                if (Math.abs(delta) > 48) {
                  setImgIdx((prev) => (prev + (delta > 0 ? 1 : -1) + images.length) % images.length);
                  dragStartRef.current = e.clientX;
                }
              }
            }}
            onPointerUp={() => { dragStartRef.current = null; }}
            onPointerLeave={() => { dragStartRef.current = null; }}
          >
            {currentImg ? (
              <img
                src={imageUrl(currentImg)}
                alt={productName}
                draggable={false}
                style={{ transform: `scale(${zoom})` }}
              />
            ) : (
              <div className="lux-img-placeholder">SANDY.</div>
            )}
            <div className="studio-3d-fallback-note">
              <Box size={13} strokeWidth={1.5} />
              <span>
                {errorText || "High-resolution multi-angle studio view · Attach a .glb/.gltf model in Admin to activate full 360° 3D mesh"}
              </span>
            </div>
            {images.length > 1 && (
              <span className="studio-3d-drag-badge">
                <MoveHorizontal size={12} /> DRAG ANGLES ({imgIdx + 1}/{images.length})
              </span>
            )}
          </div>
        )}

        <div className="studio-3d-badge">
          <Box size={12} strokeWidth={1.6} />
          <span>{show3DCanvas ? "INTERACTIVE 3D · GLB" : "STUDIO INSPECTION"}</span>
        </div>

        <button
          type="button"
          className="studio-3d-fs-btn"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
      </div>

      {/* Minimal Luxury 3D Control Bar */}
      <div className="studio-3d-controls">
        <div className="studio-3d-presets" role="group" aria-label="Camera angles">
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={activePreset === preset.id ? "active" : ""}
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="studio-3d-tools">
          {show3DCanvas && (
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              aria-label={autoRotate ? "Pause rotation" : "Play auto rotation"}
              title={autoRotate ? "Pause rotation" : "Play auto rotation"}
            >
              {autoRotate ? <Pause size={14} /> : <Play size={14} />}
            </button>
          )}
          <button type="button" onClick={() => zoomCamera(0.8)} aria-label="Zoom in" title="Zoom in">
            <ZoomIn size={14} />
          </button>
          <button type="button" onClick={() => zoomCamera(1.25)} aria-label="Zoom out" title="Zoom out">
            <ZoomOut size={14} />
          </button>
          <button type="button" onClick={resetView} aria-label="Reset camera" title="Reset view">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Product3DViewer;
