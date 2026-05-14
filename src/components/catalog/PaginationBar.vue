<template>
    <div class="display-flex flex-justify-center flex-align-center padding-y-3 border-top-1px border-base-lighter bg-white flex-no-shrink">
        <nav aria-label="Pagination" class="usa-pagination margin-top-0">
            <ul class="usa-pagination__list display-flex flex-align-center" style="gap: 0.25rem;">

                <li class="usa-pagination__item display-none tablet:display-block">
                    <button @click="$emit('go', 1)" :disabled="currentPage === 1"
                        class="usa-button usa-button--outline margin-0"
                        :class="{ 'usa-button--disabled': currentPage === 1 }">
                        First
                    </button>
                </li>

                <li class="usa-pagination__item">
                    <button @click="$emit('go', currentPage - 1)" :disabled="!hasPrevious"
                        class="usa-button usa-button--outline margin-0"
                        :class="{ 'usa-button--disabled': !hasPrevious }"
                        aria-label="Previous page">
                        <span class="usa-icon usa-icon--navigate_before" aria-hidden="true"></span>
                        <span class="display-none tablet:display-inline">Prev</span>
                    </button>
                </li>

                <li class="usa-pagination__item display-flex flex-align-center margin-x-1">
                    <label :for="inputId" class="usa-label margin-top-0 margin-right-1 text-bold font-sans-3xs">
                        Page
                    </label>
                    <input :id="inputId" type="number" class="usa-input margin-top-0"
                        :value="currentPage"
                        @change="onPageInput"
                        @keyup.enter="onPageInput"
                        min="1" :max="totalPages"
                        style="width: 3.5rem; height: 2.25rem; text-align: center;" />
                    <span class="margin-left-1 text-base font-sans-3xs text-bold">of {{ totalPages }}</span>
                </li>

                <li class="usa-pagination__item">
                    <button @click="$emit('go', currentPage + 1)" :disabled="!hasNext"
                        class="usa-button usa-button--outline margin-0"
                        :class="{ 'usa-button--disabled': !hasNext }"
                        aria-label="Next page">
                        <span class="display-none tablet:display-inline">Next</span>
                        <span class="usa-icon usa-icon--navigate_next" aria-hidden="true"></span>
                    </button>
                </li>

                <li class="usa-pagination__item display-none tablet:display-block">
                    <button @click="$emit('go', totalPages)"
                        :disabled="currentPage === totalPages || totalPages <= 1"
                        class="usa-button usa-button--outline margin-0"
                        :class="{ 'usa-button--disabled': currentPage === totalPages || totalPages <= 1 }">
                        Last
                    </button>
                </li>

            </ul>
        </nav>
    </div>
</template>

<script>
export default {
    name: 'PaginationBar',
    props: {
        currentPage:  { type: Number, required: true },
        totalPages:   { type: Number, required: true },
        hasNext:      { type: Boolean, required: true },
        hasPrevious:  { type: Boolean, required: true },
    },
    emits: ['go'],
    computed: {
        inputId() {
            return 'page-input-' + this.$.uid;
        },
    },
    methods: {
        onPageInput(e) {
            let val = parseInt(e.target.value);
            if (isNaN(val)) val = this.currentPage;
            if (val < 1) val = 1;
            if (val > this.totalPages) val = this.totalPages;
            e.target.value = val;
            this.$emit('go', val);
        },
    },
};
</script>
