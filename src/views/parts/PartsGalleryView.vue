<template>
    <div class="parts-page display-flex flex-column bg-base-lightest">

        <!-- Title bar -->
        <div class="bg-primary-darker text-white padding-x-3 padding-y-2 display-flex flex-align-center border-bottom-1px border-base-dark flex-no-shrink">
            <h1 class="font-sans-md margin-0 flex-1 text-uppercase text-normal">Hardware Databank / VAB Overview</h1>
            <span class="font-sans-3xs text-base-light display-none desktop:display-block">
                Showing {{ parts.length }} matching components
            </span>
            <!-- Mobile filter toggle -->
            <button
                class="usa-button usa-button--unstyled text-white display-flex flex-align-center desktop:display-none"
                @click="filterOpen = !filterOpen"
                :aria-expanded="filterOpen"
                aria-controls="filter-sidebar">
                <span class="usa-icon usa-icon--filter_alt margin-right-05"></span>
                Filters
            </button>
        </div>

        <!-- ── Desktop layout: side-by-side with drag handles ── -->
        <div v-if="isDesktop"
            class="display-flex flex-1 position-relative"
            style="overflow: hidden; min-height: 0;"
            @mousemove="onDrag" @mouseup="stopDrag" @mouseleave="stopDrag">

            <!-- Left pane: filter + card list -->
            <div class="display-flex flex-row bg-white border-right-1px border-base-lighter position-relative z-index-100 flex-no-shrink shadow-2"
                :style="{ width: sidebarWidth + 'px' }">
                <div class="width-card-lg border-right-1px border-base-lighter flex-no-shrink height-full" style="overflow-y: auto;">
                    <CatalogFilterSidebar />
                </div>
                <div class="flex-1 display-flex flex-column bg-base-lightest height-full" style="overflow-y: auto;">
                    <div class="display-flex flex-justify flex-align-center padding-2 border-bottom-1px border-base-lighter bg-white position-sticky top-0 z-index-100">
                        <!-- Sort dropdown -->
                        <div class="display-flex flex-align-center" style="gap: 6px;">
                            <label for="sort-select" class="font-sans-3xs text-base-dark text-bold">Sort:</label>
                            <select id="sort-select" v-model="sortKey"
                                class="usa-select margin-top-0"
                                style="height: 2rem; font-size: 12px; padding: 0 2rem 0 8px; width: auto;">
                                <option value="default">Default (Mass)</option>
                                <option value="alpha_asc">A → Z</option>
                                <option value="alpha_desc">Z → A</option>
                                <option value="likes">Most Liked</option>
                            </select>
                        </div>
                        <!-- Comments trigger -->
                        <button v-if="selectedPart"
                            class="usa-button usa-button--outline margin-0"
                            style="font-size: 12px; padding: 4px 10px; height: 2rem;"
                            @click="commentsOpen = true">
                            <fa-icon icon="comment-dots" style="margin-right: 4px;" />
                            Comments
                        </button>
                        <span v-else class="font-sans-3xs text-base-light">
                            Showing {{ sortedParts.length }} components
                        </span>
                    </div>
                    <div class="padding-2 card-grid flex-1">
                        <div v-if="isLoading" class="text-center padding-4 font-sans-xs text-base-dark">Querying databank...</div>
                        <PartCard v-else v-for="part in sortedParts" :key="part.id" :part="part" />
                    </div>
                    <PaginationBar v-if="!isLoading && parts.length > 0"
                        :currentPage="currentPage" :totalPages="totalPages"
                        :hasNext="hasNext" :hasPrevious="hasPrevious"
                        @go="goToPage" />
                </div>
                <div class="resize-handle shadow-2" @mousedown="startDrag" title="Drag to resize" aria-hidden="true">
                    <div class="grip-lines">||</div>
                </div>
            </div>

            <!-- Right pane: 3D viewer + detail panel -->
            <div ref="rightColumn" class="flex-1 display-flex flex-column"
                style="overflow: hidden; position: relative; min-width: 0;"
                @mousemove="onPanelDrag" @mouseup="stopPanelDrag" @mouseleave="stopPanelDrag">
                <Part3DViewer :style="{ flex: '1 1 auto', minHeight: '120px', overflow: 'hidden' }" />
                <button class="panel-resize-handle" @mousedown.stop="startPanelDrag"
                    aria-label="Drag to resize detail panel">
                    <span aria-hidden="true">⠿</span>
                </button>
                <PartDetailPanel :style="{ height: panelHeight + 'px', flexShrink: 0 }" />
            </div>
        </div>

        <!-- ── Mobile / Tablet layout: stacked ── -->
        <div v-else class="display-flex flex-column flex-1" style="overflow-y: auto; min-height: 0;">

            <!-- Collapsible filter sidebar -->
            <div id="filter-sidebar"
                class="border-bottom-1px border-base-lighter bg-white"
                :class="filterOpen ? 'display-block' : 'display-none'"
                style="max-height: 60vh; overflow-y: auto;">
                <CatalogFilterSidebar />
            </div>

            <!-- Sort bar -->
            <div class="display-flex flex-justify flex-align-center padding-2 border-bottom-1px border-base-lighter bg-white flex-no-shrink">
                <div class="display-flex flex-align-center" style="gap: 6px;">
                    <label for="sort-select-mobile" class="font-sans-3xs text-base-dark text-bold">Sort:</label>
                    <select id="sort-select-mobile" v-model="sortKey"
                        class="usa-select margin-top-0"
                        style="height: 2rem; font-size: 12px; padding: 0 2rem 0 8px; width: auto;">
                        <option value="default">Default</option>
                        <option value="alpha_asc">A → Z</option>
                        <option value="alpha_desc">Z → A</option>
                        <option value="likes">Most Liked</option>
                    </select>
                </div>
                <span class="font-sans-3xs text-base-dark">{{ sortedParts.length }} results</span>
            </div>

            <!-- Card grid -->
            <div class="padding-2 card-grid">
                <div v-if="isLoading" class="text-center padding-4 font-sans-xs text-base-dark">Querying databank...</div>
                <PartCard v-else v-for="part in sortedParts" :key="part.id" :part="part" />
            </div>

            <PaginationBar v-if="!isLoading && parts.length > 0"
                :currentPage="currentPage" :totalPages="totalPages"
                :hasNext="hasNext" :hasPrevious="hasPrevious"
                @go="goToPage" />

            <!-- Detail panel — shown below list when a part is selected -->
            <div v-if="selectedPart" class="border-top-2px border-primary bg-white flex-no-shrink">
                <Part3DViewer style="height: 260px;" />
                <PartDetailPanel style="height: auto; min-height: 200px;" />
            </div>
        </div>

    </div>

    <!-- Comments modal -->
    <Teleport to="body">
        <PartCommentsModal
            :isOpen="commentsOpen"
            :partId="selectedPart?.id ?? null"
            :partTitle="selectedPart?.title ?? ''"
            @close="commentsOpen = false" />
    </Teleport>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import { useLikesStore } from '@/stores/likesStore';
