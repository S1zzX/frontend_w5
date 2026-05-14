<template>
    <div class="viewer-wrapper bg-base-lightest border-bottom-1px border-base-lighter display-flex flex-align-center flex-justify-center position-relative flex-1"
        style="min-height: 400px;">

        <div v-if="isLoadingModel" class="position-absolute z-index-100 display-flex flex-column flex-align-center">
            <span class="usa-icon usa-icon--autorenew"
                style="font-size: 2rem; animation: spin 2s linear infinite; color: #2491ff;"></span>
            <span class="font-sans-xs margin-top-1 text-base-dark text-bold">Loading Blueprint...</span>
        </div>

        <div v-if="!selectedPart" class="text-center text-base padding-4">
            <span class="usa-icon usa-icon--category margin-bottom-2" style="font-size: 3rem; color: #a9aeb1;"></span>
            <h3 class="font-sans-md margin-0 text-normal">No Component Selected</h3>
            <p class="font-sans-xs margin-top-1">Select a part from the databank to view its schematic.</p>
        </div>

        <div ref="canvasContainer" class="canvas-container" :class="{ 'is-hidden': !selectedPart }"></div>

    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default {
    name: 'Part3DViewer',
    data() {
        return {
            isLoadingModel: false,
        };
    },
    computed: {
        ...mapState(useVabStore, ['selectedPart'])
    },
    watch: {
        // Watch for the user clicking a different part in the catalog
        selectedPart: {
            deep: true,
            handler(newPart) {
                if (newPart && newPart.gltf_url) {
                    this.loadGLTF(newPart.gltf_url);
                } else {
                    this.clearScene();
                }
            }
        }
    },
    mounted() {
        this.initThreeJS();

        // In case a part was selected before the viewer mounted
        if (this.selectedPart && this.selectedPart.gltf_url) {
            this.loadGLTF(this.selectedPart.gltf_url);
        }
    },
    beforeUnmount() {
        this.destroyThreeJS();
    },
    methods: {
        initThreeJS() {
            const container = this.$refs.canvasContainer;

            // 1. Scene setup
            this.scene = new THREE.Scene();

            // 2. Camera setup
            this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
            this.camera.position.set(2, 2, 3);

            // 3. Renderer setup
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            this.renderer.setSize(container.clientWidth, container.clientHeight);
            this.renderer.setPixelRatio(window.devicePixelRatio);
            this.renderer.outputColorSpace = THREE.SRGBColorSpace;
            container.appendChild(this.renderer.domElement);

            // 4. Controls setup
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.autoRotate = true;
            this.controls.autoRotateSpeed = 1.0;

            // 5. Lighting
            const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
            this.scene.add(ambientLight);

            const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
            directionalLight.position.set(5, 10, 7.5);
            this.scene.add(directionalLight);

            // 6. Handle Window Resizing
            this.resizeObserver = new ResizeObserver(() => {
                if (!container) return;
                this.camera.aspect = container.clientWidth / container.clientHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(container.clientWidth, container.clientHeight);
            });
            this.resizeObserver.observe(container);

            // Start loop
            this.animate();
        },

        loadGLTF(url) {
            this.clearScene();
            this.isLoadingModel = true;

            const loader = new GLTFLoader();

            loader.load(
                url,
                (gltf) => {
                    this.currentModel = gltf.scene;

                    // Automatically center and scale the model to fit the camera view
                    const box = new THREE.Box3().setFromObject(this.currentModel);
                    const center = box.getCenter(new THREE.Vector3());
                    const size = box.getSize(new THREE.Vector3());

                    const maxDim = Math.max(size.x, size.y, size.z);
                    const scale = 2 / maxDim; // Fits model roughly into a 2x2x2 space

                    this.currentModel.scale.set(scale, scale, scale);
                    this.currentModel.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

                    // Wrap in a pivot group so rotation happens around the exact center
                    this.pivot = new THREE.Group();
                    this.pivot.add(this.currentModel);
                    this.scene.add(this.pivot);

                    this.isLoadingModel = false;
                },
                undefined, // onProgress callback (optional)
                (error) => {
                    console.error("Failed to load GLTF model:", error);
                    this.isLoadingModel = false;
                }
            );
        },

        clearScene() {
            if (this.pivot) {
                this.scene.remove(this.pivot);

                // Deeply dispose of geometries and materials to prevent memory leaks
                this.pivot.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry.dispose();
                        if (Array.isArray(child.material)) {
                            child.material.forEach(mat => mat.dispose());
                        } else {
                            child.material.dispose();
                        }
                    }
                });

                this.pivot = null;
                this.currentModel = null;
            }
        },

        animate() {
            this.animationFrameId = requestAnimationFrame(this.animate);
            if (this.controls) this.controls.update();
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        },

        destroyThreeJS() {
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
            }
            if (this.resizeObserver) {
                this.resizeObserver.disconnect();
            }
            this.clearScene();

            if (this.renderer) {
                this.renderer.dispose();
                this.renderer.forceContextLoss();
            }
        }
    }
};
</script>

<style scoped>
.viewer-wrapper {
    overflow: hidden;
}

.canvas-container {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    transition: opacity 0.3s ease;
}

.is-hidden {
    opacity: 0;
    pointer-events: none;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}
</style>