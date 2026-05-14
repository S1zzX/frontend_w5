<script setup>
import { RouterView  } from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';

</script>

<template>
    <div class="app-wrapper bg-ink text-white minh-viewport display-flex flex-column">

        <AppHeader />

        <main id="main-content" class="flex-1">
            <router-view />
        </main>

        <AppFooter />

    </div>
</template>

<style scoped></style>