import PartCard from '@/components/catalog/PartCard.vue';
import CatalogFilterSidebar from '@/components/catalog/CatalogFilterSidebar.vue';
import Part3DViewer from '@/components/catalog/Part3DViewer.vue';
import PartDetailPanel from '@/components/catalog/PartDetailPanel.vue';
import PaginationBar from '@/components/catalog/PaginationBar.vue';
import PartCommentsModal from '@/components/catalog/PartCommentsModal.vue';

const DESKTOP_BREAKPOINT = 1024;

export default {
    name: 'PartsGalleryView',
    components: { PartCard, CatalogFilterSidebar, Part3DViewer, PartDetailPanel, PaginationBar, PartCommentsModal },
    data() {
        return {
            sidebarWidth: 700,
            isDragging: false,
            panelHeight: 260,
            isPanelDragging: false,
            customPage: 1,
            filterOpen: false,
            isDesktop: window.innerWidth >= DESKTOP_BREAKPOINT,
            sortKey: 'default',
            commentsOpen: false,
        };
    },
    computed: {
        ...mapState(useVabStore, [
            'parts', 'isLoading', 'currentPage', 'totalCount',
            'hasNext', 'hasPrevious', 'selectedPart',
        ]),
        totalPages() {
            return Math.ceil(this.totalCount / 20) || 1;
        },
        sortedParts() {
            const likesStore = useLikesStore();
            const arr = [...this.parts];
            if (this.sortKey === 'alpha_asc') {
                return arr.sort((a, b) => a.title.localeCompare(b.title));
            }
            if (this.sortKey === 'alpha_desc') {
                return arr.sort((a, b) => b.title.localeCompare(a.title));
            }
            if (this.sortKey === 'likes') {
                return arr.sort((a, b) => likesStore.likeCount(b.id) - likesStore.likeCount(a.id));
            }
            return arr; // default — server order (mass asc)
        },
    },
    watch: {
        currentPage: {
            immediate: true,
            handler(val) { this.customPage = val; },
        },
    },
    async mounted() {
        // Pick up search or agency filter passed via query params (e.g. from home page)
        const q = this.$route.query.search;
        const agency = this.$route.query.agency;
        const params = {};
        if (q) params.search = q;
        if (agency) params.agency = agency;
        await this.fetchParts(Object.keys(params).length ? params : {});
        this._onResize = () => {
            this.isDesktop = window.innerWidth >= DESKTOP_BREAKPOINT;
        };
        window.addEventListener('resize', this._onResize);
    },
    beforeUnmount() {
        window.removeEventListener('resize', this._onResize);
    },
    methods: {
        ...mapActions(useVabStore, ['fetchParts']),

        goToPage(pageNumber) {
            if (pageNumber < 1 || pageNumber > this.totalPages) return;
            this.fetchParts({ page: pageNumber });
            const grid = this.$el.querySelector('.card-grid');
            if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },

        // Horizontal resize
        startDrag() { this.isDragging = true; document.body.style.cursor = 'ew-resize'; },
        onDrag(e) {
            if (!this.isDragging) return;
            let w = e.clientX;
            if (w < 400) w = 400;
            if (w > window.innerWidth * 0.9) w = window.innerWidth * 0.9;
            this.sidebarWidth = w;
        },
        stopDrag() {
            if (this.isDragging) { this.isDragging = false; document.body.style.cursor = 'default'; }
        },

        // Vertical resize
        startPanelDrag() { this.isPanelDragging = true; document.body.style.cursor = 'ns-resize'; },
        onPanelDrag(e) {
            if (!this.isPanelDragging) return;
            const col = this.$refs.rightColumn;
            if (!col) return;
            let h = col.getBoundingClientRect().bottom - e.clientY;
            if (h < 120) h = 120;
            if (h > col.clientHeight - 120) h = col.clientHeight - 120;
            this.panelHeight = h;
        },
        stopPanelDrag() {
            if (this.isPanelDragging) { this.isPanelDragging = false; document.body.style.cursor = 'default'; }
        },
    },
};
</script>

