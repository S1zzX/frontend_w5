<template>
    <div class="bg-primary-darker border-top-1px border-primary-dark border-bottom-1px border-primary-dark">
        <div class="grid-container padding-y-3">
            <div class="grid-row grid-gap text-center">
                <div class="grid-col-4">
                    <p class="font-sans-2xl text-white text-bold margin-0">{{ agencyCount }}</p>
                    <p class="font-sans-3xs text-base-light text-uppercase margin-0">Manufacturers</p>
                </div>
                <div class="grid-col-4">
                    <p class="font-sans-2xl text-white text-bold margin-0">475+</p>
                    <p class="font-sans-3xs text-base-light text-uppercase margin-0">Components</p>
                </div>
                <div class="grid-col-4">
                    <p class="font-sans-2xl text-white text-bold margin-0">3D</p>
                    <p class="font-sans-3xs text-base-light text-uppercase margin-0">Model Viewer</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: 'HomeStatsBar',
    props: {
        agencyCount: { type: Number, default: 0 },
    },
};
</script>
