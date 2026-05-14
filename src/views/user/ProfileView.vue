<template>
    <div class="bg-base-lightest" style="min-height: calc(100vh - 80px);">
        <div class="grid-container padding-y-5">

            <!-- Loading skeleton -->
            <div v-if="loadingProfile" class="text-center padding-y-8">
                <span class="usa-icon usa-icon--autorenew text-base-light"
                    style="font-size: 2.5rem; animation: spin 1.5s linear infinite;"></span>
                <p class="font-sans-xs text-base-dark margin-top-2">Loading profile…</p>
            </div>

            <template v-else>
                <div class="grid-row grid-gap-4">

                    <!-- ── Left: User card ── -->
                    <div class="grid-col-12 tablet:grid-col-4 desktop:grid-col-3">
                        <div class="bg-white border-1px border-base-lighter padding-3 margin-bottom-3">

                            <!-- Avatar -->
                            <div class="display-flex flex-justify-center margin-bottom-3">
                                <div class="display-flex flex-align-center flex-justify-center bg-primary-darker text-white text-bold font-sans-xl"
                                    style="width: 80px; height: 80px; border-radius: 50%;"
                                    aria-hidden="true">
                                    {{ initials }}
                                </div>
                            </div>

                            <h1 class="font-sans-lg text-ink text-bold text-center margin-top-0 margin-bottom-05">
                                {{ profile.username }}
                            </h1>
                            <p class="font-sans-xs text-base-dark text-center margin-top-0 margin-bottom-3">
                                {{ profile.email || 'No email on file' }}
                            </p>

                            <table class="usa-table usa-table--borderless usa-table--compact width-full margin-0"
                                style="font-size: 12px;">
                                <tbody>
                                    <tr>
                                        <th scope="row" class="text-base-dark">First name</th>
                                        <td class="text-ink text-right">{{ profile.first_name || '—' }}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row" class="text-base-dark">Last name</th>
                                        <td class="text-ink text-right">{{ profile.last_name || '—' }}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row" class="text-base-dark">Member since</th>
                                        <td class="text-ink text-right">{{ formatDate(profile.date_joined) }}</td>
                                    </tr>
                                    <tr>
                                        <th scope="row" class="text-base-dark">Total orders</th>
                                        <td class="text-ink text-right text-bold">{{ totalOrders }}</td>
                                    </tr>
                                </tbody>
                            </table>

                            <div class="margin-top-3 border-top-1px border-base-lighter padding-top-3">
                                <button class="usa-button usa-button--secondary width-full" @click="handleLogout">
                                    Log out
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- ── Right: Order history ── -->
                    <div class="grid-col-12 tablet:grid-col-8 desktop:grid-col-9">

                        <div class="display-flex flex-justify flex-align-center margin-bottom-2">
                            <h2 class="font-sans-lg text-ink text-bold margin-0">Order History</h2>
                            <span class="usa-tag bg-base-lighter text-base-dark font-sans-3xs">
                                {{ totalOrders }} order{{ totalOrders !== 1 ? 's' : '' }}
                            </span>
                        </div>

                        <!-- Empty state -->
                        <div v-if="!loadingOrders && orders.length === 0"
                            class="bg-white border-1px border-base-lighter padding-5 text-center">
                            <svg class="usa-icon width-6 height-6 text-base-lighter margin-bottom-2"
                                aria-hidden="true" focusable="false">
                                <use xlink:href="nasawds/src/img/sprite.svg#receipt_long"></use>
                            </svg>
                            <p class="font-sans-sm text-base margin-0">No orders yet.</p>
                            <p class="font-sans-xs text-base-light margin-top-05 margin-bottom-3">
                                Head to the Hardware Catalog to place your first order.
                            </p>
                            <router-link to="/parts" class="usa-button">Browse Catalog</router-link>
                        </div>

                        <!-- Order cards -->
                        <div v-else>
                            <div v-for="order in orders" :key="order.id"
                                class="bg-white border-1px border-base-lighter margin-bottom-2">

                                <!-- Order header -->
                                <div class="display-flex flex-justify flex-align-center padding-x-3 padding-y-2 bg-base-lightest border-bottom-1px border-base-lighter">
                                    <div>
                                        <span class="font-sans-xs text-bold text-ink">Order #{{ order.id }}</span>
                                        <span class="font-sans-3xs text-base-dark margin-left-2">
                                            {{ formatDate(order.created_at) }}
                                        </span>
                                    </div>
                                    <div class="display-flex flex-align-center" style="gap: 8px;">
                                        <span class="usa-tag"
                                            :class="statusClass(order.status)">
                                            {{ order.status }}
                                        </span>
                                        <span class="font-sans-xs text-bold text-ink">
                                            √{{ order.total.toLocaleString() }}
                                        </span>
                                    </div>
                                </div>

                                <!-- Order items -->
                                <table class="usa-table usa-table--borderless usa-table--compact width-full margin-0"
                                    style="font-size: 12px;">
                                    <caption class="usa-sr-only">Items in order #{{ order.id }}</caption>
                                    <thead>
                                        <tr>
                                            <th scope="col" class="text-ink">Component</th>
                                            <th scope="col" class="text-ink">Category</th>
                                            <th scope="col" class="text-ink text-right">Qty</th>
                                            <th scope="col" class="text-ink text-right">Unit</th>
                                            <th scope="col" class="text-ink text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="item in order.items" :key="item.id">
                                            <td class="text-ink text-bold">{{ item.part_title }}</td>
                                            <td class="text-base-dark">{{ item.part_category }}</td>
                                            <td class="text-ink text-right">{{ item.quantity }}</td>
                                            <td class="text-ink text-right">√{{ item.price_at_checkout.toLocaleString() }}</td>
                                            <td class="text-ink text-right text-bold">
                                                √{{ (item.price_at_checkout * item.quantity).toLocaleString() }}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <!-- Lazy load trigger + pagination info -->
                            <div ref="loadMoreTrigger" class="padding-y-3 text-center">
                                <span v-if="loadingOrders" class="font-sans-xs text-base-dark">
                                    Loading more orders…
                                </span>
                                <span v-else-if="!hasMoreOrders" class="font-sans-xs text-base-light">
                                    All {{ totalOrders }} orders loaded.
                                </span>
                            </div>
                        </div>

                    </div>
                </div>
            </template>
        </div>
    </div>
