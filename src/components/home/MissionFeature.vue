<template>
    <section class="mission-feature" aria-label="Featured mission">
        <img
            src="https://preview.redd.it/artemis-ii-gave-me-the-motivation-to-fix-my-ksrss-install-v0-c9txjcv63dtg1.jpg?width=640&crop=smart&auto=webp&s=c6b043af1400623610b9f137fc62772dbcc9e734"
            alt="Artemis II crew — the first crewed lunar flyby mission"
            class="mission-bg"
            @error="e => e.target.src = 'https://www.nasa.gov/wp-content/uploads/2023/03/pia25015.jpg'" />
        <div class="overlay"></div>
        <div class="grid-container content">
            <div class="grid-row">
                <div class="grid-col-12 tablet:grid-col-6 desktop:grid-col-5">
                    <span class="usa-tag bg-secondary margin-bottom-2 display-inline-block">
                        Featured Mission
                    </span>
                    <h2 class="font-sans-2xl text-white text-bold margin-top-0 margin-bottom-2">
                        Artemis II
                    </h2>
                    <p class="font-sans-sm text-base-light margin-bottom-3" style="line-height: 1.6;">
                        The first crewed mission of the Artemis program — four astronauts on a
                        10-day lunar flyby. All flight hardware is catalogued and available
                        for requisition in the VAB.
                    </p>
                    <router-link to="/missions/artemis-ii"
                        class="usa-button usa-button--outline usa-button--inverse">
                        View Mission Log
                    </router-link>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
export default { name: 'MissionFeature' };
</script>

<style scoped>
.mission-feature {
    position: relative;
    min-height: 380px;
    display: flex;
    align-items: center;
    overflow: hidden;
}
.mission-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
}
.overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to right, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0.1) 100%);
}
.content {
    position: relative;
    z-index: 10;
    padding-top: 4rem;
    padding-bottom: 4rem;
    width: 100%;
}
</style>
