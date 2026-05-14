<template>
    <div class="dsn-page bg-base-darkest">

        <!-- Top bar -->
        <div class="dsn-topbar bg-black border-bottom-1px border-base-darker
                    display-flex flex-align-center flex-justify padding-x-3 padding-y-1">
            <div class="display-flex flex-align-center" style="gap: 12px;">
                <span class="status-dot" :class="dsnStore.loading ? 'dot--checking' : 'dot--online'"></span>
                <span class="font-sans-xs text-white text-bold text-uppercase"
                    style="letter-spacing: 0.08em;">DSN Orbital Map</span>
                <span class="font-sans-3xs text-base-dark">
                    {{ lastUpdateStr }}
                </span>
            </div>
            <div class="display-flex flex-align-center" style="gap: 8px;">
                <span class="font-sans-3xs text-base-dark">
                    {{ dsnStore.dishes.length }} dishes active
                    · {{ dsnStore.stations.length }} stations
                </span>
                <!-- Focus buttons -->
                <span class="font-sans-3xs text-base-dark">Focus:</span>
                <button v-for="body in ['sun','earth','moon','orion']" :key="body"
                    class="usa-button usa-button--outline usa-button--inverse margin-0"
                    style="font-size: 11px; padding: 3px 8px; text-transform: capitalize;"
                    @click="focusBody(body)">
                    {{ body }}
                </button>
                <button class="usa-button usa-button--outline usa-button--inverse margin-0"
                    style="font-size: 11px; padding: 3px 10px;"
                    @click="dsnStore.fetchAll()" :disabled="dsnStore.loading">
                    Refresh
                </button>
            </div>
        </div>

        <div class="dsn-body display-flex">

            <!-- Three.js canvas -->
            <div class="dsn-canvas-wrap flex-1 position-relative">
                <canvas ref="canvas" class="dsn-canvas"></canvas>

                <!-- Hover tooltip -->
                <div v-if="tooltip.visible"
                    class="dsn-tooltip bg-black border-1px border-base-dark padding-2"
                    :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }">
                    <p class="font-sans-xs text-white text-bold margin-0">{{ tooltip.name }}</p>
                    <p v-if="tooltip.sub" class="font-sans-3xs text-base-light margin-0">{{ tooltip.sub }}</p>
                </div>

                <!-- Loading overlay -->
                <div v-if="dsnStore.loading && !scene"
                    class="position-absolute inset-0 display-flex flex-align-center flex-justify-center">
                    <p class="font-sans-sm text-base-light">Initialising telemetry…</p>
                </div>
            </div>

            <!-- Right panel: dish activity -->
            <aside class="dsn-panel bg-base-darker border-left-1px border-base-dark overflow-y-auto">
                <div class="padding-2 border-bottom-1px border-base-dark">
                    <h2 class="font-sans-xs text-white text-bold text-uppercase margin-0"
                        style="letter-spacing: 0.06em;">Live Dish Activity</h2>
                </div>

                <div v-if="!dsnStore.dsnNow" class="padding-3">
                    <p class="font-sans-3xs text-base-dark">Loading DSN feed…</p>
                </div>

                <div v-else-if="dsnStore.dishes.length === 0" class="padding-3">
                    <p class="font-sans-3xs text-base-dark">No active dishes reported.</p>
                </div>

                <ul v-else class="usa-list usa-list--unstyled margin-0">
                    <li v-for="dish in dsnStore.dishes" :key="dish.name"
                        class="padding-2 border-bottom-1px border-base-dark">
                        <div class="display-flex flex-align-center flex-justify margin-bottom-05">
                            <span class="font-sans-xs text-white text-bold">{{ dish.name }}</span>
                            <span class="font-sans-3xs text-base-dark">
                                El {{ dish.elevation }}°
                            </span>
                        </div>

                        <!-- Targets -->
                        <div v-for="t in dish.targets" :key="t.id"
                            class="margin-bottom-05">
                            <span class="usa-tag bg-primary-dark font-sans-3xs">
                                {{ t.name || t.id }}
                            </span>
                            <span v-if="t.rtlt" class="font-sans-3xs text-base-dark margin-left-05">
                                RTLT {{ formatRtlt(t.rtlt) }}
                            </span>
                        </div>

                        <!-- Signals -->
                        <div v-for="sig in dish.signals" :key="sig.type + sig.frequency"
                            class="display-flex flex-align-center margin-top-05" style="gap: 6px;">
                            <span class="font-sans-3xs"
                                :class="sig.type === 'downSignal' ? 'text-accent-cool' : 'text-accent-warm'">
                                {{ sig.type === 'downSignal' ? '↓' : '↑' }}
                            </span>
                            <span class="font-sans-3xs text-base-light">
                                {{ formatFreq(sig.frequency) }}
                            </span>
                            <span v-if="sig.data_rate" class="font-sans-3xs text-base-dark">
                                {{ formatDataRate(sig.data_rate) }}
                            </span>
                        </div>
                    </li>
                </ul>

                <!-- Body positions -->
                <div class="padding-2 border-top-1px border-base-dark margin-top-2">
                    <h3 class="font-sans-3xs text-base-dark text-uppercase margin-top-0 margin-bottom-1"
                        style="letter-spacing: 0.06em;">Positions (AU)</h3>
                    <table class="usa-table usa-table--borderless usa-table--compact width-full margin-0"
                        style="font-size: 11px;">
                        <tbody>
                            <tr v-for="(data, name) in dsnStore.bodies" :key="name">
                                <th scope="row" class="text-base-light" style="text-transform: capitalize;">
                                    {{ name }}
                                </th>
                                <td class="text-base-dark font-mono-3xs text-right">
                                    {{ formatAU(data.x) }}, {{ formatAU(data.y) }}, {{ formatAU(data.z) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </aside>
        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useDsnStore } from '@/stores/dsnStore';
import { DsnScene } from '@/services/DsnScene';

export default {
    name: 'DsnMapView',
    data() {
        return {
            scene: null,
            tooltip: { visible: false, x: 0, y: 0, name: '', sub: '' },
        };
    },
    computed: {
        dsnStore() { return useDsnStore(); },
        lastUpdateStr() {
            if (!this.dsnStore.lastUpdate) return 'Not yet fetched';
            return 'Updated ' + this.dsnStore.lastUpdate.toLocaleTimeString('en-AU', {
                hour: '2-digit', minute: '2-digit', second: '2-digit',
            });
        },
    },
    watch: {
        'dsnStore.ephemeris'(val) {
            if (this.scene) this.scene.updateBodies(val);
        },
        'dsnStore.dsnNow'(val) {
            if (!this.scene || !val) return;
            this.scene.updateStations(val.stations);
            this.scene.updateActiveDishes(val.dishes);
        },
    },
    mounted() {
        this.dsnStore.startPolling();
        this.$nextTick(() => {
            this.scene = new DsnScene(this.$refs.canvas);
            // Apply any data already in the store
            if (this.dsnStore.ephemeris) this.scene.updateBodies(this.dsnStore.ephemeris);
            if (this.dsnStore.dsnNow) {
                this.scene.updateStations(this.dsnStore.dsnNow.stations);
                this.scene.updateActiveDishes(this.dsnStore.dsnNow.dishes);
            }
            this.$refs.canvas.addEventListener('mousemove', this.onMouseMove);
            this.$refs.canvas.addEventListener('click', this.onClick);
        });
    },
    beforeUnmount() {
        this.dsnStore.stopPolling();
        if (this.scene) this.scene.dispose();
        this.$refs.canvas?.removeEventListener('mousemove', this.onMouseMove);
        this.$refs.canvas?.removeEventListener('click', this.onClick);
    },
    methods: {
        getNdc(e) {
            const rect = this.$refs.canvas.getBoundingClientRect();
            return {
                x: ((e.clientX - rect.left) / rect.width)  * 2 - 1,
                y: -((e.clientY - rect.top)  / rect.height) * 2 + 1,
            };
        },

        onMouseMove(e) {
            if (!this.scene) return;
            const { x, y } = this.getNdc(e);
            const hit = this.scene.pick(x, y);
            if (hit) {
                const ud = hit.userData;
                this.tooltip = {
                    visible: true,
                    x: e.offsetX + 14,
                    y: e.offsetY + 14,
                    name: ud.id || hit.name || hit.parent?.name || 'Object',
                    sub:  ud.complex ? `${ud.name} · ${ud.complex}` : '',
                };
            } else {
                this.tooltip.visible = false;
            }
        },

        onClick(e) {
            if (!this.scene) return;
            const { x, y } = this.getNdc(e);
            const hit = this.scene.pick(x, y);
            if (hit) console.log('DSN click:', hit.name, hit.userData);
        },

        focusBody(name) {
            if (this.scene) this.scene.focusOn(name);
        },

        formatRtlt(s) {
            const sec = parseFloat(s);
            if (isNaN(sec)) return s;
            if (sec > 3600) return (sec / 3600).toFixed(1) + 'h';
            if (sec > 60)   return (sec / 60).toFixed(1) + 'm';
            return sec.toFixed(1) + 's';
        },

        formatFreq(hz) {
            const f = parseFloat(hz);
            if (isNaN(f)) return hz;
            if (f > 1e9) return (f / 1e9).toFixed(3) + ' GHz';
            if (f > 1e6) return (f / 1e6).toFixed(1) + ' MHz';
            return f + ' Hz';
        },

        formatDataRate(bps) {
            const b = parseFloat(bps);
            if (isNaN(b)) return bps;
            if (b > 1e6) return (b / 1e6).toFixed(1) + ' Mbps';
            if (b > 1e3) return (b / 1e3).toFixed(1) + ' kbps';
            return b + ' bps';
        },

        formatAU(v) {
            return v != null ? v.toFixed(3) : '—';
        },
    },
};
</script>

<style scoped>
.dsn-page {
    height: calc(100vh - 80px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.dsn-topbar { flex-shrink: 0; height: 40px; }

.dsn-body {
    flex: 1;
    overflow: hidden;
    min-height: 0;
}

.dsn-canvas-wrap { position: relative; min-width: 0; }

.dsn-canvas {
    width: 100%;
    height: 100%;
    display: block;
}

.dsn-panel {
    width: 280px;
    flex-shrink: 0;
}

/* Tooltip */
.dsn-tooltip {
    position: absolute;
    pointer-events: none;
    z-index: 100;
    min-width: 120px;
    max-width: 220px;
}

/* Status dots */
.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    display: inline-block;
}
.dot--online   { background: #00a91c; box-shadow: 0 0 5px #00a91c; }
.dot--checking {
    background: #ffbe2e;
    animation: pulse 1s ease-in-out infinite;
}
@keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.3; }
}

@media (max-width: 768px) {
    .dsn-body { flex-direction: column; }
    .dsn-panel { width: 100%; height: 220px; border-left: none; border-top: 1px solid #3d4551; }
}
</style>
