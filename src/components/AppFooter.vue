<template>
    <footer class="usa-footer usa-footer--big bg-black text-white border-top-1px border-base-darker">

        <!-- Acknowledgements modal -->
        <AcknowledgementsModal :isOpen="ackOpen" @close="ackOpen = false" />
        <div class="usa-footer__primary-section bg-black padding-y-4">
            <div class="width-full padding-x-3 desktop:padding-x-8">
                <div class="grid-row grid-gap flex-align-start">

                    <!-- Col 1: Brand -->
                    <div class="desktop:grid-col-4 margin-bottom-4 desktop:margin-bottom-0 display-flex flex-column">
                        <img class="width-6 display-block margin-bottom-2"
                            src="https://www.nasa.gov/wp-content/themes/nasa/assets/images/nasa-logo.svg"
                            alt="NASA Logo" />
                        <h3 class="usa-footer__logo-heading text-white margin-top-0 margin-bottom-1">
                            Jet Propulsion Laboratory
                        </h3>
                        <h4 class="text-base-light margin-top-0 margin-bottom-2">
                            Deep Space Network Operations Center
                        </h4>
                        <p class="text-base-light margin-bottom-2 font-sans-sm">
                            Central databank for KSC flight hardware requisitions, real-time DSN
                            telemetry, and 3D orbital mapping. Powered by Vue 3 + Django REST.
                        </p>
                        <router-link to="/acknowledgments"
                            class="text-white text-bold text-no-underline hover:text-blue-20 display-block">
                            System Architecture &rarr;
                        </router-link>
                    </div>

                    <!-- Col 2: Links -->
                    <div class="desktop:grid-col-4 margin-bottom-4 desktop:margin-bottom-0">
                        <div class="grid-row grid-gap-4">
                            <div class="tablet:grid-col-6">
                                <h5 class="text-white margin-top-0 margin-bottom-2">Subsystems</h5>
                                <ul class="usa-list usa-list--unstyled margin-0">
                                    <li class="margin-bottom-1">
                                        <router-link to="/dsn"
                                            v-if="isAdmin"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Orbital Map (Three.js)
                                        </router-link>
                                        <span v-else class="text-base-dark font-sans-3xs">
                                            Orbital Map — Admin only
                                        </span>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/parts"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Part Catalog (Django)
                                        </router-link>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/agencies"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Agencies
                                        </router-link>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/news"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Mission Logs
                                        </router-link>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/profile"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Profile &amp; Orders
                                        </router-link>
                                    </li>
                                </ul>
                            </div>
                            <div class="tablet:grid-col-6">
                                <h5 class="text-white margin-top-0 margin-bottom-2">External</h5>
                                <ul class="usa-list usa-list--unstyled margin-0">
                                    <li class="margin-bottom-1">
                                        <a href="https://ssd.jpl.nasa.gov/horizons/" target="_blank"
                                            class="text-base-light text-no-underline hover:text-white">
                                            NASA Horizons
                                        </a>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <a href="https://eyes.nasa.gov/apps/dsn-now/dsn.html" target="_blank"
                                            class="text-base-light text-no-underline hover:text-white">
                                            DSN Now (Live)
                                        </a>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/about"
                                            class="text-base-light text-no-underline hover:text-white">
                                            About
                                        </router-link>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/acknowledgments"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Acknowledgements
                                        </router-link>
                                    </li>
                                    <li class="margin-bottom-1">
                                        <router-link to="/assignment-details"
                                            class="text-base-light text-no-underline hover:text-white">
                                            Assignment Details
                                        </router-link>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <!-- Col 3: Network Status -->
                    <div class="desktop:grid-col-4">
                        <h5 class="text-white margin-top-0 margin-bottom-2">Network Status</h5>

                        <!-- Parts API -->
                        <div class="status-row margin-bottom-2">
                            <div class="display-flex flex-align-center flex-justify margin-bottom-05">
                                <span class="font-sans-3xs text-base-light">Parts API</span>
                                <span class="font-sans-3xs text-base-dark" style="font-family: monospace;">
                                    localhost:8000
                                </span>
                            </div>
                            <div class="display-flex flex-align-center" style="gap: 8px;">
                                <span class="status-dot"
                                    :class="partsStatus === 'online' ? 'status-dot--online'
                                           : partsStatus === 'offline' ? 'status-dot--offline'
                                           : 'status-dot--checking'">
                                </span>
                                <span class="font-sans-3xs text-bold"
                                    :class="partsStatus === 'online' ? 'text-success'
                                           : partsStatus === 'offline' ? 'text-secondary-vivid'
                                           : 'text-base-light'">
                                    {{ partsStatus === 'online' ? 'UPLINK NOMINAL'
                                     : partsStatus === 'offline' ? 'NO SIGNAL'
                                     : 'CHECKING…' }}
                                </span>
                                <span v-if="partsLatency" class="font-sans-3xs text-base-dark">
                                    {{ partsLatency }}ms
                                </span>
                            </div>
                        </div>

                        <!-- DSN Telemetry (mocked) -->
                        <div class="status-row margin-bottom-3">
                            <div class="display-flex flex-align-center flex-justify margin-bottom-05">
                                <span class="font-sans-3xs text-base-light">DSN Telemetry</span>
                                <span class="font-sans-3xs text-base-dark" style="font-family: monospace;">
                                    localhost:8000/api/dsn
                                </span>
                            </div>
                            <div class="display-flex flex-align-center" style="gap: 8px;">
                                <span class="status-dot status-dot--online"></span>
                                <span class="font-sans-3xs text-bold text-success">STANDBY</span>
                                <span class="font-sans-3xs text-base-dark">— awaiting uplink</span>
                            </div>
                        </div>

                        <button @click="recheckStatus"
                            class="usa-button usa-button--outline usa-button--inverse margin-0"
                            style="font-size: 11px; padding: 4px 10px;">
                            Recheck Status
                        </button>
                    </div>

                </div>
            </div>
        </div>

        <!-- Secondary bar -->
        <div class="usa-footer__secondary-section bg-black border-top-1px border-base-darker">
            <div class="width-full padding-x-3 desktop:padding-x-8">
                <ul class="display-flex flex-wrap margin-0 padding-y-2 font-sans-3xs footer-nav-list">
                    <li class="margin-right-3">
                        <a href="#" class="text-no-underline footer-link">Security Protocol</a>
                    </li>
                    <li class="margin-right-3">
                        <a href="#" class="text-no-underline footer-link">API Usage Guidelines</a>
                    </li>
                    <li class="margin-right-3">
                        <button @click="ackOpen = true"
                            class="usa-button--unstyled text-no-underline footer-link cursor-pointer"
                            style="background: none; border: none; padding: 0; font-size: inherit;">
                            Acknowledgements
                        </button>
                    </li>
                </ul>
                <div class="text-base-light font-sans-3xs padding-bottom-2">
                    <span class="margin-right-3">Data Epoch: <strong>J2000.0</strong></span>
                    <span class="margin-right-3">Lead Engineer: <strong>Hoang Nhat Thanh</strong></span>
                    <span>Frameworks: <strong>Vue 3 / Django REST</strong></span>
                </div>
            </div>
        </div>
    </footer>
