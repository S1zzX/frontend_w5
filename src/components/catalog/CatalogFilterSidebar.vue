<template>
    <div class="display-flex flex-column height-full" style="background-color: #f4f4f4; overflow-x: hidden;">
        <div class="display-flex bg-white border-bottom-1px border-base-lighter" style="height: 36px;">
            <div class="position-relative flex-1 height-full">
                <span class="usa-icon usa-icon--search position-absolute"
                    style="left: 10px; top: 10px; font-size: 16px; color: #71767a;"></span>
                <input type="text" v-model="globalSearchQuery" @keyup.enter="handleSearch" class="border-0 margin-0"
                    style="width: 100%; height: 100%; padding-left: 32px; padding-right: 8px; font-size: 13px; box-sizing: border-box; outline: none; background: white;"
                    placeholder="Search by keyword">
            </div>
            <button @click="handleSearch" class="border-0 margin-0 text-white text-bold cursor-pointer"
                style="background-color: #2491ff; border-radius: 0; padding: 0 16px; font-size: 13px; height: 100%;">
                Search
            </button>
        </div>

        <div class="display-flex bg-white border-bottom-1px border-base-lighter" style="padding: 6px;">
            <button @click="toggleTemporal"
                class="flex-1 display-flex flex-align-center flex-justify-center bg-white cursor-pointer hover:bg-base-lightest text-bold"
                style="height: 30px; border: 1px solid #dfe1e2; border-right: none; border-radius: 3px 0 0 3px; font-size: 12px; color: #1b1b1b; padding: 0;">
                <span class="usa-icon usa-icon--calendar_today"
                    style="margin-right: 4px; font-size: 14px; font-weight: normal;"></span> Temporal <span
                    class="usa-icon usa-icon--arrow_drop_down" style="margin-left: 4px; font-weight: normal;"></span>
            </button>
            <button @click="toggleSpatial"
                class="flex-1 display-flex flex-align-center flex-justify-center bg-white cursor-pointer hover:bg-base-lightest text-bold"
                style="height: 30px; border: 1px solid #dfe1e2; border-right: none; border-radius: 0; font-size: 12px; color: #1b1b1b; padding: 0;">
                <span class="usa-icon usa-icon--api"
                    style="margin-right: 4px; font-size: 14px; font-weight: normal;"></span> Spatial <span
                    class="usa-icon usa-icon--arrow_drop_down" style="margin-left: 4px; font-weight: normal;"></span>
            </button>
            <!-- VAB Cart button — completes the button group -->
            <button
                @click="cartOpen = true"
                class="display-flex flex-align-center flex-justify-center position-relative cursor-pointer hover:bg-base-lightest text-bold"
                style="height: 30px; padding: 0 10px; border: 1px solid #dfe1e2; border-radius: 0 3px 3px 0; background: white; color: #1b1b1b; font-size: 12px; flex-shrink: 0; gap: 4px;"
                aria-label="Open VAB cart"
                aria-haspopup="dialog">
                <span class="usa-icon usa-icon--shopping_cart" style="font-size: 14px; font-weight: normal;"></span>
                VAB
                <span
                    v-if="totalItems > 0"
                    class="cart-badge"
                    :aria-label="totalItems + ' items in cart'">
                    {{ totalItems > 99 ? '99+' : totalItems }}
                </span>
            </button>
        </div>

        <!-- rest of sidebar unchanged -->
        <div class="flex-1 overflow-y-auto" style="padding: 12px; overflow-x: hidden;">
            <div class="display-flex flex-column"
                style="background: #ffffff; border: 1px solid #dfe1e2; border-radius: 4px; overflow: hidden;">
                <div class="display-flex flex-justify flex-align-center"
                    style="background-color: #565c65; color: white; padding: 6px 12px; height: 36px; box-sizing: border-box;">
                    <div class="text-bold display-flex flex-align-center" style="font-size: 13px;">
                        <span class="usa-icon usa-icon--filter_alt" style="margin-right: 6px; font-size: 14px;"></span>
                        Filter Components
                    </div>
                    <button @click="clearFilters"
                        class="border-0 text-bold text-white cursor-pointer hover:bg-primary-dark"
                        style="background-color: #2491ff; border-radius: 3px; padding: 4px 8px; font-size: 11px;">
                        Clear Filters
                    </button>
                </div>

                <div style="padding: 16px;">

                    <div style="margin-bottom: 24px;">
                        <h4 class="margin-top-0 text-bold"
                            style="font-size: 14px; margin-bottom: 12px; color: #1b1b1b;">Classification</h4>

                        <label class="display-flex flex-align-center"
                            style="font-size: 12px; color: #1b1b1b; margin-bottom: 4px;" for="title-search">
                            Part Name
                        </label>
                        <input id="title-search" type="text" v-model="filters.title" @keyup.enter="handleSearch"
                            placeholder="Example: 'Mk16 Parachute'"
                            style="width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border: 1px solid #71767a; border-radius: 0; box-sizing: border-box; outline: none; background: white; margin-bottom: 12px;">

                        <label class="display-flex flex-align-center"
                            style="font-size: 12px; color: #1b1b1b; margin-bottom: 4px;" for="category-select">
                            Category <span class="usa-icon usa-icon--help text-base-light"
                                style="font-size: 12px; margin-left: 4px;"></span>
                        </label>
                        <select id="category-select" v-model="filters.category" @change="handleSearch"
                            style="width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border: 1px solid #71767a; border-radius: 0; box-sizing: border-box; outline: none; background: white; margin-bottom: 12px;">
                            <option value="">All Categories</option>
                            <option v-for="cat in availableCategories" :key="cat" :value="cat">
                                {{ cat }}
                            </option>
                        </select>

                        <label class="display-flex flex-align-center"
                            style="font-size: 12px; color: #1b1b1b; margin-bottom: 4px;" for="agency-search">
                            Agency Name
                        </label>
                        <input id="agency-search" type="text" v-model="filters.agency" @keyup.enter="handleSearch"
                            placeholder="Example: 'Jebediah Kerman'"
                            style="width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border: 1px solid #71767a; border-radius: 0; box-sizing: border-box; outline: none; background: white;">
                    </div>

                    <div style="margin-bottom: 24px;">
                        <h4 class="margin-top-0 text-bold"
                            style="font-size: 14px; margin-bottom: 12px; color: #1b1b1b;">Cost Limits</h4>

                        <label
                            style="font-size: 12px; color: #1b1b1b; display: block; margin-bottom: 4px; font-weight: bold;"
                            for="cost-min">Minimum Cost</label>
                        <input id="cost-min" type="number" v-model="filters.cost_min" @keyup.enter="handleSearch"
                            placeholder="0" min="0"
                            style="width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border: 1px solid #71767a; border-radius: 0; box-sizing: border-box; outline: none; background: white;">
                        <p style="font-size: 11px; color: #71767a; margin-top: 4px; margin-bottom: 12px;">Funds (√)</p>

                        <label
                            style="font-size: 12px; color: #1b1b1b; display: block; margin-bottom: 4px; font-weight: bold;"
                            for="cost-max">Maximum Cost</label>
                        <input id="cost-max" type="number" v-model="filters.cost_max" @keyup.enter="handleSearch"
                            placeholder="No limit" min="0"
                            style="width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border: 1px solid #71767a; border-radius: 0; box-sizing: border-box; outline: none; background: white;">
                        <p style="font-size: 11px; color: #71767a; margin-top: 4px; margin-bottom: 12px;">Funds (√)</p>
                    </div>

                    <div>
                        <h4 class="margin-top-0 text-bold"
                            style="font-size: 14px; margin-bottom: 12px; color: #1b1b1b;">Assets & Availability</h4>
                        <div class="display-flex flex-align-start" style="margin-bottom: 8px;">
                            <input type="checkbox" id="access-images" v-model="filters.has_gltf" @change="handleSearch"
                                style="margin-right: 8px; margin-top: 2px; flex-shrink: 0;">
                            <label for="access-images"
                                style="font-size: 12px; color: #565c65; margin: 0; line-height: 1.3;">Find only
                                components
                                with 3D models</label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- VAB Cart Modal (teleported to body so it overlays everything) -->
    <Teleport to="body">
        <VabCartModal :isOpen="cartOpen" @close="cartOpen = false" @checkout="cartOpen = false" />
    </Teleport>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';
