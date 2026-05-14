<template>
    <section class="cta-banner" aria-label="Access the databank">
        <img
            src="https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/07/STScI-01G8H1K2BCNATEZSKVRN9Z69SR.png?w=1960&h=2000&fit=crop&crop=faces%2Cfocalpoint"
            alt="JWST Tarantula Nebula — 30 Doradus star-forming region"
            class="cta-bg"
            @error="e => e.target.src = 'https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/07/STScI-01GA6KKWG229B16K4Q38CH3BXS.png?w=2000&h=1158&fit=crop&crop=faces%2Cfocalpoint'" />
        <div class="cta-overlay"></div>
        <div class="grid-container cta-content">
            <div class="grid-row">
                <div class="grid-col-12 tablet:grid-col-7 desktop:grid-col-5">
                    <h2 class="font-sans-2xl text-white text-bold margin-top-0 margin-bottom-2"
                        style="line-height: 1.2;">
                        Don't Forget to Bring<br />a Parachute
                    </h2>
                    <p class="font-sans-sm text-base-light margin-top-0 margin-bottom-1"
                        style="line-height: 1.6;">
                        Access the full KSC Hardware Databank — 475+ certified components,
                        real-time 3D schematics, and VAB requisition tools. Jebediah
                        personally guarantees the structural integrity of every part.
                        <em>(Results may vary. KSC accepts no liability for rapid unplanned
                        disassembly.)</em>
                    </p>
                    <p class="font-sans-3xs text-base-dark margin-top-0 margin-bottom-3">
                        We will never share your mission data. Probably.
                        <a href="#" class="text-base-light text-underline">Privacy Protocol</a>
                    </p>
                    <router-link v-if="!isAuthenticated" to="/login"
                        class="usa-button usa-button--secondary display-inline-flex flex-align-center"
                        style="gap: 8px;">
                        Access Databank
                        <fa-icon icon="arrow-right" />
                    </router-link>
                    <router-link v-else to="/parts"
                        class="usa-button usa-button--secondary display-inline-flex flex-align-center"
                        style="gap: 8px;">
                        Browse Hardware
                        <fa-icon icon="arrow-right" />
                    </router-link>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import { mapState } from 'pinia';
import { useAuthStore } from '@/stores/authStore';

export default {
    name: 'HomeCta',
    computed: {
        ...mapState(useAuthStore, ['isAuthenticated']),
    },
};
</script>

<style scoped>
.cta-banner {
    position: relative;
    min-height: 320px;
    display: flex;
    align-items: center;
    overflow: hidden;
}
.cta-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
}
.cta-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        to right,
        rgba(0,0,0,0.88) 0%,
        rgba(0,0,0,0.6) 60%,
        rgba(0,0,0,0.2) 100%
    );
}
.cta-content {
    position: relative;
    z-index: 10;
    padding-top: 4rem;
    padding-bottom: 4rem;
    width: 100%;
}
</style>
