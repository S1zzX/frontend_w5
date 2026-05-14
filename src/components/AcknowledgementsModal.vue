<template>
    <Teleport to="body">
        <div v-if="isOpen"
            class="ack-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ack-heading"
            @keydown.esc="$emit('close')"
            @click.self="$emit('close')">

            <div class="ack-modal bg-white border-2px border-ink radius-0"
                tabindex="-1" ref="modalEl"
                style="box-shadow: 6px 6px 0 rgba(0,0,0,0.4);">

                <!-- Header -->
                <div class="display-flex flex-justify flex-align-center
                            padding-x-3 padding-y-205
                            border-bottom-1px border-base-lighter bg-base-lightest flex-no-shrink">
                    <h2 id="ack-heading" class="margin-0 font-sans-lg text-ink text-bold">
                        Acknowledgements
                    </h2>
                    <button class="usa-button usa-button--unstyled"
                        @click="$emit('close')" aria-label="Close acknowledgements">
                        <svg class="usa-icon width-3 height-3 text-base-dark" aria-hidden="true" focusable="false">
                            <use xlink:href="nasawds/src/img/sprite.svg#close"></use>
                        </svg>
                    </button>
                </div>

                <!-- Body -->
                <div class="ack-body padding-x-4 padding-y-3">

                    <p class="font-sans-sm text-base-dark margin-top-0 margin-bottom-4"
                        style="line-height: 1.7;">
                        JPL Core Ops is an educational prototype built for the
                        <strong class="text-ink">COS30043 Interface Design and Development</strong>
                        unit at Swinburne University of Technology. It is not affiliated with,
                        endorsed by, or representative of NASA, JPL, or Squad.
                    </p>

                    <!-- KSP -->
                    <div class="ack-card border-left-05 border-primary padding-left-3 margin-bottom-4">
                        <h3 class="font-sans-md text-ink text-bold margin-top-0 margin-bottom-1">
                            Kerbal Space Program
                        </h3>
                        <p class="font-sans-xs text-base-dark margin-0" style="line-height: 1.7;">
                            All part data, agency profiles, 3D models (.mu files), and textures
                            are sourced from
                            <strong>Kerbal Space Program</strong> by Squad / Private Division.
                            Models are converted from the proprietary <code>.mu</code> format to
                            web-ready <code>.glb</code> via Blender and Taniwha's KSP Blender
                            plugin for educational, non-commercial use only.
                        </p>
                        <a href="https://www.kerbalspaceprogram.com" target="_blank"
                            class="usa-link font-sans-3xs display-inline-block margin-top-1">
                            kerbalspaceprogram.com ↗
                        </a>
                    </div>

                    <!-- NASA DSN Now -->
                    <div class="ack-card border-left-05 border-accent-cool-dark padding-left-3 margin-bottom-4">
                        <h3 class="font-sans-md text-ink text-bold margin-top-0 margin-bottom-1">
                            NASA Deep Space Network — DSN Now
                        </h3>
                        <p class="font-sans-xs text-base-dark margin-0" style="line-height: 1.7;">
                            Real-time dish activity data is sourced from the
                            <strong>NASA DSN Now</strong> public XML feed at
                            <code class="font-mono-3xs">eyes.nasa.gov/dsn/data/dsn.xml</code>.
                            This feed is provided by NASA's Jet Propulsion Laboratory and is
                            used here for educational visualisation purposes. Data is proxied
                            through a local Django server and cached for 60 seconds to avoid
                            excessive requests.
                        </p>
                        <a href="https://eyes.nasa.gov/apps/dsn-now/dsn.html" target="_blank"
                            class="usa-link font-sans-3xs display-inline-block margin-top-1">
                            DSN Now Live ↗
                        </a>
                    </div>

                    <!-- JPL Horizons -->
                    <div class="ack-card border-left-05 border-success padding-left-3 margin-bottom-4">
                        <h3 class="font-sans-md text-ink text-bold margin-top-0 margin-bottom-1">
                            JPL Horizons Ephemeris System
                        </h3>
                        <p class="font-sans-xs text-base-dark margin-0" style="line-height: 1.7;">
                            Orbital position data (heliocentric ecliptic J2000 state vectors)
                            for Earth, Moon, and spacecraft is retrieved from the
                            <strong>JPL Horizons Web API</strong> operated by NASA's Jet
                            Propulsion Laboratory. Positions are fetched in AU and AU/day units,
                            cached for 60 seconds, and used to drive the 3D orbital map.
                        </p>
                        <a href="https://ssd.jpl.nasa.gov/horizons/" target="_blank"
                            class="usa-link font-sans-3xs display-inline-block margin-top-1">
                            ssd.jpl.nasa.gov/horizons ↗
                        </a>
                    </div>

                    <!-- NASA imagery -->
                    <div class="ack-card border-left-05 border-secondary padding-left-3 margin-bottom-2">
                        <h3 class="font-sans-md text-ink text-bold margin-top-0 margin-bottom-1">
                            NASA Imagery
                        </h3>
                        <p class="font-sans-xs text-base-dark margin-0" style="line-height: 1.7;">
                            Hero and background images are sourced from NASA's public image
                            library and the Space Telescope Science Institute (STScI), including
                            JWST First Deep Field, Stephan's Quintet, and the Carina Nebula
                            Cosmic Cliffs. All NASA imagery is in the public domain unless
                            otherwise noted.
                        </p>
                        <a href="https://www.nasa.gov/multimedia/imagegallery/" target="_blank"
                            class="usa-link font-sans-3xs display-inline-block margin-top-1">
                            NASA Image Gallery ↗
                        </a>
                    </div>

                </div>

                <!-- Footer -->
                <div class="padding-x-3 padding-y-2 border-top-1px border-base-lighter
                            bg-base-lightest display-flex flex-justify flex-align-center">
                    <p class="font-sans-3xs text-base-dark margin-0">
                        Built by <strong class="text-ink">Hoang Nhat Thanh</strong> ·
                        COS30043 · Swinburne University of Technology · 2026
                    </p>
                    <button class="usa-button margin-0" @click="$emit('close')">
                        Close
                    </button>
                </div>

            </div>
        </div>
    </Teleport>
</template>

<script>
export default {
    name: 'AcknowledgementsModal',
    props: {
        isOpen: { type: Boolean, required: true },
    },
    emits: ['close'],
    watch: {
        isOpen(val) {
            if (val) this.$nextTick(() => this.$refs.modalEl?.focus());
        },
    },
};
</script>

<style scoped>
.ack-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.ack-modal {
    width: 100%;
    max-width: 680px;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    outline: none;
}

.ack-body {
    flex: 1;
    overflow-y: auto;
}

.ack-card {
    background: #f9f9f9;
}
</style>
