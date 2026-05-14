<template>
    <div class="bg-base-lightest" style="min-height: calc(100vh - 80px);">

        <!-- Title bar -->
        <div class="bg-primary-darker border-bottom-1px border-primary-dark padding-y-3">
            <div class="grid-container">
                <h1 class="font-sans-2xl text-white text-bold margin-0">Certified Manufacturers</h1>
                <p class="font-sans-xs text-base-light margin-top-05 margin-bottom-0">
                    {{ agencies.length }} registered agencies in the KSC hardware databank
                </p>
            </div>
        </div>

        <div class="grid-container padding-y-4">

            <!-- Search + filter -->
            <div class="bg-white border-1px border-base-lighter padding-3 margin-bottom-4">
                <div class="grid-row grid-gap-2 flex-align-end">
                    <div class="grid-col-12 tablet:grid-col-6">
                        <label class="usa-label text-ink margin-top-0" for="agency-search">
                            Search agencies
                        </label>
                        <input id="agency-search" type="search"
                            class="usa-input margin-top-0"
                            v-model="searchQuery"
                            placeholder="Name, description, mentality…" />
                    </div>
                    <div class="grid-col-12 tablet:grid-col-4">
                        <label class="usa-label text-ink margin-top-0" for="mentality-filter">
                            Mentality
                        </label>
                        <select id="mentality-filter" class="usa-select margin-top-0"
                            v-model="mentalityFilter">
                            <option value="">All</option>
                            <option v-for="m in allMentalities" :key="m" :value="m">{{ m }}</option>
                        </select>
                    </div>
                    <div class="grid-col-12 tablet:grid-col-2 display-flex flex-align-end">
                        <button v-if="searchQuery || mentalityFilter"
                            @click="searchQuery = ''; mentalityFilter = ''"
                            class="usa-button usa-button--outline width-full margin-0">
                            Clear
                        </button>
                    </div>
                </div>
                <p class="font-sans-3xs text-base-dark margin-top-2 margin-bottom-0">
                    {{ filtered.length }} result{{ filtered.length !== 1 ? 's' : '' }}
                </p>
            </div>

            <!-- Loading -->
            <div v-if="loading" class="text-center padding-y-6">
                <p class="font-sans-sm text-base-dark">Loading manufacturers…</p>
            </div>

            <!-- Grid -->
            <div v-else class="agency-grid">
                <router-link
                    v-for="agency in filtered"
                    :key="agency.id"
                    :to="{ name: 'AgencyDetail', params: { agencyId: agency.id } }"
                    class="agency-card bg-white border-1px border-base-lighter text-no-underline"
                    :aria-label="'View ' + (agency.title || agency.name)">

                    <!-- Logo -->
                    <div class="agency-card__logo bg-base-lightest display-flex flex-align-center flex-justify-center">
                        <img v-if="agency.logo_url"
                            :src="agency.logo_url"
                            :alt="(agency.title || agency.name) + ' logo'"
                            class="agency-card__img" />
                        <span v-else class="font-sans-3xs text-base-light text-center padding-1"
                            style="word-break: break-word;">
                            {{ agency.title || agency.name }}
                        </span>
                    </div>

                    <!-- Info -->
                    <div class="padding-2">
                        <p class="font-sans-xs text-ink text-bold margin-0 margin-bottom-05"
                            style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                            {{ agency.title || agency.name }}
                        </p>
                        <div v-if="agency.mentalities?.length"
                            class="display-flex flex-wrap margin-top-1" style="gap: 4px;">
                            <span v-for="m in agency.mentalities.slice(0,3)" :key="m"
                                class="usa-tag bg-base-lighter text-base-dark"
                                style="font-size: 10px; text-transform: capitalize;">
                                {{ m }}
                            </span>
                        </div>
                    </div>
                </router-link>
            </div>

        </div>
    </div>
</template>

<script>
import axios from 'axios';

const API = 'http://localhost:8000/api/catalog';

export default {
    name: 'AgencyListView',
    data() {
        return {
            agencies: [],
            loading: true,
            searchQuery: '',
            mentalityFilter: '',
        };
    },
    computed: {
        allMentalities() {
            const set = new Set(this.agencies.flatMap(a => a.mentalities ?? []));
            return [...set].sort();
        },
        filtered() {
            const q = this.searchQuery.toLowerCase();
            return this.agencies.filter(a => {
                const matchSearch = !q
                    || (a.title || a.name).toLowerCase().includes(q)
                    || (a.description || '').toLowerCase().includes(q)
                    || (a.mentalities || []).some(m => m.toLowerCase().includes(q));
                const matchMentality = !this.mentalityFilter
                    || (a.mentalities || []).includes(this.mentalityFilter);
                return matchSearch && matchMentality;
            });
        },
    },
    async mounted() {
        try {
            const res = await axios.get(`${API}/agencies/`);
            this.agencies = res.data;
        } catch (err) {
            console.error('Failed to load agencies:', err);
        } finally {
            this.loading = false;
        }
    },
};
</script>

<style scoped>
.agency-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1rem;
}

.agency-card {
    display: flex;
    flex-direction: column;
    transition: border-color 0.15s, transform 0.15s;
    cursor: pointer;
}

.agency-card:hover,
.agency-card:focus-visible {
    border-color: #2491ff;
    transform: translateY(-2px);
    outline: 2px solid #2491ff;
    outline-offset: 2px;
}

.agency-card__logo {
    height: 100px;
    padding: 12px;
    border-bottom: 1px solid #dfe1e2;
}

.agency-card__img {
    max-width: 100%;
    max-height: 76px;
    object-fit: contain;
}
</style>
