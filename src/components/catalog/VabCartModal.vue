<template>
    <!-- Overlay -->
    <div
        v-if="isOpen"
        class="usa-modal-wrapper is-visible"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vab-modal-heading"
        @keydown.esc="$emit('close')"
        @click.self="$emit('close')">

        <div class="vab-modal bg-white border-2px border-ink radius-0" tabindex="-1" ref="modalEl">

            <!-- Header -->
            <div class="display-flex flex-justify flex-align-center padding-x-3 padding-y-205 border-bottom-1px border-base-lighter bg-base-lightest flex-no-shrink">
                <h2 id="vab-modal-heading" class="margin-0 font-sans-lg text-ink text-bold">
                    VAB Cart
                    <span v-if="cart.length" class="usa-tag bg-primary margin-left-1" style="vertical-align: middle;">
                        {{ totalItems }}
                    </span>
                </h2>
                <button
                    class="usa-button usa-button--unstyled"
                    @click="$emit('close')"
                    aria-label="Close VAB cart">
                    <svg class="usa-icon width-3 height-3 text-base-dark" aria-hidden="true" focusable="false">
                        <use xlink:href="nasawds/src/img/sprite.svg#close"></use>
                    </svg>
                </button>
            </div>

            <!-- Body -->
            <div class="vab-modal__body padding-x-3 padding-y-2">

                <!-- Empty state -->
                <div v-if="!cart.length" class="display-flex flex-column flex-align-center padding-y-6 text-center">
                    <svg class="usa-icon width-6 height-6 text-base-lighter margin-bottom-2" aria-hidden="true" focusable="false">
                        <use xlink:href="nasawds/src/img/sprite.svg#shopping_cart"></use>
                    </svg>
                    <p class="font-sans-sm text-base margin-0">Your VAB cart is empty.</p>
                    <p class="font-sans-xs text-base-light margin-top-05">Select a component and click "Load to VAB".</p>
                </div>

                <!-- Cart items -->
                <ul v-else class="usa-list usa-list--unstyled margin-0">
                    <li
                        v-for="item in cart"
                        :key="item.id"
                        class="display-flex flex-align-center padding-y-2 border-bottom-1px border-base-lighter">

                        <!-- GLB thumbnail -->
                        <div class="cart-thumb flex-no-shrink margin-right-2 bg-base-lightest border-1px border-base-lighter" aria-hidden="true">
                            <canvas
                                v-if="item.part.gltf_url"
                                :ref="'cart-thumb-' + item.part.id"
                                class="cart-thumb__canvas">
                            </canvas>
                            <span v-else class="font-sans-3xs text-base-light" style="font-size: 9px;">NO MODEL</span>
                        </div>
                        <div class="flex-1" style="min-width: 0;">
                            <p class="margin-0 font-sans-sm text-bold text-ink"
                                style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                {{ item.part.title }}
                            </p>
                            <p class="margin-0 font-sans-3xs text-base-dark">
                                {{ item.part.agency?.title || item.part.agency?.name }}
                                &nbsp;·&nbsp;
                                √{{ item.part.cost }} ea.
                            </p>
                        </div>

                        <!-- Qty stepper -->
                        <div class="qty-stepper margin-x-2" role="group" :aria-label="'Quantity for ' + item.part.title">
                            <button
                                class="qty-btn"
                                @click="handleDecrement(item)"
                                :aria-label="'Decrease quantity of ' + item.part.title">−</button>
                            <span class="qty-display" aria-live="polite">{{ item.quantity }}</span>
                            <button
                                class="qty-btn"
                                @click="handleIncrement(item)"
                                :aria-label="'Increase quantity of ' + item.part.title">+</button>
                        </div>

                        <!-- Line cost -->
                        <span class="font-sans-xs text-bold text-ink flex-no-shrink" style="min-width: 4rem; text-align: right;">
                            √{{ (item.part.cost * item.quantity).toLocaleString() }}
                        </span>

                        <!-- Remove -->
                        <button
                            class="usa-button usa-button--unstyled margin-left-2 flex-no-shrink"
                            @click="handleRemove(item.part.id)"
                            :aria-label="'Remove ' + item.part.title + ' from cart'">
                            <svg class="usa-icon width-205 height-205 text-base" aria-hidden="true" focusable="false">
                                <use xlink:href="nasawds/src/img/sprite.svg#delete"></use>
                            </svg>
                        </button>
                    </li>
                </ul>
            </div>

            <!-- Footer -->
            <div class="padding-x-3 padding-y-205 border-top-1px border-base-lighter display-flex flex-justify flex-align-center bg-base-lightest">
                <div v-if="cart.length" class="font-sans-sm text-ink">
                    Total: <span class="text-bold">√{{ totalCost.toLocaleString() }}</span>
                    <span class="font-sans-3xs text-base-dark margin-left-1">({{ totalItems }} item{{ totalItems !== 1 ? 's' : '' }})</span>
                </div>
                <div v-else></div>
                <div class="display-flex" style="gap: 8px;">
                    <button class="usa-button usa-button--outline" @click="$emit('close')">
                        Close
                    </button>
                    <button
                        class="usa-button"
                        :disabled="!cart.length"
                        @click="$router.push('/checkout'); $emit('close')">
                        Proceed to Checkout
                    </button>
                </div>
            </div>

        </div>
    </div>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import { thumbRenderer } from '@/services/ThumbRenderer';