<style scoped>
.parts-page {
    height: calc(100vh - 80px);
    overflow: hidden;
}

/* On mobile the page scrolls naturally */
@media (max-width: 1023px) {
    .parts-page {
        height: auto;
        overflow: visible;
    }
}

.card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1rem;
    align-items: start;
    align-content: start;
}

/* Horizontal drag handle */
.resize-handle {
    position: absolute;
    right: -14px;
    top: 50%;
    transform: translateY(-50%);
    width: 14px;
    height: 48px;
    background: white;
    border: 1px solid #dfe1e2;
    border-left: none;
    border-radius: 0 4px 4px 0;
    cursor: ew-resize;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
}
.resize-handle:hover { background: #f0f0f0; }
.grip-lines {
    color: #71767a;
    font-size: 10px;
    font-weight: bold;
    letter-spacing: -1px;
    user-select: none;
}

/* Vertical drag handle */
.panel-resize-handle {
    position: absolute;
    bottom: v-bind('panelHeight + "px"');
    left: 50%;
    transform: translateX(-50%);
    z-index: 200;
    width: 48px;
    height: 14px;
    background: white;
    border: 1px solid #dfe1e2;
    border-radius: 4px 4px 0 0;
    cursor: ns-resize;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 -2px 6px rgba(0,0,0,0.1);
    padding: 0;
    font-size: 10px;
    color: #71767a;
    user-select: none;
}
.panel-resize-handle:hover,
.panel-resize-handle:focus-visible {
    background: #e8f0fe;
    border-color: #2491ff;
    outline: 2px solid #2491ff;
    outline-offset: 0;
}

input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
input[type=number] { -moz-appearance: textfield; }
</style>
