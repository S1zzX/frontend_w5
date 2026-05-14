<template>
    <header class="bg-black text-white padding-y-2 border-bottom-1px border-base-darker">
        <div class="width-full padding-x-3 padding-x-lg-8 display-flex flex-justify flex-align-center">

            <!-- Left: Systems dropdown + search — hidden below 1390px -->
            <div class="nav-wide display-flex flex-align-center flex-1">
                <div class="position-relative display-flex flex-align-center margin-right-3">
                    <button @click="isSystemsMenuOpen = !isSystemsMenuOpen"
                        :aria-expanded="isSystemsMenuOpen"
                        aria-haspopup="true"
                        aria-controls="systems-menu"
                        class="usa-button--unstyled text-white text-bold text-no-underline display-flex flex-align-center cursor-pointer">
                        Systems
                        <svg class="usa-icon margin-left-05 width-2" aria-hidden="true" focusable="false" role="img">
                            <use xlink:href="nasawds/src/img/sprite.svg#expand_more"></use>
                        </svg>
                    </button>
                    <ul v-show="isSystemsMenuOpen" id="systems-menu" role="menu"
                        class="position-absolute bg-black border-1px border-base-darker padding-2 list-unstyled z-top width-15 shadow-2"
                        style="top: 100%; left: 0; margin-top: 1rem;">
                        <li class="margin-bottom-2" role="none">
                            <router-link v-if="isAdmin" to="/dsn" role="menuitem"
                                class="text-white text-no-underline hover:text-blue-20 display-block text-no-wrap"
                                @click="isSystemsMenuOpen = false">DSN Telemetry</router-link>
                            <span v-else class="text-base-dark display-block text-no-wrap font-sans-3xs">
                                DSN Telemetry (Admin only)
                            </span>
                        </li>
                        <li class="margin-bottom-2" role="none">
                            <router-link to="/acknowledgments" role="menuitem"
                                class="text-white text-no-underline hover:text-blue-20 display-block text-no-wrap"
                                @click="isSystemsMenuOpen = false">Acknowledgements</router-link>
                        </li>
                        <li role="none">
                            <router-link to="/assignment-details" role="menuitem"
                                class="text-white text-no-underline hover:text-blue-20 display-block text-no-wrap"
                                @click="isSystemsMenuOpen = false">Assignment Details</router-link>
                        </li>
                    </ul>
                </div>

                <form class="usa-search usa-search--small display-flex flex-align-center margin-0"
                    @submit.prevent="handleSearch" role="search">
                    <label class="usa-sr-only" for="header-search">Search catalog</label>
                    <input class="usa-input bg-black text-white border-base-dark margin-0"
                        id="header-search" type="search" name="search"
                        v-model="searchQuery" placeholder="Search catalog"
                        style="min-width: 12rem;" />
                    <button class="usa-button bg-transparent hover:bg-transparent padding-x-1 margin-0 display-flex flex-align-center"
                        type="submit">
                        <span class="usa-sr-only">Search</span>
                        <svg class="usa-icon width-3 text-white" aria-hidden="true" focusable="false" role="img">
                            <use xlink:href="nasawds/src/img/sprite.svg#search"></use>
                        </svg>
                    </button>
                </form>
            </div>

            <!-- Centre: Logo -->
            <div class="display-flex flex-1 nav-wide-center">
                <router-link to="/" class="display-flex flex-align-center text-no-underline text-white text-no-wrap">
                    <img src="https://www.nasa.gov/wp-content/themes/nasa/assets/images/nasa-logo.svg"
                        alt="NASA Logo" class="width-5 margin-right-2" />
                    <span class="text-bold font-sans-md">JPL Core Ops</span>
                </router-link>
            </div>

            <!-- Right: Nav links — hidden below 1390px -->
            <nav class="nav-wide display-flex flex-align-center flex-justify-end flex-1"
                aria-label="Main navigation">
                <ul class="usa-list usa-list--unstyled display-flex flex-align-center margin-0 padding-0">
                    <li class="margin-right-4">
                        <router-link to="/news"
                            class="text-white text-bold text-no-underline hover:text-blue-20 text-no-wrap">
                            Mission Logs
                        </router-link>
                    </li>
                    <li class="margin-right-4">
                        <router-link to="/parts"
                            class="text-white text-bold text-no-underline hover:text-blue-20 text-no-wrap">
                            Hardware Catalog
                        </router-link>
                    </li>
                    <li class="margin-right-4">
                        <router-link to="/agencies"
                            class="text-white text-bold text-no-underline hover:text-blue-20 text-no-wrap">
                            Agencies
                        </router-link>
                    </li>
                    <li class="margin-right-4">
                        <router-link v-if="isAdmin" to="/dsn"
                            class="text-white text-bold text-no-underline hover:text-blue-20 display-flex flex-align-center text-no-wrap">
                            DSN Map (3D)
                            <svg class="usa-icon margin-left-05 width-2 text-red" aria-hidden="true" focusable="false" role="img">
                                <use xlink:href="nasawds/src/img/sprite.svg#public"></use>
                            </svg>
                        </router-link>
                        <span v-else
                            class="text-base-dark text-bold text-no-wrap"
                            title="Admin access required">
                            DSN Map (3D)
                        </span>
                    </li>
                    <template v-if="isAuthenticated">
                        <li v-if="isAdmin" class="margin-right-4">
                            <a href="http://localhost:8000/admin/" target="_blank"
                                class="text-white text-bold text-no-underline hover:text-blue-20 display-flex flex-align-center text-no-wrap">
                                <svg class="usa-icon margin-right-05 width-2" aria-hidden="true" focusable="false" role="img">
                                    <use xlink:href="nasawds/src/img/sprite.svg#admin_panel_settings"></use>
                                </svg>
                                Admin
                            </a>
                        </li>
                        <li class="margin-right-4">
                            <router-link to="/profile"
                                class="text-white text-bold text-no-underline hover:text-blue-20 display-flex flex-align-center text-no-wrap">
                                <svg class="usa-icon margin-right-05 width-3" aria-hidden="true" focusable="false" role="img">
                                    <use xlink:href="nasawds/src/img/sprite.svg#account_circle"></use>
                                </svg>
                                {{ username || 'Profile' }}
                            </router-link>
                        </li>
                        <li>
                            <button @click="triggerLogout"
                                class="usa-button--unstyled text-secondary-vivid text-bold hover:text-secondary-dark text-no-wrap">
                                Log out
                            </button>
                        </li>
                    </template>
                    <template v-else>
                        <li>
                            <router-link to="/login"
                                class="usa-button usa-button--outline usa-button--inverse margin-0 text-no-wrap">
                                Log in
                            </router-link>
                        </li>
                    </template>
                </ul>
            </nav>

            <!-- Mobile/tablet: hamburger — shown below 1390px -->
            <div class="nav-narrow display-flex flex-justify-end flex-1">
                <button @click="isMobileMenuOpen = !isMobileMenuOpen"
                    class="usa-button--unstyled text-white text-bold display-flex flex-align-center text-no-wrap"
                    :aria-expanded="isMobileMenuOpen"
                    aria-controls="mobile-nav"
                    aria-label="Toggle navigation menu">
                    <svg class="usa-icon width-3 height-3 margin-right-05" aria-hidden="true" focusable="false" role="img">
                        <use :xlink:href="'nasawds/src/img/sprite.svg#' + (isMobileMenuOpen ? 'close' : 'menu')"></use>
                    </svg>
                    {{ isMobileMenuOpen ? 'Close' : 'Menu' }}
                </button>
            </div>

        </div>

        <!-- Mobile nav drawer -->
        <nav v-show="isMobileMenuOpen" id="mobile-nav"
            class="bg-base-darkest border-top-1px border-base-darker padding-2 nav-narrow-block"
            aria-label="Mobile navigation">
            <!-- Search in mobile -->
            <form class="usa-search usa-search--small display-flex margin-bottom-2"
                @submit.prevent="handleSearch" role="search">
                <label class="usa-sr-only" for="mobile-search">Search catalog</label>
                <input class="usa-input bg-base-darker text-white border-base-dark margin-0"
                    id="mobile-search" type="search" v-model="searchQuery"
                    placeholder="Search catalog" />
                <button class="usa-button padding-x-2 margin-0" type="submit">
                    <svg class="usa-icon width-2 text-white" aria-hidden="true" focusable="false">
                        <use xlink:href="nasawds/src/img/sprite.svg#search"></use>
                    </svg>
                </button>
            </form>

            <ul class="usa-list usa-list--unstyled">
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">Home</router-link>
                </li>
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/parts" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">Hardware Catalog</router-link>
                </li>
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/agencies" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">Agencies</router-link>
                </li>
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/news" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">Mission Logs</router-link>
                </li>
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/dsn" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">DSN Map (3D)</router-link>
                </li>
                <li class="padding-y-1 border-bottom-1px border-base-darker">
                    <router-link to="/acknowledgments" class="text-white text-no-underline display-block padding-y-1"
                        @click="isMobileMenuOpen = false">Acknowledgements</router-link>
                </li>
                <template v-if="isAuthenticated">
                    <li v-if="isAdmin" class="padding-y-1 border-bottom-1px border-base-darker">
                        <a href="http://localhost:8000/admin/" target="_blank"
                            class="text-white text-no-underline display-block padding-y-1"
                            @click="isMobileMenuOpen = false">Admin Panel</a>
                    </li>
                    <li class="padding-y-1 border-bottom-1px border-base-darker">
                        <router-link to="/profile" class="text-white text-no-underline display-block padding-y-1"
                            @click="isMobileMenuOpen = false">Profile</router-link>
                    </li>
                    <li class="padding-y-1">
                        <button @click="triggerLogout"
                            class="usa-button--unstyled text-secondary-vivid text-bold display-block padding-y-1">
                            Log out
                        </button>
                    </li>
                </template>
                <template v-else>
                    <li class="padding-y-1">
                        <router-link to="/login" class="usa-button width-full margin-0"
                            @click="isMobileMenuOpen = false">Log in</router-link>
                    </li>
                </template>
            </ul>
        </nav>
    </header>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useAuthStore } from '../stores/authStore';

