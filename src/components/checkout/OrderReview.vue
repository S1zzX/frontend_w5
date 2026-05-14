<template>
    <div>
        <h2 class="font-sans-lg text-ink text-bold margin-top-0 margin-bottom-2">
            Step 1 of 2 — Order Review
        </h2>

        <div class="usa-alert usa-alert--info usa-alert--slim margin-bottom-3" role="note">
            <div class="usa-alert__body">
                <p class="usa-alert__text font-sans-xs text-ink">
                    Review your VAB manifest before proceeding to shipping details.
                </p>
            </div>
        </div>

        <table class="usa-table usa-table--borderless usa-table--striped width-full margin-bottom-3">
            <caption class="usa-sr-only">Cart items</caption>
            <thead>
                <tr>
                    <th scope="col" class="font-sans-xs text-ink">Component</th>
                    <th scope="col" class="font-sans-xs text-ink">Agency</th>
                    <th scope="col" class="font-sans-xs text-ink text-right">Qty</th>
                    <th scope="col" class="font-sans-xs text-ink text-right">Unit Cost</th>
                    <th scope="col" class="font-sans-xs text-ink text-right">Line Total</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in cart" :key="item.id">
                    <td class="font-sans-xs text-bold text-ink">{{ item.part.title }}</td>
                    <td class="font-sans-xs text-base-dark">{{ item.part.agency?.title || item.part.agency?.name }}</td>
                    <td class="font-sans-xs text-ink text-right">{{ item.quantity }}</td>
                    <td class="font-sans-xs text-ink text-right">√{{ item.part.cost.toLocaleString() }}</td>
                    <td class="font-sans-xs text-bold text-ink text-right">√{{ (item.part.cost * item.quantity).toLocaleString() }}</td>
                </tr>
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" class="font-sans-sm text-bold text-ink text-right border-top-1px border-base-lighter padding-top-1">
                        Total
                    </td>
                    <td class="font-sans-sm text-bold text-ink text-right border-top-1px border-base-lighter padding-top-1">
                        √{{ totalCost.toLocaleString() }}
                    </td>
                </tr>
            </tfoot>
        </table>

        <div class="display-flex flex-justify">
            <button class="usa-button usa-button--outline" @click="$emit('cancel')">
                Back to Catalog
            </button>
            <button class="usa-button" @click="$emit('next')">
                Continue to Shipping
            </button>
        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useVabStore } from '@/stores/vabStore';

export default {
    name: 'OrderReview',
    emits: ['next', 'cancel'],
    computed: {
        ...mapState(useVabStore, ['cart']),
        totalCost() {
            return this.cart.reduce((sum, i) => sum + i.part.cost * i.quantity, 0);
        },
    },
};
</script>