export default {
    name: 'VabCartModal',
    props: {
        isOpen: { type: Boolean, required: true },
    },
    emits: ['close', 'checkout'],
    computed: {
        ...mapState(useVabStore, ['cart']),
        totalItems() {
            return this.cart.reduce((sum, i) => sum + i.quantity, 0);
        },
        totalCost() {
            return this.cart.reduce((sum, i) => sum + i.part.cost * i.quantity, 0);
        },
    },
    watch: {
        isOpen(val) {
            if (val) {
                this.$nextTick(() => {
                    this.$refs.modalEl?.focus();
                    this.initThumbs();
                });
            } else {
                this.destroyThumbs();
            }
        },
        cart() {
            if (this.isOpen) {
                this.$nextTick(() => this.initThumbs());
            }
        },
    },
    beforeUnmount() {
        this.destroyThumbs();
    },
    methods: {
        ...mapActions(useVabStore, ['updateQuantity', 'removeFromVab']),

        handleIncrement(item) { this.updateQuantity(item.part.id, item.quantity + 1); },
        handleDecrement(item) { this.updateQuantity(item.part.id, item.quantity - 1); },
        handleRemove(partId) {
            // Use a modal-namespaced key so it doesn't clash with card thumbnails
            thumbRenderer.unregister('modal-' + partId);
            this.removeFromVab(partId);
        },

        initThumbs() {
            this.cart.forEach(item => {
                if (!item.part.gltf_url) return;
                const key = 'modal-' + item.part.id;
                const canvas = this.$refs['cart-thumb-' + item.part.id];
                if (canvas) thumbRenderer.register(key, item.part.gltf_url, canvas);
            });
        },

        destroyThumbs() {
            this.cart.forEach(item => {
                thumbRenderer.unregister('modal-' + item.part.id);
            });
        },
    },
};
</script>

<style scoped>
/* Overlay — no USWDS equivalent for fixed full-screen overlay */
.usa-modal-wrapper {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
}

/* Modal shell — border/radius/bg handled by USWDS classes on the element */
.vab-modal {
    width: 100%;
    max-width: 640px;
    max-height: 80vh;
    box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
    outline: none;
}

.vab-modal__body {
    flex: 1;
    overflow-y: auto;
}

/* Cart thumbnail — size only; bg/border handled by USWDS classes */
.cart-thumb {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
}

.cart-thumb__canvas {
    width: 48px;
    height: 48px;
    display: block;
}

/* Qty stepper — border-color/radius via USWDS where possible */
.qty-stepper {
    display: flex;
    align-items: stretch;
    border: 1px solid #71767a; /* border-base */
    overflow: hidden;
    height: 2rem;
}

.qty-btn {
    width: 1.75rem;
    background: #f0f0f0; /* bg-base-lightest */
    border: none;
    font-size: 1rem;
    cursor: pointer;
    color: #1b1b1b; /* text-ink */
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.1s;
}

.qty-btn:hover {
    background: #dfe1e2; /* base-lighter */
}

.qty-btn:focus-visible {
    outline: 2px solid #2491ff;
    outline-offset: -2px;
    z-index: 1;
}

.qty-display {
    width: 2.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    border-left: 1px solid #71767a;
    border-right: 1px solid #71767a;
    background: white;
}
</style>