export default {
    name: 'AppHeader',
    data() {
        return {
            isSystemsMenuOpen: false,
            isMobileMenuOpen: false,
            searchQuery: '',
            isAdmin: localStorage.getItem('is_admin') === 'true',
        };
    },
    computed: {
        ...mapState(useAuthStore, ['isAuthenticated', 'username', 'isAdmin']),
    },
    watch: {
        $route() {
            this.isSystemsMenuOpen = false;
            this.isMobileMenuOpen = false;
        },
        isAuthenticated(val) {
            this.isAdmin = val ? localStorage.getItem('is_admin') === 'true' : false;
        },
    },
    methods: {
        ...mapActions(useAuthStore, ['logout']),
        triggerLogout() {
            this.logout();
            this.$router.push('/login');
        },
        handleSearch() {
            if (!this.searchQuery.trim()) return;
            this.$router.push({ path: '/parts', query: { search: this.searchQuery.trim() } });
            this.searchQuery = '';
            this.isMobileMenuOpen = false;
        },
    },
};
</script>

<style scoped>
/* Wide layout — shown at >= 1390px */
.nav-wide   { display: none; }
.nav-narrow { display: flex; }
.nav-narrow-block { display: block; }
.nav-wide-center { justify-content: flex-start; }

@media (min-width: 1390px) {
    .nav-wide        { display: flex; }
    .nav-narrow      { display: none !important; }
    .nav-narrow-block { display: none !important; }
    .nav-wide-center { justify-content: center; }
}

.usa-search--small .usa-input {
    border-radius: 4px;
    height: 2rem;
}
</style>
