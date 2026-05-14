<template>
    <section class="bg-white padding-y-6" aria-labelledby="mfr-heading">
        <div class="grid-container">
            <h2 id="mfr-heading" class="font-sans-xl text-ink text-bold margin-top-0 margin-bottom-4">
                Certified Manufacturers
            </h2>

            <div v-if="loading" class="text-center padding-y-6">
                <span class="font-sans-xs text-base-dark">Loading manufacturers…</span>
            </div>

            <div v-else class="grid-row grid-gap-4">

                <!-- Left: paginated name list -->
                <div class="grid-col-12 tablet:grid-col-4">
                    <ul class="usa-list usa-list--unstyled margin-0">
                        <li v-for="agency in pagedAgencies" :key="agency.id">
                            <button
                                @click="active = agency; activeTab = 'Overview'"
                                class="agency-btn width-full"
                                :class="{ 'agency-btn--active': active?.id === agency.id }"
                                :aria-current="active?.id === agency.id ? 'true' : undefined">
                                {{ agency.title || agency.name }}
                            </button>
                        </li>
                    </ul>

                    <div class="display-flex flex-align-center margin-top-2" style="gap: 8px;">
                        <button class="usa-button usa-button--outline margin-0"
                            style="padding: 4px 10px; font-size: 12px;"
                            :disabled="page === 1" @click="page--">
                            ‹ Prev
                        </button>
                        <span class="font-sans-3xs text-base-dark">{{ page }} / {{ totalPages }}</span>
                        <button class="usa-button usa-button--outline margin-0"
                            style="padding: 4px 10px; font-size: 12px;"
                            :disabled="page >= totalPages" @click="page++">
                            Next ›
                        </button>
                    </div>
                </div>

                <!-- Right: detail panel -->
                <div class="grid-col-12 tablet:grid-col-8">
                    <div v-if="active">
                        <!-- Tab bar -->
                        <div class="display-flex border-bottom-1px border-base-lighter margin-bottom-3"
                            role="tablist" aria-label="Agency sections">
                            <button v-for="tab in tabs" :key="tab"
                                role="tab"
                                :aria-selected="activeTab === tab"
                                @click="activeTab = tab"
                                class="agency-tab"
                                :class="{ 'agency-tab--active': activeTab === tab }">
                                {{ tab }}
                            </button>
                        </div>

                        <!-- Overview -->
                        <div v-show="activeTab === 'Overview'" role="tabpanel">
                            <div class="display-flex" style="gap: 24px; align-items: flex-start;">
                                <div v-if="active.logo_url"
                                    class="logo-box bg-base-lightest border-1px border-base-lighter flex-no-shrink display-flex flex-align-center flex-justify-center">
                                    <img :src="active.logo_url"
                                        :alt="(active.title || active.name) + ' logo'"
                                        style="max-width:100%; max-height:100%; object-fit:contain;" />
                                </div>
                                <div style="min-width:0;">
                                    <h3 class="font-sans-lg text-ink text-bold margin-top-0 margin-bottom-1">
                                        {{ active.title || active.name }}
                                    </h3>
                                    <p v-if="active.description"
                                        class="font-sans-sm text-base-dark margin-top-0 margin-bottom-2"
                                        style="line-height:1.6;">
                                        {{ active.description }}
                                    </p>
                                    <p v-else class="font-sans-sm text-base-light font-italic margin-0">
                                        No description on file.
                                    </p>
                                    <div v-if="active.mentalities?.length"
                                        class="display-flex flex-wrap margin-top-2" style="gap:6px;">
                                        <span v-for="m in active.mentalities" :key="m"
                                            class="usa-tag bg-base-lighter text-base-dark"
                                            style="text-transform:capitalize;">
                                            {{ m }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Browse Parts -->
                        <div v-show="activeTab === 'Browse Parts'" role="tabpanel">
                            <p class="font-sans-sm text-base-dark margin-top-0 margin-bottom-3">
                                Browse all components manufactured by
                                <strong>{{ active.title || active.name }}</strong>.
                            </p>
                            <router-link
                                :to="{ path: '/parts', query: { agency: active.name } }"
                                class="usa-button">
                                View Parts in Catalog
                            </router-link>
                        </div>
                    </div>

                    <div v-else class="text-center padding-y-6">
                        <p class="font-sans-sm text-base-light">Select a manufacturer from the list.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
const PAGE_SIZE = 10;

export default {
    name: 'ManufacturerBrowser',
    props: {
        agencies: { type: Array, default: () => [] },
        loading:  { type: Boolean, default: false },
    },
    data() {
        return {
            page: 1,
            active: null,
            activeTab: 'Overview',
            tabs: ['Overview', 'Browse Parts'],
        };
    },
    computed: {
        totalPages() {
            return Math.ceil(this.agencies.length / PAGE_SIZE) || 1;
        },
        pagedAgencies() {
            const start = (this.page - 1) * PAGE_SIZE;
            return this.agencies.slice(start, start + PAGE_SIZE);
        },
    },
    watch: {
        agencies(val) {
            this.active = val[0] || null;
        },
        page() {
            this.active = this.pagedAgencies[0] || null;
        },
    },
};
</script>

<style scoped>
.agency-btn {
    display: block;
    text-align: left;
    background: none;
    border: none;
    border-left: 3px solid transparent;
    padding: 10px 14px;
    font-size: 13px;
    color: #1b1b1b;
    cursor: pointer;
    transition: background 0.1s, border-color 0.1s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.agency-btn:hover { background: #f0f0f0; border-left-color: #a9aeb1; }
.agency-btn--active { background: #e8f0fe; border-left-color: #2491ff; font-weight: bold; color: #005ea2; }
.agency-btn:focus-visible { outline: 2px solid #2491ff; outline-offset: -2px; }

.logo-box { width: 120px; height: 120px; padding: 12px; flex-shrink: 0; }

.agency-tab {
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: bold;
    color: #71767a;
    cursor: pointer;
    margin-bottom: -1px;
    transition: color 0.1s, border-color 0.1s;
}
.agency-tab:hover { color: #1b1b1b; }
.agency-tab--active { color: #005ea2; border-bottom-color: #005ea2; }
.agency-tab:focus-visible { outline: 2px solid #2491ff; outline-offset: 2px; }
</style>
