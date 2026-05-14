<template>
    <div class="bg-base-darkest" style="min-height: 100vh;">

        <!-- ── Mission Elapsed Time banner ── -->
        <div class="bg-primary-darker padding-y-2 border-bottom-1px border-primary-dark text-center">
            <p class="font-sans-3xs text-base-light text-uppercase margin-0 margin-bottom-1"
                style="letter-spacing: 0.1em;">
                Artemis II Mission Elapsed Time
            </p>
            <div class="display-flex flex-justify-center flex-align-end" style="gap: 4px;">
                <div v-for="(unit, i) in elapsed" :key="i" class="display-flex flex-align-end">
                    <div class="text-center">
                        <span class="font-sans-3xl text-white text-bold" style="font-family: monospace; font-size: 2.8rem; line-height: 1;">
                            {{ unit.value }}
                        </span>
                        <p class="font-sans-3xs text-base-light text-uppercase margin-0" style="letter-spacing: 0.1em;">
                            {{ unit.label }}
                        </p>
                    </div>
                    <span v-if="i < elapsed.length - 1"
                        class="text-white text-bold margin-x-1"
                        style="font-size: 2rem; line-height: 1.2; margin-bottom: 18px;">:</span>
                </div>
            </div>
            <p class="font-sans-3xs text-base-light margin-top-1 margin-bottom-0">
                Launch: APR 01, 2026 06:35 UTC
            </p>
        </div>

        <!-- ── Page header ── -->
        <div class="bg-base-darker border-bottom-1px border-base-dark padding-y-3">
            <div class="grid-container">
                <div class="display-flex flex-align-center flex-justify">
                    <div>
                        <span class="usa-tag bg-secondary margin-bottom-1 display-inline-block">LIVE</span>
                        <h1 class="font-sans-2xl text-white text-bold margin-0">
                            Mission Logs — Artemis II
                        </h1>
                        <p class="font-sans-xs text-base-light margin-top-05 margin-bottom-0">
                            KSC's first crewed lunar flyby mission. All times UTC.
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <div class="grid-container padding-y-4">
            <div class="grid-row grid-gap-4">

                <!-- ── Video embed ── -->
                <div class="grid-col-12 margin-bottom-4">
                    <div class="video-wrapper border-1px border-base-dark">
                        <iframe
                            src="https://www.youtube.com/embed/6RwfNBtepa4"
                            title="NASA's Artemis II Live Views from Orion"
                            frameborder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerpolicy="strict-origin-when-cross-origin"
                            allowfullscreen>
                        </iframe>
                    </div>
                    <p class="font-sans-3xs text-base-dark margin-top-1 margin-bottom-0">
                        Live Views from Orion — NASA's Artemis II Mission Coverage
                    </p>
                </div>

                <!-- ── Main: search + news list ── -->
                <div class="grid-col-12 tablet:grid-col-8">

                    <!-- Search + filter bar -->
                    <div class="bg-base-darker border-1px border-base-dark padding-2 margin-bottom-3">
                        <div class="grid-row grid-gap-2">
                            <div class="grid-col-12 tablet:grid-col-6">
                                <label class="usa-label text-base-light margin-top-0" for="news-search">
                                    Search
                                </label>
                                <input id="news-search" type="search"
                                    class="usa-input margin-top-0 bg-base-darkest text-white border-base-dark"
                                    v-model="searchQuery"
                                    placeholder="Search title, content…" />
                            </div>
                            <div class="grid-col-6 tablet:grid-col-3">
                                <label class="usa-label text-base-light margin-top-0" for="cat-filter">
                                    Category
                                </label>
                                <select id="cat-filter"
                                    class="usa-select margin-top-0 bg-base-darkest text-white border-base-dark"
                                    v-model="categoryFilter">
                                    <option value="">All</option>
                                    <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
                                </select>
                            </div>
                            <div class="grid-col-6 tablet:grid-col-3">
                                <label class="usa-label text-base-light margin-top-0" for="date-filter">
                                    Date
                                </label>
                                <input id="date-filter" type="date"
                                    class="usa-input margin-top-0 bg-base-darkest text-white border-base-dark"
                                    v-model="dateFilter" />
                            </div>
                        </div>
                        <div class="display-flex flex-align-center margin-top-2" style="gap: 8px;">
                            <span class="font-sans-3xs text-base-light">
                                {{ filteredNews.length }} result{{ filteredNews.length !== 1 ? 's' : '' }}
                            </span>
                            <button v-if="searchQuery || categoryFilter || dateFilter"
                                @click="clearFilters"
                                class="usa-button usa-button--unstyled font-sans-3xs text-accent-cool">
                                Clear filters ×
                            </button>
                        </div>
                    </div>

                    <!-- News cards -->
                    <div v-if="pagedNews.length === 0" class="text-center padding-y-6">
                        <p class="font-sans-sm text-base-light">No mission logs match your search.</p>
                    </div>

                    <article v-for="item in pagedNews" :key="item.id"
                        class="bg-base-darker border-1px border-base-dark margin-bottom-2">
                        <div class="padding-3">
                            <div class="display-flex flex-align-center margin-bottom-1" style="gap: 8px;">
                                <span class="usa-tag" :class="categoryClass(item.category)">
                                    {{ item.category }}
                                </span>
                                <time class="font-sans-3xs text-base-light"
                                    :datetime="item.date">
                                    {{ formatDate(item.date) }}
                                </time>
                                <span class="font-sans-3xs text-base-dark">· {{ item.author }}</span>
                            </div>
                            <h2 class="font-sans-md text-white text-bold margin-top-0 margin-bottom-1">
                                {{ item.title }}
                            </h2>
                            <p class="font-sans-xs text-base-light margin-0" style="line-height: 1.7;">
                                {{ item.content }}
                            </p>
                        </div>
                    </article>

                    <!-- Pagination -->
                    <div v-if="totalPages > 1"
                        class="display-flex flex-justify-center flex-align-center padding-y-3"
                        style="gap: 8px;">
                        <button class="usa-button usa-button--outline usa-button--inverse margin-0"
                            :disabled="page === 1" @click="page = 1">First</button>
                        <button class="usa-button usa-button--outline usa-button--inverse margin-0"
                            :disabled="page === 1" @click="page--">‹ Prev</button>
                        <span class="font-sans-xs text-base-light">{{ page }} / {{ totalPages }}</span>
                        <button class="usa-button usa-button--outline usa-button--inverse margin-0"
                            :disabled="page >= totalPages" @click="page++">Next ›</button>
                        <button class="usa-button usa-button--outline usa-button--inverse margin-0"
                            :disabled="page >= totalPages" @click="page = totalPages">Last</button>
                    </div>
                </div>

                <!-- ── Sidebar: live updates ── -->
                <aside class="grid-col-12 tablet:grid-col-4" aria-label="Live mission updates">
                    <div class="bg-base-darker border-1px border-base-dark padding-0 position-sticky top-0">
                        <div class="display-flex flex-align-center padding-2 border-bottom-1px border-base-dark"
                            style="gap: 8px;">
                            <span class="status-dot status-dot--live"></span>
                            <h2 class="font-sans-xs text-white text-bold margin-0 text-uppercase"
                                style="letter-spacing: 0.05em;">
                                Live Mission Updates
                            </h2>
                        </div>
                        <ul class="usa-list usa-list--unstyled margin-0">
                            <li v-for="item in recentNews" :key="item.id"
                                class="padding-2 border-bottom-1px border-base-dark">
                                <p class="font-sans-3xs text-base-dark text-uppercase margin-0 margin-bottom-05"
                                    style="letter-spacing: 0.05em;">
                                    {{ timeAgo(item.date) }}
                                </p>
                                <p class="font-sans-xs text-white margin-0" style="line-height: 1.5;">
                                    {{ item.title }}
                                </p>
                                <span class="usa-tag margin-top-1 display-inline-block"
                                    :class="categoryClass(item.category)"
                                    style="font-size: 9px;">
                                    {{ item.category }}
                                </span>
                            </li>
                        </ul>
                    </div>
                </aside>

            </div>
        </div>
    </div>
