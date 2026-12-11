"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PANEL_H, PANEL_W } from "@/lib/tunnel";
import { focusBus } from "@/lib/focusBus";
import { ATLAS_COLS, type Atlas } from "./atlas";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec2 uGrid;
  uniform float uTile;
  varying vec2 vUv;
  void main() {
    float col = mod(uTile, uGrid.x);
    float row = floor(uTile / uGrid.x);
    vec2 v = clamp(vUv, 0.004, 0.996);
    vec2 uv = (vec2(col, uGrid.y - 1.0 - row) + v) / uGrid;
    gl_FragColor = vec4(texture2D(uAtlas, uv).rgb, 1.0);
  }
`;

const DURATION = 1.1; // seconds to fly between the wall and the camera
const DISTANCE = 9; // how far in front of the camera the card floats
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

const defaultRaycast = THREE.Mesh.prototype.raycast;
const noRaycast = () => { };

export default function FocusCard({ atlas, animate }: { atlas: Atlas; animate: boolean }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const progress = useRef(0); // 0 = on the wall, 1 = in front of the camera
    const version = useRef(-1);
    const shown = useRef(false);
    const v = useRef({
        target: new THREE.Vector3(),
        fwd: new THREE.Vector3(),
        right: new THREE.Vector3(),
        up: new THREE.Vector3(),
    });

    const geometry = useMemo(() => new THREE.PlaneGeometry(PANEL_W, PANEL_H), []);
    const material = useMemo(
        () =>
            new THREE.ShaderMaterial({
                vertexShader,
                fragmentShader,
                uniforms: {
                    uAtlas: { value: atlas.texture },
                    uGrid: { value: new THREE.Vector2(ATLAS_COLS, atlas.rows) },
                    uTile: { value: 0 },
                },
            }),
        [atlas]
    );

    useEffect(() => {
        return () => {
            geometry.dispose();
            material.dispose();
        };
    }, [geometry, material]);

    useFrame((state, dt) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        const { target, fwd, right, up } = v.current;

        // a new card was picked: start from the wall again
        if (focusBus.active && version.current !== focusBus.version) {
            version.current = focusBus.version;
            progress.current = 0;
            shown.current = true;
            material.uniforms.uTile.value = focusBus.tile;
        }

        // move progress towards 1 (focus) or 0 (back on the wall)
        const goal = focusBus.active ? 1 : 0;
        const step = animate ? dt / DURATION : 1;
        const diff = goal - progress.current;
        progress.current += Math.sign(diff) * Math.min(Math.abs(diff), step);

        // card is back on the wall: hide it and show the real panel again
        if (!focusBus.active && progress.current <= 0 && shown.current) {
            shown.current = false;
            focusBus.onReturned?.();
        }

        mesh.visible = shown.current;
        mesh.raycast = shown.current ? defaultRaycast : noRaycast;
        if (!shown.current) return;

        // where the card should end up: floating in front of the camera
        const cam = state.camera as THREE.PerspectiveCamera;
        const aspect = state.size.width / state.size.height;
        const visH = 2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
        const visW = visH * aspect;
        const wide = aspect > 1.2;
        const scale = Math.min(
            (visW * (wide ? 0.5 : 0.8)) / PANEL_W,
            (visH * 0.55) / PANEL_H
        );

        cam.getWorldDirection(fwd);
        right.set(1, 0, 0).applyQuaternion(cam.quaternion);
        up.set(0, 1, 0).applyQuaternion(cam.quaternion);
        target
            .copy(cam.position)
            .addScaledVector(fwd, DISTANCE)
            .addScaledVector(right, wide ? -visW * 0.13 : 0)
            .addScaledVector(up, wide ? visH * 0.02 : visH * 0.14);

        const e = easeOutQuart(progress.current);
        mesh.position.lerpVectors(focusBus.position, target, e);
        mesh.quaternion.slerpQuaternions(focusBus.quaternion, cam.quaternion, e);
        mesh.scale.setScalar(1 + (scale - 1) * e);
    });

    return (
        <mesh
            ref={meshRef}
            geometry={geometry}
            material={material}
            visible={false}
            frustumCulled={false}
            // the card blocks clicks and hover on the wall panels behind it
            onClick={(e) => e.stopPropagation()}
            onPointerMove={(e) => e.stopPropagation()}
        />
    );
}