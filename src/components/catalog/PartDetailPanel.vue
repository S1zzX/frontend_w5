<template>
    <div class="bg-white display-flex flex-column flex-no-shrink border-top-1px border-base-lighter height-full overflow-hidden">

        <template v-if="selectedPart">
            <!-- Header bar -->
            <div
                class="padding-x-3 padding-y-2 border-bottom-1px border-base-lighter display-flex flex-justify flex-align-center bg-base-lightest flex-no-shrink">
                <div class="overflow-hidden" style="min-width: 0;">
                    <h2 class="margin-0 font-sans-md text-primary-darker text-bold"
                        style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        {{ selectedPart.title }}
                    </h2>
                    <span class="font-sans-3xs text-base-dark">
                        {{ selectedPart.agency?.title || selectedPart.agency?.name || 'Unknown Agency' }}
                    </span>
                </div>

                <!-- Quantity stepper + load button -->
                <div class="display-flex flex-align-center flex-no-shrink margin-left-2" style="gap: 8px;">
                    <div class="qty-stepper" role="group" aria-label="Quantity">
                        <button
                            @click="decrement"
                            :disabled="quantity <= 1"
                            aria-label="Decrease quantity"
                            class="qty-btn">−</button>
                        <label :for="'qty-' + selectedPart.id" class="usa-sr-only">Quantity</label>
                        <input
                            :id="'qty-' + selectedPart.id"
                            type="number"
                            v-model.number="quantity"
                            min="1"
                            max="99"
                            class="qty-input" />
                        <button
                            @click="increment"
                            :disabled="quantity >= 99"
                            aria-label="Increase quantity"
                            class="qty-btn">+</button>
                    </div>
                    <button
                        @click="handleAddToCart"
                        class="usa-button"
                        :disabled="isLoading"
                        style="white-space: nowrap; margin: 0;">
                        <span v-if="isLoading">Loading…</span>
                        <span v-else>+ Load to VAB</span>
                    </button>
                </div>
            </div>

            <!-- Body -->
            <div class="detail-body display-flex flex-1 overflow-hidden">

                <!-- Col 1: Specs — fixed narrow column, shrinks to min on small panels -->
                <div class="padding-x-2 padding-y-2 border-right-1px border-base-lighter overflow-y-auto flex-no-shrink"
                    style="width: clamp(160px, 22%, 240px);">
                    <p class="font-sans-3xs text-uppercase text-base-dark text-bold margin-top-0 margin-bottom-1">
                        Specifications
                    </p>
                    <table class="usa-table usa-table--borderless usa-table--compact width-full margin-0"
                        style="font-size: 12px; table-layout: fixed;">
                        <colgroup>
                            <col style="width: 55%;">
                            <col style="width: 45%;">
                        </colgroup>
                        <tbody>
                            <tr>
                                <th scope="row" class="text-base-dark">Mass</th>
                                <td class="text-right">
                                    <span v-if="selectedPart.mass != null">{{ selectedPart.mass }} t</span>
                                    <span v-else class="text-base-light">—</span>
                                </td>
                            </tr>
                            <tr>
                                <th scope="row" class="text-base-dark">Cost</th>
                                <td class="text-right">√{{ selectedPart.cost }}</td>
                            </tr>
                            <tr>
                                <th scope="row" class="text-base-dark">Category</th>
                                <td class="text-right" style="word-break: break-word;">{{ selectedPart.category || '—' }}</td>
                            </tr>
                            <tr>
                                <th scope="row" class="text-base-dark">3D Model</th>
                                <td class="text-right">
                                    <span v-if="selectedPart.gltf_url" class="usa-tag bg-mint-cool-vivid">Yes</span>
                                    <span v-else class="usa-tag bg-base-light">No</span>
                                </td>
                            </tr>
                            <tr>
                                <th scope="row" class="text-base-dark">Part ID</th>
                                <td class="text-right font-mono-3xs" style="word-break: break-all; font-size: 10px;">{{ selectedPart.name }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Col 2: Description — flex-1 takes remaining space, min-width:0 prevents overflow -->
                <div class="padding-x-3 padding-y-2 overflow-y-auto border-right-1px border-base-lighter"
                    style="flex: 1 1 0; min-width: 0;">
                    <p class="font-sans-3xs text-uppercase text-base-dark text-bold margin-top-0 margin-bottom-1">
                        Description
                    </p>
                    <p v-if="selectedPart.description" class="font-sans-xs text-ink margin-0"
                        style="line-height: 1.6; word-break: break-word;">
                        {{ selectedPart.description }}
                    </p>
                    <p v-else class="font-sans-xs text-base-light margin-0 font-italic">
                        No description on file.
                    </p>
                </div>

                <!-- Col 3: Agency — fixed narrow column, hidden below a breakpoint via inline flex-shrink -->
                <div class="padding-x-2 padding-y-2 overflow-y-auto"
                    style="width: clamp(140px, 18%, 200px); flex-shrink: 1; min-width: 0;">
                    <p class="font-sans-3xs text-uppercase text-base-dark text-bold margin-top-0 margin-bottom-1">
                        Manufacturer
                    </p>
                    <div v-if="selectedPart.agency" class="display-flex flex-column flex-align-start">
                        <img v-if="selectedPart.agency.logo" :src="selectedPart.agency.logo"
                            :alt="selectedPart.agency.title + ' logo'"
                            style="max-width: 72px; max-height: 72px; object-fit: contain; margin-bottom: 8px;" />
                        <span class="font-sans-xs text-bold text-ink margin-bottom-05"
                            style="word-break: break-word;">
                            {{ selectedPart.agency.title || selectedPart.agency.name }}
                        </span>
                        <div v-if="selectedPart.agency.mentalities?.length"
                            class="display-flex flex-wrap" style="gap: 4px; margin-top: 6px;">
                            <span v-for="m in selectedPart.agency.mentalities" :key="m"
                                class="usa-tag bg-base-lighter text-base-dark"
                                style="font-size: 10px; text-transform: capitalize; white-space: normal;">
                                {{ m }}
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </template>

        <!-- Empty state -->
        <div v-else class="flex-1 display-flex flex-align-center flex-justify-center">
            <p class="text-base font-sans-xs">Select a component to inspect telemetry.</p>
        </div>

    </div>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';

export default {
    name: 'PartDetailPanel',
    data() {
        return {
            quantity: 1,
        };
    },
    computed: {
        ...mapState(useVabStore, ['selectedPart', 'isLoading'])
    },
    watch: {
        // Reset quantity whenever the user selects a different part
        selectedPart() {
            this.quantity = 1;
        }
    },
    methods: {
        ...mapActions(useVabStore, ['addToVab']),
        increment() {
            if (this.quantity < 99) this.quantity++;
        },
        decrement() {
            if (this.quantity > 1) this.quantity--;
        },
        async handleAddToCart() {
            if (!this.selectedPart) return;
            const qty = Math.max(1, Math.min(99, this.quantity || 1));
            await this.addToVab(this.selectedPart, qty);
        }
    }
};
</script>


<style scoped>
/* Qty stepper */
.qty-stepper {
    display: flex;
    align-items: stretch;
    border: 1px solid #71767a;
    border-radius: 4px;
    overflow: hidden;
    height: 2.25rem;
}
.qty-btn {
    width: 2rem;
    background: #f0f0f0;
    border: none;
    border-radius: 0;
    font-size: 1rem;
    line-height: 1;
    cursor: pointer;
    color: #1b1b1b;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.1s;
}
.qty-btn:hover:not(:disabled) { background: #dfe1e2; }
.qty-btn:focus-visible { outline: 2px solid #2491ff; outline-offset: -2px; z-index: 1; }
.qty-btn:disabled { color: #a9aeb1; cursor: not-allowed; }
.qty-input {
    width: 2.75rem;
    border: none;
    border-left: 1px solid #71767a;
    border-right: 1px solid #71767a;
    text-align: center;
    font-size: 0.9rem;
    padding: 0;
    -moz-appearance: textfield;
    background: white;
    color: #1b1b1b;
}
.qty-input:focus { outline: 2px solid #2491ff; outline-offset: -2px; }
.qty-input::-webkit-inner-spin-button,
.qty-input::-webkit-outer-spin-button { -webkit-appearance: none; }

/* Detail body: side-by-side on wide panels, stacked on narrow */
.detail-body {
    flex-direction: row;
}
@media (max-width: 640px) {
    .detail-body {
        flex-direction: column;
        overflow-y: auto;
    }
    .detail-body > div {
        width: 100% !important;
        border-right: none !important;
        border-bottom: 1px solid #dfe1e2;
    }
}
</style>
