<template>
    <div class="flex-1 display-flex flex-column bg-base-lightest height-full" style="overflow-y: auto;">
        <div
            class="display-flex flex-justify flex-align-center padding-2 border-bottom-1px border-base-lighter bg-white position-sticky top-0 z-index-100">
            <span class="font-sans-3xs text-base-dark text-bold">Sort: Relevance</span>
            <span class="font-sans-3xs text-base-dark text-bold">Showing {{ parts.length }} of {{ totalCount }}</span>
        </div>

        <div class="padding-2 responsive-card-grid">
            <PartCard v-for="part in parts" :key="part.id" :part="part" />
        </div>

        <div class="padding-2 responsive-card-grid flex-1">
            <div v-if="isLoading" class="text-center padding-4 font-sans-xs">Querying databank...</div>
            <PartCard v-else v-for="part in parts" :key="part.id" :part="part" />
        </div>

        <div v-if="!isLoading && parts.length > 0"
            class="display-flex flex-justify-center flex-align-center padding-y-4" style="gap: 16px;">
            <button @click="goToPage(currentPage - 1)" :disabled="!hasPrevious"
                class="border-0 display-flex flex-align-center text-bold"
                :style="{ backgroundColor: hasPrevious ? '#2491ff' : '#dfe1e2', color: hasPrevious ? 'white' : '#71767a', padding: '8px 16px', borderRadius: '3px', fontSize: '13px', cursor: hasPrevious ? 'pointer' : 'not-allowed' }">
                <span class="usa-icon usa-icon--navigate_before" style="margin-right: 4px;"></span> Previous
            </button>

            <div class="text-base text-bold" style="font-size: 13px; color: #1b1b1b;">
                Page {{ currentPage }} <span v-if="totalPages" class="text-base-light" style="color: #71767a;">of {{
                    totalPages }}</span>
            </div>

            <button @click="goToPage(currentPage + 1)" :disabled="!hasNext"
                class="border-0 display-flex flex-align-center text-bold"
                :style="{ backgroundColor: hasNext ? '#2491ff' : '#dfe1e2', color: hasNext ? 'white' : '#71767a', padding: '8px 16px', borderRadius: '3px', fontSize: '13px', cursor: hasNext ? 'pointer' : 'not-allowed' }">
                Next <span class="usa-icon usa-icon--navigate_next" style="margin-left: 4px;"></span>
            </button>
        </div>

        <div class="padding-y-4 display-flex flex-justify-center" v-if="hasMorePages">
            <button @click="loadMoreParts" :disabled="isLoading"
                class="usa-button usa-button--outline bg-white cursor-pointer" style="min-width: 200px;">
                <span v-if="isLoading">Loading...</span>
                <span v-else>Load More Data</span>
            </button>
        </div>

        <div v-if="!isLoading && parts.length === 0" class="text-center padding-4 font-sans-sm text-base-dark">
            No components match your current filters.
        </div>
    </div>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import PartCard from '@/components/catalog/PartCard.vue';
import CatalogFilterSidebar from '@/components/catalog/CatalogFilterSidebar.vue';
import Part3DViewer from '@/components/catalog/Part3DViewer.vue';
import PartDetailPanel from '@/components/catalog/PartDetailPanel.vue';

export default {
    name: 'PartsGalleryView',
    components: {
        PartCard,
        CatalogFilterSidebar,
        Part3DViewer,
        PartDetailPanel
    },
    data() {
        return {
            sidebarWidth: 700,
            isDragging: false
        };
    },
    computed: {
        ...mapState(useVabStore, [
            'parts',
            'isLoading',
            'currentPage',
            'totalCount',
            'hasNext',
            'hasPrevious'
        ]),
        totalPages() {
            return Math.ceil(this.totalCount / 20);
        }
    },
    async mounted() {
        await this.fetchParts();
    },
    methods: {
        ...mapActions(useVabStore, ['fetchParts']),

        goToPage(pageNumber) {
            if (pageNumber < 1 || (this.totalPages && pageNumber > this.totalPages)) return;
            this.fetchParts({ page: pageNumber });

            // Optional: Scroll back to the top of the parts list
            const scrollContainer = this.$el.querySelector('.responsive-card-grid')?.parentElement;
            if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
        },

        // --- Resize Logic ---
        startDrag() {
            this.isDragging = true;
            document.body.style.cursor = 'ew-resize';
        },
        onDrag(e) {
            if (!this.isDragging) return;
            let newWidth = e.clientX;
            if (newWidth < 400) newWidth = 400;
            const maxAllowedWidth = window.innerWidth * 0.9;
            if (newWidth > maxAllowedWidth) newWidth = maxAllowedWidth;
            this.sidebarWidth = newWidth;
        },
        stopDrag() {
            if (this.isDragging) {
                this.isDragging = false;
                document.body.style.cursor = 'default';
            }
        }
    }
};
</script>