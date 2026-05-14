<template>
    <div class="bg-base-darkest" style="min-height: 100vh;">

        <!-- Hero banner -->
        <div class="bg-primary-darker border-bottom-1px border-primary-dark padding-y-4">
            <div class="container">
                <h1 class="font-sans-2xl text-white text-bold margin-0">About JPL Core Ops</h1>
                <p class="font-sans-sm text-base-light margin-top-1 margin-bottom-0">
                    The Kerbal Space Center Hardware Databank — mission, technology, and team.
                </p>
            </div>
        </div>

        <div class="container py-5">

            <!-- ── Row 1: About the app + image ── -->
            <!-- Bootstrap grid used here as required by the project spec -->
            <div class="row g-4 mb-5">
                <div class="col-12 col-md-7">
                    <div class="bg-base-darker border-1px border-base-dark padding-4 height-full">
                        <h2 class="font-sans-xl text-white text-bold margin-top-0 margin-bottom-2">
                            What is JPL Core Ops?
                        </h2>
                        <p class="font-sans-sm text-base-light margin-bottom-2" style="line-height: 1.7;">
                            JPL Core Ops is the central hardware requisition and mission telemetry
                            platform for the Kerbal Space Center. Built on a Vue 3 frontend and
                            Django REST backend, it provides engineers and mission planners with
                            real-time access to the full KSC parts catalog — complete with 3D model
                            previews, agency profiles, and VAB cart integration.
                        </p>
                        <p class="font-sans-sm text-base-light margin-bottom-2" style="line-height: 1.7;">
                            The system ingests part data directly from KSP game assets, converts
                            proprietary <code class="font-mono-xs text-accent-cool">.mu</code> models
                            to web-ready
                            <code class="font-mono-xs text-accent-cool">.glb</code> format via
                            headless Blender, and serves them through a Django media pipeline with
                            case-insensitive path resolution for cross-platform compatibility.
                        </p>
                        <p class="font-sans-sm text-base-light margin-0" style="line-height: 1.7;">
                            Mission logs, agency profiles, part comments, and order history are all
                            persisted to a SQLite database and exposed via a JWT-authenticated REST
                            API. The frontend uses Pinia for state management, Three.js for 3D
                            rendering, and NASAWDS for the design system.
                        </p>
                    </div>
                </div>
                <div class="col-12 col-md-5">
                    <img
                        src="https://www.nasa.gov/wp-content/uploads/2023/03/pia25015.jpg"
                        alt="Jupiter's southern hemisphere captured by NASA's Juno spacecraft"
                        class="width-full display-block border-1px border-base-dark"
                        style="height: 100%; min-height: 280px; object-fit: cover; object-position: center;" />
                </div>
            </div>

            <!-- ── Row 2: Tech stack + second image ── -->
            <div class="row g-4 mb-5">
                <div class="col-12 col-md-5">
                    <img
                        src="https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/07/STScI-01GA6KKWG229B16K4Q38CH3BXS.png?w=2000&h=1158&fit=crop&crop=faces%2Cfocalpoint"
                        alt="JWST Stephan's Quintet — five galaxies in a cosmic dance"
                        class="width-full display-block border-1px border-base-dark"
                        style="height: 100%; min-height: 280px; object-fit: cover; object-position: center top;" />
                </div>
                <div class="col-12 col-md-7">
                    <div class="bg-base-darker border-1px border-base-dark padding-4 height-full">
                        <h2 class="font-sans-xl text-white text-bold margin-top-0 margin-bottom-3">
                            Technology Stack
                        </h2>
                        <div class="row g-3">
                            <div v-for="tech in techStack" :key="tech.label" class="col-6">
                                <div class="bg-base-darkest border-1px border-base-dark padding-2">
                                    <p class="font-sans-3xs text-base-dark text-uppercase margin-0 margin-bottom-05"
                                        style="letter-spacing: 0.05em;">{{ tech.layer }}</p>
                                    <p class="font-sans-xs text-white text-bold margin-0">{{ tech.label }}</p>
                                    <p class="font-sans-3xs text-base-light margin-0">{{ tech.desc }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ── Row 3: Welcome form (Stage 1 requirement) ── -->
            <div class="row g-4 mb-5">
                <div class="col-12 col-lg-6">
                    <div class="bg-base-darker border-1px border-base-dark padding-4">
                        <h2 class="font-sans-xl text-white text-bold margin-top-0 margin-bottom-3">
                            Crew Registration
                        </h2>
                        <p class="font-sans-xs text-base-light margin-bottom-3">
                            Enter your details to receive a personalised mission briefing.
                        </p>

                        <!-- v-focus directive used on first name input -->
                        <div class="usa-form-group">
                            <label class="usa-label text-base-light" for="about-first">
                                First name
                            </label>
                            <input id="about-first" type="text"
                                class="usa-input bg-base-darkest text-white border-base-dark"
                                v-model.trim="firstName"
                                v-focus
                                placeholder="e.g. Jebediah"
                                autocomplete="given-name" />
                        </div>

                        <div class="usa-form-group">
                            <label class="usa-label text-base-light" for="about-last">
                                Last name
                            </label>
                            <input id="about-last" type="text"
                                class="usa-input bg-base-darkest text-white border-base-dark"
                                v-model.trim="lastName"
                                placeholder="e.g. Kerman"
                                autocomplete="family-name" />
                        </div>

                        <!-- Welcome message — v-highlight directive applied when name changes -->
                        <div v-if="fullName"
                            v-highlight="'#2491ff'"
                            :key="fullName"
                            class="bg-primary-darker border-1px border-primary padding-3 margin-top-3">
                            <p class="font-sans-lg text-white text-bold margin-0">
                                Welcome, {{ fullName }}!
                            </p>
                            <p class="font-sans-xs text-base-light margin-top-05 margin-bottom-0">
                                Your crew profile has been registered with KSC Mission Control.
                                Jebediah says hi.
                            </p>
                        </div>

                        <!-- Radio: choose your view -->
                        <fieldset class="usa-fieldset margin-top-3">
                            <legend class="usa-legend text-base-light font-sans-xs margin-bottom-2">
                                Choose your preferred view
                            </legend>
                            <div class="display-flex" style="gap: 16px;">
                                <div class="usa-radio">
                                    <input class="usa-radio__input" id="view-space" type="radio"
                                        name="view" value="space" v-model="selectedView" />
                                    <label class="usa-radio__label text-base-light" for="view-space">
                                        Deep Space
                                    </label>
                                </div>
                                <div class="usa-radio">
                                    <input class="usa-radio__input" id="view-kerbin" type="radio"
                                        name="view" value="kerbin" v-model="selectedView" />
                                    <label class="usa-radio__label text-base-light" for="view-kerbin">
                                        Kerbin Surface
                                    </label>
                                </div>
                            </div>
                        </fieldset>

                        <!-- Image based on radio selection -->
                        <div v-if="selectedView" class="margin-top-3">
                            <img
                                :src="viewImages[selectedView].src"
                                :alt="viewImages[selectedView].alt"
                                class="width-full display-block border-1px border-base-dark"
                                style="height: 200px; object-fit: cover; object-position: center;" />
                            <p class="font-sans-3xs text-base-dark margin-top-1 margin-bottom-0">
                                {{ viewImages[selectedView].caption }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- ── Challenges & innovations ── -->
                <div class="col-12 col-lg-6">
                    <div class="bg-base-darker border-1px border-base-dark padding-4 height-full">
                        <h2 class="font-sans-xl text-white text-bold margin-top-0 margin-bottom-3">
                            Engineering Challenges
                        </h2>
                        <ul class="usa-list margin-0">
                            <li v-for="item in challenges" :key="item.title"
                                class="margin-bottom-3">
                                <p class="font-sans-xs text-white text-bold margin-0 margin-bottom-05">
                                    {{ item.title }}
                                </p>
                                <p class="font-sans-xs text-base-light margin-0" style="line-height: 1.6;">
                                    {{ item.desc }}
                                </p>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

        </div>
    </div>
</template>

<script>
export default {
    name: 'AboutView',
    data() {
        return {
            firstName: '',
            lastName: '',
            selectedView: '',
            viewImages: {
                space: {
                    src: 'https://stsci-opo.org/STScI-01G8GZR3PKSEQUB5JBED34KPNE.png',
                    alt: 'JWST First Deep Field',
                    caption: 'JWST First Deep Field — thousands of galaxies, each a universe.',
                },
                kerbin: {
                    src: 'https://www.nasa.gov/wp-content/uploads/2023/03/pia25015.jpg',
                    alt: "Jupiter's southern hemisphere — Juno spacecraft",
                    caption: "Kerbin from orbit — home, for now.",
                },
            },
            techStack: [
                { layer: 'Frontend', label: 'Vue 3',        desc: 'Options API, Pinia, Vue Router' },
                { layer: 'UI',       label: 'NASAWDS',      desc: 'NASA Web Design System' },
                { layer: 'Grid',     label: 'Bootstrap 5',  desc: 'Responsive grid system' },
                { layer: '3D',       label: 'Three.js',     desc: 'GLB model viewer, shared WebGL' },
                { layer: 'Backend',  label: 'Django REST',  desc: 'JWT auth, DRF, SQLite' },
                { layer: 'Pipeline', label: 'Blender CLI',  desc: '.mu → .glb batch conversion' },
            ],
            challenges: [
                {
                    title: 'WebGL Context Limit',
                    desc: 'Browsers cap WebGL contexts at ~8–16. Solved with a singleton ThumbRenderer that renders all 20 card thumbnails through one shared offscreen canvas via drawImage.',
                },
                {
                    title: 'Case-Insensitive Path Resolution',
                    desc: 'KSP asset paths are stored in mixed case but the ingest pipeline lowercased some agency names. A cached filesystem walker resolves the correct casing at serve time.',
                },
                {
                    title: 'Responsive Split-Pane Layout',
                    desc: 'The parts gallery uses two independent drag handles — horizontal for the sidebar and vertical for the detail panel — with ResizeObserver keeping the Three.js canvas in sync.',
                },
                {
                    title: 'JWT + Cart Hydration',
                    desc: 'On page load, if a token exists in localStorage, the cart is hydrated from Django before any component mounts, ensuring the VAB cart is always in sync across sessions.',
                },
            ],
        };
    },
    computed: {
        fullName() {
            const parts = [this.firstName, this.lastName].filter(Boolean);
            return parts.join(' ');
        },
    },
};
</script>
