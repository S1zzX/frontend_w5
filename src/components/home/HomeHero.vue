<template>
    <section class="hero" aria-label="Welcome">
        <img
            src="https://stsci-opo.org/STScI-01G8GZR3PKSEQUB5JBED34KPNE.png"
            alt="JWST First Deep Field — thousands of galaxies in infrared"
            class="hero-bg"
            @error="e => e.target.src = 'https://www.nasa.gov/wp-content/uploads/2023/03/pia25015.jpg'" />
        <div class="hero-overlay"></div>
        <div class="grid-container hero-content">
            <div class="grid-row">
                <div class="grid-col-12 tablet:grid-col-8 desktop:grid-col-6">
                    <p class="font-sans-xs text-accent-cool-light text-uppercase text-bold margin-top-0 margin-bottom-1"
                        style="letter-spacing: 0.1em;">
                        JPL Core Ops — Hardware Databank
                    </p>
                    <h1 class="font-sans-3xl text-white text-bold margin-top-0 margin-bottom-2"
                        style="line-height: 1.15;">
                        Kerbal Space Center<br />
                        <span class="text-accent-cool">Parts Catalog</span>
                    </h1>
                    <p class="font-sans-sm text-base-light margin-top-0 margin-bottom-4"
                        style="max-width: 480px; line-height: 1.7;">
                        Browse, filter, and requisition flight hardware from
                        <strong class="text-white">{{ agencyCount }}</strong>
                        certified manufacturers. Real-time 3D schematics, full technical
                        specifications, and VAB cart integration.
                    </p>
                    <div class="display-flex flex-wrap" style="gap: 12px;">
                        <router-link to="/parts" class="usa-button">
                            Browse Hardware Catalog
                        </router-link>
                        <router-link to="/agencies" class="usa-button usa-button--outline usa-button--inverse">
                            View Manufacturers
                        </router-link>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
export default {
    name: 'HomeHero',
    props: {
        agencyCount: { type: Number, default: 0 },
    },
};
</script>

<style scoped>
.hero {
    position: relative;
    min-height: 560px;
    display: flex;
    align-items: center;
    overflow: hidden;
}
.hero-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
}
.hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
        to right,
        rgba(0,0,0,0.85) 0%,
        rgba(0,0,0,0.55) 55%,
        rgba(0,0,0,0.15) 100%
    );
}
.hero-content {
    position: relative;
    z-index: 10;
    padding-top: 5rem;
    padding-bottom: 5rem;
    width: 100%;
}
</style>