</template>

<script>
import { mapActions } from 'pinia';
import { useAuthStore } from '@/stores/authStore';
import axios from 'axios';

const API = 'http://localhost:8000/api/catalog';
const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
});

export default {
    name: 'ProfileView',
    data() {
        return {
            profile: {},
            orders: [],
            loadingProfile: true,
            loadingOrders: false,
            currentPage: 1,
            totalOrders: 0,
            hasMoreOrders: true,
            PAGE_SIZE: 5,
            _observer: null,
        };
    },
    computed: {
        initials() {
            const u = this.profile.username || '';
            return u.slice(0, 2).toUpperCase();
        },
    },
    async mounted() {
        await this.loadProfile();
        await this.loadOrders();
        this.setupIntersectionObserver();
    },
    beforeUnmount() {
        if (this._observer) this._observer.disconnect();
    },
    methods: {
        ...mapActions(useAuthStore, ['logout']),

        async loadProfile() {
            try {
                const res = await axios.get(`${API}/profile/`, authHeaders());
                this.profile = res.data;
            } catch {
                this.$router.push('/login');
            } finally {
                this.loadingProfile = false;
            }
        },

        async loadOrders() {
            if (this.loadingOrders || !this.hasMoreOrders) return;
            this.loadingOrders = true;
            try {
                const res = await axios.get(`${API}/orders/`, {
                    ...authHeaders(),
                    params: { page: this.currentPage, page_size: this.PAGE_SIZE },
                });
                this.totalOrders = res.data.count;
                this.orders.push(...res.data.results);
                this.hasMoreOrders = !!res.data.next;
                this.currentPage++;
            } catch (err) {
                console.error('Failed to load orders:', err);
            } finally {
                this.loadingOrders = false;
            }
        },

        // IntersectionObserver watches the sentinel div at the bottom —
        // when it scrolls into view, load the next page automatically.
        setupIntersectionObserver() {
            const sentinel = this.$refs.loadMoreTrigger;
            if (!sentinel || !window.IntersectionObserver) return;

            this._observer = new IntersectionObserver(
                (entries) => {
                    if (entries[0].isIntersecting && this.hasMoreOrders && !this.loadingOrders) {
                        this.loadOrders();
                    }
                },
                { rootMargin: '200px' }
            );
            this._observer.observe(sentinel);
        },

        formatDate(iso) {
            if (!iso) return '—';
            return new Date(iso).toLocaleDateString('en-AU', {
                year: 'numeric', month: 'short', day: 'numeric'
            });
        },

        statusClass(status) {
            const map = {
                'Processing': 'bg-accent-warm-dark',
                'Shipped':    'bg-info-dark',
                'Delivered':  'bg-success',
                'Cancelled':  'bg-error',
                'Pending':    'bg-base',
            };
            return map[status] || 'bg-base';
        },

        handleLogout() {
            this.logout();
            this.$router.push('/login');
        },
    },
};
</script>

<style scoped>
@keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
}
</style>
