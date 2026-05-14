<template>
    <div class="display-flex flex-column flex-align-center text-center padding-y-6">
        <svg class="usa-icon text-success margin-bottom-2" aria-hidden="true" focusable="false"
            style="width: 4rem; height: 4rem;">
            <use xlink:href="nasawds/src/img/sprite.svg#check_circle"></use>
        </svg>

        <h2 class="font-sans-xl text-ink text-bold margin-top-0 margin-bottom-1">Order Confirmed</h2>
        <p class="font-sans-sm text-base-dark margin-top-0 margin-bottom-3">
            Order <span class="text-bold text-ink">#{{ orderId }}</span> has been submitted and is now
            <span class="usa-tag bg-accent-warm-dark">Processing</span>
        </p>

        <div class="usa-alert usa-alert--success margin-bottom-4" style="max-width: 480px;" role="status">
            <div class="usa-alert__body">
                <p class="usa-alert__text font-sans-xs">
                    A confirmation will be sent to <strong>{{ email }}</strong>.
                    Your VAB cart has been cleared.
                </p>
            </div>
        </div>

        <div class="display-flex" style="gap: 12px;">
            <button class="usa-button usa-button--outline" @click="$router.push('/parts')">
                Back to Catalog
            </button>
            <button class="usa-button" @click="$router.push('/')">
                Mission Control
            </button>
        </div>
    </div>
</template>

<script>
export default {
    name: 'OrderConfirm',
    props: {
        orderId: { type: Number, required: true },
        email:   { type: String, required: true },
    },
};
</script>