</template>

<script>
import axios from 'axios';
import { mapState } from 'pinia';
import { useAuthStore } from '@/stores/authStore';
import AcknowledgementsModal from '@/components/AcknowledgementsModal.vue';

export default {
    name: 'AppFooter',
    components: { AcknowledgementsModal },
    data() {
        return {
            partsStatus: 'checking',
            partsLatency: null,
            ackOpen: false,
        };
    },
    computed: {
        ...mapState(useAuthStore, ['isAdmin']),
    },
    mounted() {
        this.checkPartsStatus();
    },
    methods: {
        async checkPartsStatus() {
            this.partsStatus = 'checking';
            this.partsLatency = null;
            const start = Date.now();
            try {
                await axios.get('http://localhost:8000/api/catalog/', {
                    params: { page_size: 1 },
                    timeout: 4000,
                });
                this.partsLatency = Date.now() - start;
                this.partsStatus = 'online';
            } catch {
                this.partsStatus = 'offline';
            }
        },
        recheckStatus() {
            this.checkPartsStatus();
        },
    },
};
</script>

<style scoped>
.footer-nav-list {
    list-style-type: none;
    padding-left: 0;
}

.usa-footer__secondary-section .footer-link {
    color: #ffffff;
}
.usa-footer__secondary-section .footer-link:hover {
    color: #aeb0b5;
}

/* Status indicator dot */
.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    display: inline-block;
}
.status-dot--online   { background: #00a91c; box-shadow: 0 0 6px #00a91c; }
.status-dot--offline  { background: #e52207; box-shadow: 0 0 6px #e52207; }
.status-dot--checking {
    background: #ffbe2e;
    animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.3; }
}
</style>
