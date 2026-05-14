<template>
    <div class="error-page">
        <!-- JWST Pillars of Creation background -->
        <img
            src="https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/10/STScI-01GGF8H15VZ09MET9HFBRQX4S3.png?w=8423&h=14589&fit=cover&crop=faces%2Cfocalpoint"
            alt="JWST Pillars of Creation — Eagle Nebula"
            class="error-bg"
            @error="e => e.target.style.display = 'none'" />
        <div class="error-overlay"></div>

        <div class="error-content grid-container">
            <div class="grid-row">
                <div class="grid-col-12 tablet:grid-col-7 desktop:grid-col-5">

                    <p class="font-sans-3xs text-accent-cool-light text-uppercase text-bold margin-0 margin-bottom-1"
                        style="letter-spacing: 0.12em;">
                        Deep Space Network — Signal Lost
                    </p>

                    <h1 class="error-code text-white text-bold margin-top-0 margin-bottom-2">
                        404
                    </h1>

                    <h2 class="font-sans-xl text-white text-bold margin-top-0 margin-bottom-2"
                        style="line-height: 1.2;">
                        Trajectory Not Found
                    </h2>

                    <p class="font-sans-sm text-base-light margin-top-0 margin-bottom-1"
                        style="line-height: 1.7; max-width: 440px;">
                        The route you requested does not exist in the KSC navigation database.
                        This could mean the page was decommissioned, the URL is incorrect, or
                        Jebediah accidentally deleted it during a routine EVA.
                    </p>

                    <p class="font-sans-3xs text-base-dark margin-top-0 margin-bottom-4"
                        style="font-family: monospace;">
                        PATH: <span class="text-accent-cool">{{ $route.fullPath }}</span>
                        &nbsp;·&nbsp; STATUS: <span class="text-secondary-vivid">404 NOT FOUND</span>
                    </p>

                    <div class="display-flex flex-wrap" style="gap: 12px;">
                        <router-link to="/" class="usa-button">
                            Return to Mission Control
                        </router-link>
                        <button @click="$router.go(-1)"
                            class="usa-button usa-button--outline usa-button--inverse">
                            Go Back
                        </button>
                    </div>

                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'SystemError404',
};
</script>

<style scoped>
.error-page {
    position: relative;
    min-height: calc(100vh - 80px);
    display: flex;
    align-items: center;
    overflow: hidden;
    background: #020408;
}

.error-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* Pillars of Creation is portrait — centre on the pillars */
    object-position: center 20%;
}

.error-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        to right,
        rgba(0, 0, 0, 0.88) 0%,
        rgba(0, 0, 0, 0.6)  55%,
        rgba(0, 0, 0, 0.15) 100%
    );
}

.error-content {
    position: relative;
    z-index: 10;
    padding-top: 5rem;
    padding-bottom: 5rem;
    width: 100%;
}

.error-code {
    font-size: clamp(5rem, 15vw, 10rem);
    line-height: 1;
    letter-spacing: -0.04em;
    /* Subtle glow matching the nebula's red/orange tones */
    text-shadow: 0 0 60px rgba(200, 80, 40, 0.5);
}
</style>
