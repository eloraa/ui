'use client';

import React, { Component, RefObject } from 'react';
import * as THREE from 'three';

// Sticker atlas data - coordinates and sizes in the texture
const stickerData = [
  { x: 438, y: 0, w: 260, h: 284 }, // 1
  { x: 0, y: 359, w: 212, h: 233 }, // 2
  { x: 206, y: 0, w: 231, h: 171 }, // 4
  { x: 0, y: 0, w: 198, h: 217 }, // 5
  { x: 699, y: 0, w: 173, h: 303 }, // 7
  { x: 501, y: 593, w: 159, h: 207 }, // 6
  { x: 0, y: 593, w: 330, h: 214 }, // 8
  { x: 0, y: 218, w: 205, h: 140 }, // 9
  { x: 206, y: 172, w: 185, h: 170 }, // 10
  { x: 699, y: 304, w: 127, h: 256 }, // 11
  { x: 438, y: 285, w: 243, h: 177 }, // 12
  { x: 699, y: 561, w: 170, h: 237 }, // 13
  { x: 438, y: 463, w: 230, h: 102 }, // 14
  { x: 213, y: 359, w: 186, h: 214 }, // 15
  { x: 331, y: 593, w: 169, h: 214 }, // 16
];

const STICKER_COUNT = 26;
const TEXTURE_SIZE = { x: 872, y: 807 };

// Physics constants
const PHYSICS = {
  collisionRadius: 150,
  pushForce: 0.5,
  damping: 0.92,
  returnForce: 0.02,
  minVelocity: 0.001,
};

interface StickerPhysics {
  position: THREE.Vector3;
  velocity: THREE.Vector2;
  basePosition: THREE.Vector3;
}

interface MouseState {
  current: THREE.Vector2;
  previous: THREE.Vector2;
  velocity: THREE.Vector2;
  ndcCurrent: THREE.Vector2;
  ndcPrevious: THREE.Vector2;
}

export class StickerCanvas extends Component {
  private canvasRef: RefObject<HTMLCanvasElement | null>;
  private parentContainer?: HTMLElement;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private renderer?: THREE.WebGLRenderer;
  private mesh?: THREE.Mesh;
  private material?: THREE.ShaderMaterial;
  private animationFrameId?: number;
  private startTime: number = 0;
  private lastTime: number = 0;
  private frameCount: number = 0;
  private isMobile: boolean = false;

  // Container dimensions
  private containerWidth: number = 0;
  private containerHeight: number = 0;

  // Instance attributes
  private instanceRands: Float32Array = new Float32Array(STICKER_COUNT * 4);
  private instanceOffsets: Float32Array = new Float32Array(STICKER_COUNT * 3);
  private instanceVelocities: Float32Array = new Float32Array(STICKER_COUNT * 2);
  private offsetAttribute?: THREE.InstancedBufferAttribute;
  private velocityAttribute?: THREE.InstancedBufferAttribute;

  // Physics state
  private stickerPhysics: StickerPhysics[] = [];
  private mouse: MouseState = {
    current: new THREE.Vector2(),
    previous: new THREE.Vector2(),
    velocity: new THREE.Vector2(),
    ndcCurrent: new THREE.Vector2(),
    ndcPrevious: new THREE.Vector2(),
  };

  constructor(props: Record<string, never>) {
    super(props);
    this.canvasRef = React.createRef();
  }

  componentDidMount() {
    // Detect mobile device
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;

    this.initThree();
    this.startAnimation();

    // Only add mouse interaction for non-mobile devices
    if (!this.isMobile) {
      window.addEventListener('mousemove', this.handleMouseMove);
    }

    window.addEventListener('resize', this.handleResize);
  }

  componentWillUnmount() {
    this.cleanup();
  }

  private initThree = () => {
    if (!this.canvasRef.current?.parentElement) return;

    // Get parent container
    this.parentContainer = this.canvasRef.current.parentElement;

    // Get parent container dimensions
    const rect = this.parentContainer.getBoundingClientRect();
    this.containerWidth = rect.width;
    this.containerHeight = rect.height;

    // Initialize scene
    this.scene = new THREE.Scene();

    // Initialize camera
    this.camera = new THREE.PerspectiveCamera(45, this.containerWidth / this.containerHeight, 0.1, 1000);
    this.camera.position.z = 25;

    // Initialize renderer with the canvas element
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvasRef.current,
      alpha: true,
      antialias: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(this.containerWidth, this.containerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);

    // Load texture and create mesh
    this.createMesh();

    // Initialize physics
    for (let i = 0; i < STICKER_COUNT; i++) {
      this.stickerPhysics.push({
        position: new THREE.Vector3(0, 0, 0),
        velocity: new THREE.Vector2(0, 0),
        basePosition: new THREE.Vector3(0, 0, 0),
      });
    }

    console.log('Three.js initialized');
  };

