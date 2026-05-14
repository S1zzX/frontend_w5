<template>
    <div class="grid-container padding-y-4 tablet:padding-y-8">
        <div class="grid-row grid-gap">

            <div class="grid-col-12 tablet:grid-col-6 display-flex flex-column flex-justify-center">
                <h2 class="margin-top-0 margin-bottom-3 text-white">Access Kerbal Space Center</h2>

                <form @submit.prevent="handleLogin" class="usa-form width-full">
                    <div class="usa-form-group">
                        <label class="usa-label text-white margin-top-2" for="username">
                            Username
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <input class="usa-input" id="username" name="username" type="text" v-model="username"
                            required />
                    </div>

                    <div class="usa-form-group">
                        <label class="usa-label text-white margin-top-2" for="password">
                            Password
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <input class="usa-input" id="password" name="password" type="password" v-model="password"
                            required />
                    </div>

                    <div v-if="errorMessage" class="usa-alert usa-alert--error usa-alert--slim margin-top-3">
                        <div class="usa-alert__body">
                            <p class="usa-alert__text">{{ errorMessage }}</p>
                        </div>
                    </div>

                    <div class="margin-top-4">
                        <button type="submit" :disabled="isLoading" class="usa-button">
                            {{ isLoading ? 'Authenticating...' : 'Log in' }}
                        </button>
                    </div>

                    <div class="margin-top-4">
                        <p class="margin-bottom-1 text-white">
                            <strong><span class="text-secondary-vivid">?</span> Need Help?</strong>
                        </p>
                        <ul class="usa-list usa-list--unstyled">
                            <li class="margin-bottom-1">
                                <button type="button" class="usa-button usa-button--unstyled text-primary-light"
                                    @click="triggerPanicModal">
                                    Forgot Username
                                </button>
                            </li>
                            <li>
                                <button type="button" class="usa-button usa-button--unstyled text-primary-light"
                                    @click="triggerPanicModal">
                                    Forgot Password
                                </button>
                            </li>
                        </ul>
                    </div>
                </form>
            </div>

            <div class="grid-col-12 tablet:grid-col-6 margin-top-6 tablet:margin-top-0">
                <div class="usa-summary-box bg-base-darkest border border-base-light text-white" role="region"
                    aria-labelledby="summary-box-key-information">
                    <div class="usa-summary-box__body">
                        <h3 class="usa-summary-box__heading text-white" id="summary-box-key-information">
                            Why must I register?
                        </h3>
                        <div class="usa-summary-box__text text-base-light">
                            <p>
                                The KSC Login provides a single mechanism for user registration and profile management
                                for all Kerbal Space Center components (VAB, SPH, Tracking Station). Your login also
                                helps the administration better understand the usage of parts to improve user experience
                                through customization of tools and improvement of services.
                            </p>
                            <p>
                                Engineering data is openly available to all and free of charge except where governed by
                                international aerospace agreements.
                            </p>
                            <div class="margin-top-3">
                                <button type="button" class="usa-button usa-button--outline usa-button--inverse">
                                    Register for a Profile
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>

        <hr class="margin-y-4 border-base-lighter" />
        <div class="font-sans-3xs text-base-light">
            <p>
                By clicking the Log In button above, you are acknowledging that all KSC Login applications running in
                <a href="#" class="text-primary-light text-underline">DAACs</a> will have access to my profile
                information.
            </p>
        </div>

        <div v-if="showModal" class="usa-modal-wrapper is-visible" role="dialog" aria-labelledby="modal-heading"
            aria-describedby="modal-description">
            <div class="usa-modal-overlay" @click.self="closeModal">
                <div class="usa-modal" tabindex="-1">
                    <div class="usa-modal__content">

                        <div class="usa-alert usa-alert--info" role="region" aria-labelledby="panic-heading">
                            <div class="usa-alert__body">
                                <h3 class="usa-alert__heading" id="panic-heading">System Recovery Error</h3>
                                <div class="usa-alert__text font-mono-sm text-base-darker margin-top-2">
                                    <p class="margin-bottom-1">ERROR: Root device mounted successfully, but /sbin/init
                                        does not exist.</p>
                                    <p>Bailing out, you are on your own. Good luck.</p>
                                </div>

                                <div class="margin-top-3 display-flex">
                                    <button type="button" class="usa-button flex-1" @click="closeModal">
                                        Acknowledge
                                    </button>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapActions } from 'pinia';
import { useAuthStore } from '../../stores/authStore';

export default {
    name: 'LoginView',
    data() {
        return {
            username: '',
            password: '',
            errorMessage: '',
            isLoading: false,
            showModal: false
        };
    },
    methods: {
        ...mapActions(useAuthStore, ['login']),

        async handleLogin() {
            this.isLoading = true;
            this.errorMessage = '';

            const success = await this.login(this.username, this.password);

            if (success) {
                // Go back to where they were trying to go, or default to /parts
                const redirect = this.$route.query.redirect || '/parts';
                this.$router.push(redirect);
            } else {
                this.errorMessage = 'Invalid username or password. Please try again.';
            }

            this.isLoading = false;
        },

        triggerPanicModal() {
            this.showModal = true;
        },

        closeModal() {
            this.showModal = false;
        }
    }
};
</script>

<style scoped>
.usa-modal {
    /* Added width: 90% so it doesn't touch the screen edges on mobile */
    width: 90%;
    max-width: 32rem;
    padding: 0;
    border: none;
}

.usa-modal__content {
    padding: 0;
}

.usa-alert {
    border-radius: 0;
}
</style>