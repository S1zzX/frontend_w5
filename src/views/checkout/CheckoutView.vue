<template>
    <div class="bg-base-lightest" style="min-height: calc(100vh - 80px);">
        <div class="grid-container padding-y-5">

            <!-- Page title -->
            <div class="margin-bottom-4">
                <h1 class="font-sans-xl text-ink text-bold margin-0">VAB Checkout</h1>
                <p class="font-sans-xs text-base-dark margin-top-05 margin-bottom-0">
                    Complete your hardware manifest order
                </p>
            </div>

            <!-- Step indicator -->
            <div v-if="step < 3"
                class="display-flex flex-align-center margin-bottom-4 padding-x-3 padding-y-2 bg-white border-1px border-base-lighter"
                role="list" aria-label="Checkout steps">
                <div v-for="(label, i) in ['Review Order', 'Shipping & Contact']" :key="i"
                    class="display-flex flex-align-center"
                    role="listitem">
                    <div class="display-flex flex-align-center"
                        :class="step === i + 1 ? 'text-primary text-bold' : step > i + 1 ? 'text-success' : 'text-base'">
                        <span class="display-flex flex-align-center flex-justify-center text-white font-sans-xs text-bold"
                            :class="step === i + 1 ? 'bg-primary' : step > i + 1 ? 'bg-success' : 'bg-base'"
                            style="width: 24px; height: 24px; border-radius: 50%; flex-shrink: 0;">
                            {{ step > i + 1 ? '✓' : i + 1 }}
                        </span>
                        <span class="font-sans-xs margin-left-1">{{ label }}</span>
                    </div>
                    <span v-if="i < 1" class="margin-x-2 text-base-light">—</span>
                </div>
            </div>

            <!-- Step panels -->
            <div class="bg-white border-1px border-base-lighter padding-4">
                <OrderReview
                    v-if="step === 1"
                    @next="step = 2"
                    @cancel="$router.push('/parts')" />

                <ShippingForm
                    v-else-if="step === 2"
                    @back="step = 1"
                    @success="handleSuccess" />

                <OrderConfirm
                    v-else-if="step === 3"
                    :orderId="confirmedOrderId"
                    :email="confirmedEmail" />
            </div>

        </div>
    </div>
</template>

<script>
import OrderReview  from '@/components/checkout/OrderReview.vue';
import ShippingForm from '@/components/checkout/ShippingForm.vue';
import OrderConfirm from '@/components/checkout/OrderConfirm.vue';
import { mapState } from 'pinia';
import { useVabStore } from '@/stores/vabStore';

export default {
    name: 'CheckoutView',
    components: { OrderReview, ShippingForm, OrderConfirm },
    data() {
        return {
            step: 1,
            confirmedOrderId: null,
            confirmedEmail: '',
        };
    },
    computed: {
        ...mapState(useVabStore, ['cart']),
    },
    watch: {
        // If the cart empties while on the checkout page (e.g. session expired),
        // send the user back rather than letting them submit an empty order.
        cart(val) {
            if (val.length === 0 && this.step < 3) {
                this.$router.replace('/parts');
            }
        },
    },
    mounted() {
        // Guard on entry — cart must have items to be here
        if (this.cart.length === 0) {
            this.$router.replace('/parts');
        }
    },
    methods: {
        handleSuccess(result) {
            this.confirmedOrderId = result.order_id;
            this.confirmedEmail = result.contact_email || '';
            this.step = 3;
        },
    },
};
</script>
