<template>
    <article class="card display-flex flex-column bg-white"
        style="border: 1px solid #dfe1e2; border-radius: 4px; padding: 16px; margin-bottom: 16px; position: relative;">

        <button class="position-absolute border-0 bg-transparent cursor-pointer"
            style="top: 12px; right: 12px; color: #565c65;" :aria-label="`More options for ${part.title}`">
            <span class="usa-icon usa-icon--more_vert" aria-hidden="true"></span>
        </button>

        <div v-if="part.category" style="margin-bottom: 12px;">
            <span
                style="background-color: #f0f8ff; border: 1px solid #005ea2; color: #005ea2; display: inline-block; padding: 2px 10px; font-size: 11px; font-weight: bold; text-transform: uppercase; border-radius: 12px;">
                {{ part.category }}
            </span>
        </div>

        <div class="display-flex margin-bottom-2">
            <!-- Thumbnail: spinning GLB canvas or fallback placeholder -->
            <div class="thumb-wrap bg-base-lightest border-1px border-base-lighter margin-right-2 flex-no-shrink display-flex flex-align-center flex-justify-center" aria-hidden="true">
                <canvas
                    v-if="part.gltf_url"
                    :ref="'thumb-' + part.id"
                    class="thumb-canvas">
                </canvas>
                <span v-else class="thumb-placeholder font-sans-3xs text-base-light">NO MODEL</span>
            </div>

            <div class="flex-1">
                <h3 class="margin-top-0 margin-bottom-05 text-bold" style="color: #003366; font-size: 16px;">
                    {{ part.title }}
                </h3>
                <p class="margin-top-0 margin-bottom-1" style="font-size: 12px; color: #565c65;">
                    Agency: <span style="color: #1b1b1b; font-weight: bold;">{{ part.agency?.name || part.agency?.title || 'Unknown' }}</span>
                </p>
                <div class="display-flex" style="font-size: 12px;">
                    <div style="margin-right: 16px;">
                        <span class="text-bold" style="color: #d83933; margin-right: 4px;">MASS</span>
                        <span style="color: #565c65;">{{ part.mass }} t</span>
                    </div>
                    <div>
                        <span class="text-bold" style="color: #d83933; margin-right: 4px;">COST</span>
                        <span style="color: #565c65;">√{{ part.cost }}</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="display-flex flex-align-center flex-justify" style="margin-top: auto; padding-top: 16px;">
            <!-- Like button -->
            <button @click.stop="toggleLike"
                class="display-flex flex-align-center border-0 bg-transparent cursor-pointer padding-0"
                :aria-label="(isLiked ? 'Unlike ' : 'Like ') + part.title"
                :aria-pressed="isLiked">
                <fa-icon
                    :icon="[isLiked ? 'fas' : 'far', 'heart']"
                    :class="isLiked ? 'text-secondary-vivid' : 'text-base-light'"
                    style="font-size: 1rem; margin-right: 4px;" />
                <span class="font-sans-3xs" :class="isLiked ? 'text-secondary-vivid text-bold' : 'text-base'">
                    {{ likeCount }}
                </span>
            </button>

            <button @click="viewSpecs" class="bg-white text-bold cursor-pointer hover:bg-base-lightest"
                style="color: #005ea2; border: 2px solid #005ea2; border-radius: 3px; padding: 6px 16px; font-size: 13px;">
                View Specs
            </button>
        </div>
    </article>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import { useLikesStore } from '@/stores/likesStore';
import { thumbRenderer } from '@/services/ThumbRenderer';

export default {
    name: 'PartCard',
    props: {
        part: { type: Object, required: true }
    },
    computed: {
        isLiked() { return useLikesStore().isLiked(this.part.id); },
        likeCount() { return useLikesStore().likeCount(this.part.id); },
    },
    mounted() {
        useLikesStore().seedCounts([this.part]);
        if (this.part.gltf_url) {
            this.$nextTick(() => {
                const canvas = this.$refs['thumb-' + this.part.id];
                if (canvas) thumbRenderer.register(this.part.id, this.part.gltf_url, canvas);
            });
        }
    },
    beforeUnmount() {
        thumbRenderer.unregister(this.part.id);
    },
    methods: {
        ...mapActions(useVabStore, ['selectPart']),
        toggleLike() { useLikesStore().toggle(this.part.id); },
        viewSpecs() { this.selectPart(this.part); },
    },
};
</script>

<style scoped>
/* Size and overflow only — bg/border/flex handled by USWDS classes on the element */
.thumb-wrap {
    width: 80px;
    height: 80px;
    overflow: hidden;
}

.thumb-canvas {
    width: 80px;
    height: 80px;
    display: block;
}

.thumb-placeholder {
    font-size: 10px;
    text-align: center;
}
</style>