import VabCartModal from '@/components/catalog/VabCartModal.vue';

export default {
    name: 'CatalogFilterSidebar',
    components: { VabCartModal },
    emits: ['toggle-temporal', 'toggle-spatial'],
    data() {
        return {
            cartOpen: false,
            globalSearchQuery: '',
            availableCategories: [
                'Uncategorized',
                'Aero',
                'Control',
                'Engine',
                'FuelTank',
                'Coupling',
                'Utility',
                'Payload'
            ],
            filters: {
                title: '',
                category: '',
                agency: '',
                cost_min: '',
                cost_max: '',
                has_gltf: false
            }
        };
    },
    computed: {
        ...mapState(useVabStore, ['cart']),
        totalItems() {
            return this.cart.reduce((sum, i) => sum + i.quantity, 0);
        },
    },
    methods: {
        ...mapActions(useVabStore, ['fetchParts']),

        handleSearch() {
            const payload = {
                search: this.globalSearchQuery,
                title: this.filters.title,
                category: this.filters.category,
                agency: this.filters.agency,
                cost_min: this.filters.cost_min,
                cost_max: this.filters.cost_max,
                has_gltf: this.filters.has_gltf
            };

            const cleanPayload = Object.fromEntries(
                Object.entries(payload).filter(([_, v]) => v !== '' && v !== null && v !== false)
            );

            this.fetchParts(cleanPayload);
        },

        clearFilters() {
            this.filters.title = '';
            this.filters.category = '';
            this.filters.agency = '';
            this.filters.cost_min = '';
            this.filters.cost_max = '';
            this.filters.has_gltf = false;
            this.globalSearchQuery = '';
            this.fetchParts();
        },
        toggleTemporal() { this.$emit('toggle-temporal'); },
        toggleSpatial() { this.$emit('toggle-spatial'); }
    }
};
</script>

<style scoped>
input[type="text"]:focus,
input[type="number"]:focus,
select:focus {
    outline: 2px solid #2491ff !important;
    outline-offset: -1px;
}

.cart-badge {
    position: absolute;
    top: -6px;
    right: -6px;
    background: #e52207;
    color: white;
    font-size: 10px;
    font-weight: bold;
    min-width: 16px;
    height: 16px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 3px;
    line-height: 1;
    pointer-events: none;
}
</style>