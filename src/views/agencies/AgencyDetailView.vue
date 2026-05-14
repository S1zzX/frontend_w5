<template>
    <div class="bg-base-lightest" style="min-height: calc(100vh - 80px);">

        <!-- Loading -->
        <div v-if="loading" class="text-center padding-y-8">
            <p class="font-sans-sm text-base-dark">Loading agency…</p>
        </div>

        <!-- Not found -->
        <div v-else-if="!agency" class="grid-container padding-y-6 text-center">
            <p class="font-sans-lg text-base-dark">Agency not found.</p>
            <router-link to="/agencies" class="usa-button">Back to Agencies</router-link>
        </div>

        <template v-else>
            <!-- Hero bar -->
            <div class="bg-primary-darker border-bottom-1px border-primary-dark padding-y-4">
                <div class="grid-container display-flex flex-align-center" style="gap: 24px;">
                    <div v-if="agency.logo_url"
                        class="bg-white border-1px border-base-lighter display-flex flex-align-center flex-justify-center flex-no-shrink"
                        style="width: 80px; height: 80px; padding: 8px;">
                        <img :src="agency.logo_url"
                            :alt="(agency.title || agency.name) + ' logo'"
                            style="max-width: 100%; max-height: 100%; object-fit: contain;" />
                    </div>
                    <div>
                        <h1 class="font-sans-2xl text-white text-bold margin-0">
                            {{ agency.title || agency.name }}
                        </h1>
                        <div v-if="agency.mentalities?.length"
                            class="display-flex flex-wrap margin-top-1" style="gap: 6px;">
                            <span v-for="m in agency.mentalities" :key="m"
                                class="usa-tag bg-primary-dark"
                                style="text-transform: capitalize;">{{ m }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="grid-container padding-y-4">
                <div class="grid-row grid-gap-4">

                    <!-- Left: description + back -->
                    <div class="grid-col-12 tablet:grid-col-4">
                        <div class="bg-white border-1px border-base-lighter padding-3 margin-bottom-3">
                            <h2 class="font-sans-md text-ink text-bold margin-top-0 margin-bottom-2">
                                About
                            </h2>
                            <p v-if="agency.description"
                                class="font-sans-sm text-base-dark margin-0"
                                style="line-height: 1.7;">
                                {{ agency.description }}
                            </p>
                            <p v-else class="font-sans-sm text-base-light font-italic margin-0">
                                No description on file.
                            </p>
                        </div>
                        <router-link to="/agencies"
                            class="usa-button usa-button--outline display-block text-center">
                            ← All Agencies
                        </router-link>
                    </div>

                    <!-- Right: parts list -->
                    <div class="grid-col-12 tablet:grid-col-8">
                        <div class="display-flex flex-justify flex-align-center margin-bottom-2">
                            <h2 class="font-sans-lg text-ink text-bold margin-0">
                                Components
                            </h2>
                            <span class="usa-tag bg-base-lighter text-base-dark">
                                {{ agency.parts?.length ?? 0 }} parts
                            </span>
                        </div>

                        <!-- Part search -->
                        <div class="margin-bottom-3">
                            <label class="usa-sr-only" for="part-search">Search parts</label>
                            <input id="part-search" type="search"
                                class="usa-input margin-0"
                                v-model="partSearch"
                                placeholder="Search components…" />
                        </div>

                        <div v-if="!filteredParts.length" class="text-center padding-y-4">
                            <p class="font-sans-sm text-base-light">No components match your search.</p>
                        </div>

                        <table v-else
                            class="usa-table usa-table--borderless usa-table--striped width-full margin-0">
                            <caption class="usa-sr-only">Parts by {{ agency.title || agency.name }}</caption>
                            <thead>
                                <tr>
                                    <th scope="col" class="font-sans-xs text-ink">Component</th>
                                    <th scope="col" class="font-sans-xs text-ink">Category</th>
                                    <th scope="col" class="font-sans-xs text-ink text-right">Mass (t)</th>
                                    <th scope="col" class="font-sans-xs text-ink text-right">Cost (√)</th>
                                    <th scope="col" class="font-sans-xs text-ink text-center">3D</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="part in pagedParts" :key="part.id"
                                    class="cursor-pointer hover:bg-base-lightest"
                                    @click="$router.push({ path: '/parts', query: { search: part.title } })">
                                    <td class="font-sans-xs text-ink text-bold">{{ part.title }}</td>
                                    <td class="font-sans-xs text-base-dark">{{ part.category }}</td>
                                    <td class="font-sans-xs text-ink text-right">
                                        {{ part.mass != null ? part.mass : '—' }}
                                    </td>
                                    <td class="font-sans-xs text-ink text-right">{{ part.cost.toLocaleString() }}</td>
                                    <td class="text-center">
                                        <span v-if="part.gltf_url" class="usa-tag bg-mint-cool-vivid"
                                            style="font-size: 9px;">Yes</span>
                                        <span v-else class="usa-tag bg-base-light"
                                            style="font-size: 9px;">No</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <!-- Pagination -->
                        <div v-if="totalPages > 1"
                            class="display-flex flex-justify-center flex-align-center padding-y-3"
                            style="gap: 8px;">
                            <button class="usa-button usa-button--outline margin-0"
                                :disabled="page === 1" @click="page--">‹ Prev</button>
                            <span class="font-sans-xs text-base-dark">{{ page }} / {{ totalPages }}</span>
                            <button class="usa-button usa-button--outline margin-0"
                                :disabled="page >= totalPages" @click="page++">Next ›</button>
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<script>
import axios from 'axios';

const API = 'http://localhost:8000/api/catalog';
const PAGE_SIZE = 20;

export default {
    name: 'AgencyDetailView',
    props: {
        agencyId: { type: [String, Number], required: true },
    },
    data() {
        return {
            agency: null,
            loading: true,
            partSearch: '',
            page: 1,
        };
    },
    computed: {
        filteredParts() {
            const q = this.partSearch.toLowerCase();
            if (!q) return this.agency?.parts ?? [];
            return (this.agency?.parts ?? []).filter(p =>
                p.title.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
            );
        },
        totalPages() {
            return Math.ceil(this.filteredParts.length / PAGE_SIZE) || 1;
        },
        pagedParts() {
            const start = (this.page - 1) * PAGE_SIZE;
            return this.filteredParts.slice(start, start + PAGE_SIZE);
        },
    },
    watch: {
        partSearch() { this.page = 1; },
    },
    async mounted() {
        try {
            const res = await axios.get(`${API}/agencies/${this.agencyId}/`);
            this.agency = res.data;
        } catch (err) {
            console.error('Failed to load agency:', err);
        } finally {
            this.loading = false;
        }
    },
};
</script>