</template>

<script>
import newsData from '@/data/missionNews.json';

const LAUNCH_DATE = new Date('2026-04-01T06:35:00Z');
const PAGE_SIZE = 5;

const CATEGORY_CLASSES = {
    'Launch':         'bg-success-dark',
    'Manoeuvre':      'bg-primary',
    'Operations':     'bg-base-dark',
    'Health & Science': 'bg-accent-cool-dark',
    'EVA':            'bg-violet-warm-60',
    'Milestone':      'bg-gold-30v',
    'Anomaly':        'bg-secondary',
    'Re-entry':       'bg-accent-warm-dark',
    'Recovery':       'bg-success',
    'Announcement':   'bg-primary-dark',
};

export default {
    name: 'NewsView',
    data() {
        return {
            news: [...newsData].sort((a, b) => new Date(b.date) - new Date(a.date)),
            searchQuery: '',
            categoryFilter: '',
            dateFilter: '',
            page: 1,
            now: new Date(),
            _ticker: null,
        };
    },
    computed: {
        categories() {
            return [...new Set(newsData.map(n => n.category))].sort();
        },

        filteredNews() {
            const q = this.searchQuery.toLowerCase();
            return this.news.filter(item => {
                const matchSearch = !q
                    || item.title.toLowerCase().includes(q)
                    || item.content.toLowerCase().includes(q)
                    || item.author.toLowerCase().includes(q);

                const matchCat = !this.categoryFilter
                    || item.category === this.categoryFilter;

                const matchDate = !this.dateFilter
                    || item.date.startsWith(this.dateFilter);

                return matchSearch && matchCat && matchDate;
            });
        },

        totalPages() {
            return Math.ceil(this.filteredNews.length / PAGE_SIZE) || 1;
        },

        pagedNews() {
            const start = (this.page - 1) * PAGE_SIZE;
            return this.filteredNews.slice(start, start + PAGE_SIZE);
        },

        recentNews() {
            return this.news.slice(0, 6);
        },

        elapsed() {
            const diff = Math.max(0, this.now - LAUNCH_DATE);
            const totalSecs = Math.floor(diff / 1000);
            const days  = Math.floor(totalSecs / 86400);
            const hrs   = Math.floor((totalSecs % 86400) / 3600);
            const mins  = Math.floor((totalSecs % 3600) / 60);
            const secs  = totalSecs % 60;
            return [
                { value: String(days).padStart(2, '0'),  label: 'Days' },
                { value: String(hrs).padStart(2, '0'),   label: 'Hrs' },
                { value: String(mins).padStart(2, '0'),  label: 'Mins' },
                { value: String(secs).padStart(2, '0'),  label: 'Secs' },
            ];
        },
    },
    watch: {
        // Reset to page 1 whenever filters change
        searchQuery()    { this.page = 1; },
        categoryFilter() { this.page = 1; },
        dateFilter()     { this.page = 1; },
    },
    mounted() {
        this._ticker = setInterval(() => { this.now = new Date(); }, 1000);
    },
    beforeUnmount() {
        clearInterval(this._ticker);
    },
    methods: {
        clearFilters() {
            this.searchQuery = '';
            this.categoryFilter = '';
            this.dateFilter = '';
        },

        formatDate(iso) {
            return new Date(iso).toLocaleString('en-AU', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
            }) + ' UTC';
        },

        timeAgo(iso) {
            const diff = this.now - new Date(iso);
            const h = Math.floor(diff / 3600000);
            const d = Math.floor(h / 24);
            if (d > 0) return `${d} day${d > 1 ? 's' : ''} ago`;
            if (h > 0) return `${h} hour${h > 1 ? 's' : ''} ago`;
            return 'Just now';
        },

        categoryClass(cat) {
            return CATEGORY_CLASSES[cat] || 'bg-base';
        },
    },
};
</script>

<style scoped>
/* Responsive 16:9 video embed */
.video-wrapper {
    position: relative;
    padding-bottom: 56.25%;
    height: 0;
    overflow: hidden;
    background: #000;
}
.video-wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}

.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    display: inline-block;
}
.status-dot--live {
    background: #e52207;
    box-shadow: 0 0 6px #e52207;
    animation: pulse 1.2s ease-in-out infinite;
}
@keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.3; }
}
</style>
