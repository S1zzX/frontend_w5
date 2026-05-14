<template>
    <section class="bg-base-lightest padding-y-6 border-top-1px border-base-lighter"
        aria-labelledby="leadership-heading">
        <div class="grid-container">
            <h2 id="leadership-heading"
                class="font-sans-xl text-ink text-bold margin-top-0 margin-bottom-4">
                KSC Leadership
            </h2>
            <div class="grid-row grid-gap-4">
                <div v-for="person in leadership" :key="person.name"
                    class="grid-col-12 tablet:grid-col-4">
                    <div class="bg-white border-1px border-base-lighter">
                        <img :src="person.image" :alt="person.name + ' portrait'"
                            class="width-full display-block"
                            style="height: 280px; object-fit: cover; object-position: top;" />
                        <div class="padding-3">
                            <p class="font-sans-xs text-bold text-ink margin-top-0 margin-bottom-05">
                                {{ person.title }}
                            </p>
                            <p class="font-sans-lg text-bold text-ink margin-top-0 margin-bottom-1">
                                {{ person.name }}
                            </p>
                            <p class="font-sans-xs text-base-dark margin-0" style="line-height: 1.6;">
                                {{ person.bio }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
export default {
    name: 'KscLeadership',
    data() {
        return {
            leadership: [
                {
                    name: 'Jebediah Kerman',
                    title: 'Chief Flight Officer',
                    bio: 'Jeb is the most experienced and fearless pilot at KSC. Known for his unwavering smile under any G-force, he has led more first-flights than any other Kerbal in history. His pre-flight checklist consists entirely of the word "Yeeha."',
                    image: '/kermans/jebediah.png',
                },
                {
                    name: 'Valentina Kerman',
                    title: 'Director of Crewed Operations',
                    bio: 'Valentina brings precision and calm to every mission. As the first Kerbal to perform an EVA in deep orbit, she now oversees all crewed mission planning. She has never once pressed the self-destruct button by accident.',
                    image: '/kermans/valentina.png',
                },
                {
                    name: 'Bill Kerman',
                    title: 'Chief Engineer',
                    bio: 'Bill is the engineering backbone of KSC. His encyclopaedic knowledge of structural tolerances has saved countless missions from catastrophic disassembly. He cries at every successful landing.',
                    image: '/kermans/bill.png',
                },
            ],
        };
    },
};
</script>
