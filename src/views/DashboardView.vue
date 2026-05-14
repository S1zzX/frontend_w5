<template>
    <div class="bg-base-darkest">
        <HomeHero :agencyCount="agencyCount" />
        <HomeStatsBar :agencyCount="agencyCount" />
        <ManufacturerBrowser :agencies="agencies" :loading="loading" />
        <MissionFeature />
        <KscLeadership />
        <HomeCta />
    </div>
</template>

<script>
import axios from 'axios';
import HomeHero          from '@/components/home/HomeHero.vue';
import HomeStatsBar      from '@/components/home/HomeStatsBar.vue';
import ManufacturerBrowser from '@/components/home/ManufacturerBrowser.vue';
import MissionFeature    from '@/components/home/MissionFeature.vue';
import KscLeadership     from '@/components/home/KscLeadership.vue';
import HomeCta           from '@/components/home/HomeCta.vue';

const API = 'http://localhost:8000/api/catalog';

export default {
    name: 'DashboardView',
    components: { HomeHero, HomeStatsBar, ManufacturerBrowser, MissionFeature, KscLeadership, HomeCta },
    data() {
        return {
            agencies: [],
            loading: true,
        };
    },
    computed: {
        agencyCount() {
            return this.agencies.length;
        },
    },
    async mounted() {
        try {
            const res = await axios.get(`${API}/agencies/`);
            this.agencies = res.data.filter(a => a.logo_url);
        } catch (err) {
            console.error('Failed to load agencies:', err);
        } finally {
            this.loading = false;
        }
    },
};
</script>