  private createMesh = () => {
    if (!this.scene) return;

    // Vertex shader
    const vertexShader = `
attribute float instanceId;
attribute vec4 instanceUvInfo;
attribute vec4 instanceRands;
attribute vec3 instanceOffset;
attribute vec2 instanceVelocity;

uniform float u_time;
uniform float u_activeRatio;
uniform float u_aspect;
uniform vec2 u_textureSize;

varying float v_fadeOut;
varying vec2 v_uv;

vec4 hash42(vec2 p) {
    vec4 p4 = fract(vec4(p.xyxy) * vec4(.1031, .1030, .0973, .1099));
    p4 += dot(p4, p4.wzxy + 33.33);
    return fract((p4.xxyz + p4.yzzw) * p4.zywx);
}

vec2 rotate(vec2 v, float a) {
    float s = sin(a);
    float c = cos(a);
    mat2 m = mat2(c, s, -s, c);
    return m * v;
}

float linearStep(float edge0, float edge1, float x) {
    return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

void main() {
    vec3 pos = position;

    // Scale by sticker size
    pos.xy *= instanceUvInfo.zw * u_textureSize * 0.01;

    // Animation timing
    float t = u_time * mix(0.05, 0.1, instanceRands.x) + instanceRands.y;
    float cycle = floor(t);
    float ratio = fract(t);

    // Random values per cycle
    vec4 cycleRands = hash42(vec2(cycle, instanceId));

    // Rotate and scale
    pos.xy = rotate(
        pos.xy,
        instanceRands.z * 6.28 + sign(cycleRands.z - 0.5) * u_time * mix(0.5, 1.0, cycleRands.y)
    ) * linearStep(instanceRands.w * 0.5, instanceRands.w * 0.5 + 0.5, u_activeRatio) * 0.55;

    // Vertical limit
    float yLimit = 7.0 / u_aspect;

    // Instance position with vertical animation
    vec3 instancePos = vec3(
        mix(-5.0, 5.0, cycleRands.x),
        yLimit * mix(-1.0, 1.0, ratio),
        20.0 + instanceId / float(${STICKER_COUNT})
    );

    // Apply physics offset from mouse interaction
    pos += instancePos + instanceOffset;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

    // UV mapping from texture atlas
    v_uv = instanceUvInfo.xy + instanceUvInfo.zw * vec2(uv.x, 1.0 - uv.y);
    v_uv.y = 1.0 - v_uv.y;

    // Fade out at start and end
    v_fadeOut = 2.0 * abs(ratio - 0.5);
}
`;

    // Fragment shader
    const fragmentShader = `
uniform sampler2D u_texture;

varying vec2 v_uv;

void main() {
    gl_FragColor = texture2D(u_texture, v_uv);
}
`;

    // Load texture
    const textureLoader = new THREE.TextureLoader();
    const stickerTexture = textureLoader.load(
      '/textures/spritesheet.png',
      () => {
        console.log('Texture loaded successfully');
      },
      undefined,
      error => {
        console.error('Error loading texture:', error);
      }
    );
    stickerTexture.minFilter = THREE.LinearFilter;
    stickerTexture.magFilter = THREE.LinearFilter;

    // Create instanced geometry
    const baseGeometry = new THREE.PlaneGeometry(1, 1);
    const geometry = new THREE.InstancedBufferGeometry();

    // Copy base geometry attributes
    geometry.index = baseGeometry.index;
    geometry.attributes.position = baseGeometry.attributes.position;
    geometry.attributes.uv = baseGeometry.attributes.uv;

    // Create instance attributes
    const instanceIds = new Float32Array(STICKER_COUNT);
    const instanceUvInfo = new Float32Array(STICKER_COUNT * 4);

    for (let i = 0; i < STICKER_COUNT; i++) {
      instanceIds[i] = i / STICKER_COUNT;

      const sticker = stickerData[i % stickerData.length];
      const uvIndex = i * 4;

      // UV coordinates in texture atlas
      instanceUvInfo[uvIndex + 0] = sticker.x / TEXTURE_SIZE.x;
      instanceUvInfo[uvIndex + 1] = sticker.y / TEXTURE_SIZE.y;
      instanceUvInfo[uvIndex + 2] = sticker.w / TEXTURE_SIZE.x;
      instanceUvInfo[uvIndex + 3] = sticker.h / TEXTURE_SIZE.y;

      // Random values for animation
      this.instanceRands[uvIndex + 0] = Math.random();
      this.instanceRands[uvIndex + 1] = Math.random();
      this.instanceRands[uvIndex + 2] = Math.random();
      this.instanceRands[uvIndex + 3] = Math.random();

      // Initialize physics attributes
      const offsetIndex = i * 3;
      this.instanceOffsets[offsetIndex + 0] = 0;
      this.instanceOffsets[offsetIndex + 1] = 0;
      this.instanceOffsets[offsetIndex + 2] = 0;

      const velIndex = i * 2;
      this.instanceVelocities[velIndex + 0] = 0;
      this.instanceVelocities[velIndex + 1] = 0;
    }

    this.offsetAttribute = new THREE.InstancedBufferAttribute(this.instanceOffsets, 3);
    this.offsetAttribute.setUsage(THREE.DynamicDrawUsage);

    this.velocityAttribute = new THREE.InstancedBufferAttribute(this.instanceVelocities, 2);
    this.velocityAttribute.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('instanceId', new THREE.InstancedBufferAttribute(instanceIds, 1));
    geometry.setAttribute('instanceUvInfo', new THREE.InstancedBufferAttribute(instanceUvInfo, 4));
    geometry.setAttribute('instanceRands', new THREE.InstancedBufferAttribute(this.instanceRands, 4));
    geometry.setAttribute('instanceOffset', this.offsetAttribute);
    geometry.setAttribute('instanceVelocity', this.velocityAttribute);

    // Create material
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        u_time: { value: 0 },
        u_activeRatio: { value: 1.0 },
        u_texture: { value: stickerTexture },
        u_textureSize: { value: new THREE.Vector2(TEXTURE_SIZE.x, TEXTURE_SIZE.y) },
        u_aspect: { value: this.containerWidth / this.containerHeight },
      },
      transparent: true,
      depthWrite: false,
    });

    // Create mesh
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);

    console.log('Mesh created and added to scene');
  };

  private handleMouseMove = (event: MouseEvent) => {
    if (!this.parentContainer) return;

    const rect = this.parentContainer.getBoundingClientRect();

    this.mouse.previous.copy(this.mouse.current);
    this.mouse.ndcPrevious.copy(this.mouse.ndcCurrent);

    // Calculate mouse position relative to container
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.mouse.current.set(x, y);

    // Convert to normalized device coordinates (-1 to 1) relative to container
    this.mouse.ndcCurrent.set((x / this.containerWidth) * 2 - 1, -(y / this.containerHeight) * 2 + 1);

    // Calculate velocity
    this.mouse.velocity.subVectors(this.mouse.current, this.mouse.previous);
  };

  private handleResize = () => {
    if (!this.camera || !this.renderer || !this.material || !this.parentContainer) return;

    const rect = this.parentContainer.getBoundingClientRect();
    this.containerWidth = rect.width;
    this.containerHeight = rect.height;

    this.camera.aspect = this.containerWidth / this.containerHeight;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.containerWidth, this.containerHeight);
    this.material.uniforms.u_aspect.value = this.containerWidth / this.containerHeight;
  };

  private screenToWorld = (screenPos: THREE.Vector2, depth: number): THREE.Vector3 => {
    if (!this.camera) return new THREE.Vector3();

    const vector = new THREE.Vector3();
    vector.set((screenPos.x / this.containerWidth) * 2 - 1, -(screenPos.y / this.containerHeight) * 2 + 1, 0.5);
    vector.unproject(this.camera);

    const dir = vector.sub(this.camera.position).normalize();
    const distance = (depth - this.camera.position.z) / dir.z;
    const pos = this.camera.position.clone().add(dir.multiplyScalar(distance));

    return pos;
  };

  private getStickerWorldPosition = (index: number, time: number): THREE.Vector3 => {
    const instanceRand = this.instanceRands[index * 4];
    const instanceRandY = this.instanceRands[index * 4 + 1];

    const t = time * (0.05 + 0.05 * instanceRand) + instanceRandY;
    const ratio = t - Math.floor(t);

    const cycleRandX = Math.sin(Math.floor(t) * 12.9898 + index * 78.233) * 43758.5453;
    const cycleX = cycleRandX - Math.floor(cycleRandX);

    const yLimit = 7.0 / (this.containerWidth / this.containerHeight);

    const x = -5.0 + 10.0 * cycleX;
    const y = yLimit * (-1.0 + 2.0 * ratio);
    const z = 20.0 + index / STICKER_COUNT;

    return new THREE.Vector3(x, y, z);
  };

  private updatePhysics = (deltaTime: number, currentTime: number) => {
    const mouseWorld = !this.isMobile ? this.screenToWorld(this.mouse.current, 20) : new THREE.Vector3();

    for (let i = 0; i < STICKER_COUNT; i++) {
      const physics = this.stickerPhysics[i];

      // Get base position from animation
      physics.basePosition = this.getStickerWorldPosition(i, currentTime);

      // Get current world position (base + offset)
      const currentPos = physics.basePosition.clone().add(physics.position);

      // Apply push force if mouse is close (only on desktop)
      if (!this.isMobile) {
        // Calculate distance to mouse
        const toMouse = new THREE.Vector2(currentPos.x - mouseWorld.x, currentPos.y - mouseWorld.y);
        const distToMouse = toMouse.length();

        if (distToMouse < PHYSICS.collisionRadius * 0.01 && this.mouse.velocity.length() > 0) {
          const pushDirection = toMouse.normalize();
          const mouseVelWorld = new THREE.Vector2(this.mouse.velocity.x * 0.01, -this.mouse.velocity.y * 0.01);
          const pushMagnitude = mouseVelWorld.length() * PHYSICS.pushForce;

          physics.velocity.add(pushDirection.multiplyScalar(pushMagnitude));
        }
      }

      // Apply return force to original position
      const returnForce = new THREE.Vector2(-physics.position.x * PHYSICS.returnForce, -physics.position.y * PHYSICS.returnForce);
      physics.velocity.add(returnForce);

      // Apply damping
      physics.velocity.multiplyScalar(PHYSICS.damping);

      // Stop very small movements
      if (physics.velocity.length() < PHYSICS.minVelocity) {
        physics.velocity.set(0, 0);
      }

      // Update position
      physics.position.x += physics.velocity.x;
      physics.position.y += physics.velocity.y;

      // Update instance attributes
      const offsetIndex = i * 3;
      this.instanceOffsets[offsetIndex + 0] = physics.position.x;
      this.instanceOffsets[offsetIndex + 1] = physics.position.y;
      this.instanceOffsets[offsetIndex + 2] = 0;

      const velIndex = i * 2;
      this.instanceVelocities[velIndex + 0] = physics.velocity.x;
      this.instanceVelocities[velIndex + 1] = physics.velocity.y;
    }

    // Mark attributes as needing update
    if (this.offsetAttribute) this.offsetAttribute.needsUpdate = true;
    if (this.velocityAttribute) this.velocityAttribute.needsUpdate = true;
  };

  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);

    const currentTime = (Date.now() - this.startTime) / 1000;
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    if (this.material) {
      this.material.uniforms.u_time.value = currentTime;
    }

    // Update physics simulation
    this.updatePhysics(deltaTime, currentTime);

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    this.frameCount++;
    if (this.frameCount === 1) {
      console.log('First frame rendered with mouse physics');
    }
  };

  private startAnimation = () => {
    this.startTime = Date.now();
    this.lastTime = 0;
    this.frameCount = 0;
    this.animate();
  };

  private cleanup = () => {
    // Cancel animation frame
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    // Remove event listeners
    if (!this.isMobile) {
      window.removeEventListener('mousemove', this.handleMouseMove);
    }
    window.removeEventListener('resize', this.handleResize);

    // Dispose Three.js objects
    if (this.mesh) {
      this.mesh.geometry.dispose();
      if (Array.isArray(this.mesh.material)) {
        this.mesh.material.forEach(material => material.dispose());
      } else {
        this.mesh.material.dispose();
      }
    }

    if (this.renderer) {
      this.renderer.dispose();
    }

    console.log('Three.js cleaned up');
  };

  render() {
    return <canvas ref={this.canvasRef} style={{ width: '100%', height: '100%' }} />;
  }
}
