<template>
    <div>
        <h2 class="font-sans-lg text-ink text-bold margin-top-0 margin-bottom-3">
            Step 2 of 2 — Shipping &amp; Contact
        </h2>

        <div v-if="submitError"
            class="usa-alert usa-alert--error usa-alert--slim margin-bottom-3"
            role="alert">
            <div class="usa-alert__body">
                <p class="usa-alert__text font-sans-xs">{{ submitError }}</p>
            </div>
        </div>

        <form @submit.prevent="handleSubmit" novalidate>
            <div class="grid-row grid-gap-4">

                <!-- ── Left col: Contact ── -->
                <div class="grid-col-12 tablet:grid-col-6">
                    <h3 class="font-sans-sm text-bold text-ink margin-top-0 margin-bottom-2
                                padding-bottom-1 border-bottom-1px border-base-lighter">
                        Contact Information
                    </h3>

                    <!-- First name -->
                    <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('firstName') }">
                        <label class="usa-label text-ink" for="first-name">
                            First name
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <span v-if="showError('firstName')" class="usa-error-message" id="err-first-name">
                            {{ errors.firstName }}
                        </span>
                        <input id="first-name" class="usa-input"
                            :class="{ 'usa-input--error': showError('firstName') }"
                            type="text" v-model.trim="form.firstName"
                            autocomplete="given-name"
                            :aria-describedby="showError('firstName') ? 'err-first-name' : undefined"
                            @blur="touch('firstName')" />
                    </div>

                    <!-- Last name -->
                    <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('lastName') }">
                        <label class="usa-label text-ink" for="last-name">
                            Last name
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <span v-if="showError('lastName')" class="usa-error-message" id="err-last-name">
                            {{ errors.lastName }}
                        </span>
                        <input id="last-name" class="usa-input"
                            :class="{ 'usa-input--error': showError('lastName') }"
                            type="text" v-model.trim="form.lastName"
                            autocomplete="family-name"
                            :aria-describedby="showError('lastName') ? 'err-last-name' : undefined"
                            @blur="touch('lastName')" />
                    </div>

                    <!-- Email -->
                    <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('email') }">
                        <label class="usa-label text-ink" for="contact-email">
                            Contact email
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <span v-if="showError('email')" class="usa-error-message" id="err-email">
                            {{ errors.email }}
                        </span>
                        <input id="contact-email" class="usa-input"
                            :class="{ 'usa-input--error': showError('email') }"
                            type="email" v-model.trim="form.email"
                            autocomplete="email"
                            :aria-describedby="showError('email') ? 'err-email' : undefined"
                            @blur="touch('email')" />
                    </div>

                    <!-- Phone (optional) -->
                    <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('phone') }">
                        <label class="usa-label text-ink" for="phone">Phone number</label>
                        <span v-if="showError('phone')" class="usa-error-message" id="err-phone">
                            {{ errors.phone }}
                        </span>
                        <input id="phone" class="usa-input"
                            :class="{ 'usa-input--error': showError('phone') }"
                            type="tel" v-model.trim="form.phone"
                            autocomplete="tel"
                            :aria-describedby="showError('phone') ? 'err-phone' : undefined"
                            @blur="touch('phone')" />
                    </div>

                    <!-- Organisation (optional) -->
                    <div class="usa-form-group">
                        <label class="usa-label text-ink" for="org">Organisation / Mission</label>
                        <input id="org" class="usa-input" type="text"
                            v-model.trim="form.organisation" />
                    </div>
                </div>

                <!-- ── Right col: Shipping ── -->
                <div class="grid-col-12 tablet:grid-col-6">
                    <h3 class="font-sans-sm text-bold text-ink margin-top-0 margin-bottom-2
                                padding-bottom-1 border-bottom-1px border-base-lighter">
                        Shipping Address
                    </h3>

                    <!-- Street -->
                    <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('street') }">
                        <label class="usa-label text-ink" for="street">
                            Street address
                            <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                        </label>
                        <span v-if="showError('street')" class="usa-error-message" id="err-street">
                            {{ errors.street }}
                        </span>
                        <input id="street" class="usa-input"
                            :class="{ 'usa-input--error': showError('street') }"
                            type="text" v-model.trim="form.street"
                            autocomplete="street-address"
                            :aria-describedby="showError('street') ? 'err-street' : undefined"
                            @blur="touch('street')" />
                    </div>

                    <!-- Street 2 (optional) -->
                    <div class="usa-form-group">
                        <label class="usa-label text-ink" for="street2">
                            Street address line 2
                        </label>
                        <input id="street2" class="usa-input" type="text"
                            v-model.trim="form.street2" autocomplete="address-line2" />
                    </div>

                    <!-- City + State -->
                    <div class="grid-row grid-gap">
                        <div class="grid-col-8">
                            <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('city') }">
                                <label class="usa-label text-ink" for="city">
                                    City
                                    <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                                </label>
                                <span v-if="showError('city')" class="usa-error-message" id="err-city">
                                    {{ errors.city }}
                                </span>
                                <input id="city" class="usa-input"
                                    :class="{ 'usa-input--error': showError('city') }"
                                    type="text" v-model.trim="form.city"
                                    autocomplete="address-level2"
                                    :aria-describedby="showError('city') ? 'err-city' : undefined"
                                    @blur="touch('city')" />
                            </div>
                        </div>
                        <div class="grid-col-4">
                            <div class="usa-form-group">
                                <label class="usa-label text-ink" for="state">State</label>
                                <input id="state" class="usa-input" type="text"
                                    v-model.trim="form.state"
                                    autocomplete="address-level1"
                                    maxlength="2"
                                    style="text-transform: uppercase;"
                                    @input="form.state = form.state.toUpperCase()" />
                            </div>
                        </div>
                    </div>

                    <!-- ZIP + Country -->
                    <div class="grid-row grid-gap">
                        <div class="grid-col-5">
                            <div class="usa-form-group" :class="{ 'usa-form-group--error': showError('zip') }">
                                <label class="usa-label text-ink" for="zip">
                                    ZIP / Postal code
                                    <abbr title="required" class="usa-hint usa-hint--required text-secondary-vivid">*</abbr>
                                </label>
                                <span v-if="showError('zip')" class="usa-error-message" id="err-zip">
                                    {{ errors.zip }}
                                </span>
                                <input id="zip" class="usa-input"
                                    :class="{ 'usa-input--error': showError('zip') }"
                                    type="text" v-model.trim="form.zip"
                                    autocomplete="postal-code"
                                    :aria-describedby="showError('zip') ? 'err-zip' : undefined"
                                    @blur="touch('zip')" />
                            </div>
                        </div>
                        <div class="grid-col-7">
                            <div class="usa-form-group">
                                <label class="usa-label text-ink" for="country">Country</label>
                                <input id="country" class="usa-input" type="text"
                                    v-model.trim="form.country"
                                    autocomplete="country-name"
                                    @blur="touch('zip')" />
                            </div>
                        </div>
                    </div>

                    <!-- Delivery notes (optional) -->
                    <div class="usa-form-group">
                        <label class="usa-label text-ink" for="notes">Delivery notes</label>
                        <textarea id="notes" class="usa-textarea"
                            v-model="form.notes" rows="3"></textarea>
                    </div>
                </div>
            </div>

            <!-- Footer actions -->
            <div class="display-flex flex-justify margin-top-4
                        border-top-1px border-base-lighter padding-top-3">
                <button type="button" class="usa-button usa-button--outline"
                    @click="$emit('back')">
                    Back to Review
                </button>
                <button type="submit" class="usa-button" :disabled="isLoading">
                    <span v-if="isLoading">Submitting order…</span>
                    <span v-else>Place Order</span>
                </button>
            </div>
        </form>
    </div>
</template>

<script>
import { mapState, mapActions } from 'pinia';
import { useVabStore } from '@/stores/vabStore';

// ── Validation rules ──────────────────────────────────────────────────────────
// Each rule: (value, formContext) -> error string | null
// All validation is JS-only — the form has novalidate to suppress browser UI.

const RE = {
    // RFC 5322-simplified email
    email:    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    // US ZIP (12345 or 12345-6789)
    zipUS:    /^\d{5}(-\d{4})?$/,
    // Canadian postal code (A1A 1A1 or A1A1A1)
    zipCA:    /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/,
    // UK postcode (SW1A 1AA style)
    zipUK:    /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/,
    // Australian postcode (4 digits)
    zipAU:    /^\d{4}$/,
    // Generic international fallback: 3-10 alphanumeric chars
    zipIntl:  /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/,
    // E.164-ish phone: optional +, digits/spaces/dashes/parens, 7-15 digits total
    phone:    /^\+?[\d\s\-().]{7,20}$/,
    // Name: letters, spaces, hyphens, apostrophes — no digits or special chars
    name:     /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{1,60}$/,
    // Street: must have at least one digit (house number) and some text
    street:   /^.{5,}$/,
}

// Detect country from the form's country field to pick the right ZIP pattern
function zipRuleForCountry(country) {
    const c = (country || '').toLowerCase().trim()
    if (c.includes('united states') || c === 'us' || c === 'usa') return RE.zipUS
    if (c.includes('canada') || c === 'ca') return RE.zipCA
    if (c.includes('united kingdom') || c === 'uk' || c === 'gb') return RE.zipUK
    if (c.includes('australia') || c === 'au') return RE.zipAU
    return RE.zipIntl
}

const RULES = {
    firstName: (v) => {
        if (!v) return 'First name is required.'
        if (!RE.name.test(v)) return 'First name may only contain letters, hyphens, or apostrophes.'
        return null
    },
    lastName: (v) => {
        if (!v) return 'Last name is required.'
        if (!RE.name.test(v)) return 'Last name may only contain letters, hyphens, or apostrophes.'
        return null
    },
    email: (v) => {
        if (!v) return 'Email address is required.'
        if (!RE.email.test(v)) return 'Enter a valid email address (e.g. name@example.com).'
        return null
    },
    phone: (v) => {
        // Optional — only validate if the user typed something
        if (!v) return null
        if (!RE.phone.test(v)) return 'Enter a valid phone number (e.g. +1 202-555-0100).'
        return null
    },
    street: (v) => {
        if (!v) return 'Street address is required.'
        if (!RE.street.test(v)) return 'Enter a full street address including house number.'
        return null
    },
    city: (v) => {
        if (!v) return 'City is required.'
        if (v.length < 2) return 'Enter a valid city name.'
        return null
    },
    zip: (v, form) => {
        if (!v) return 'ZIP / postal code is required.'
        const pattern = zipRuleForCountry(form.country)
        if (!pattern.test(v)) return 'Enter a valid postal code for the selected country.'
        return null
    },
}

export default {
    name: 'ShippingForm',
    emits: ['back', 'success'],

    data() {
        return {
            form: {
                firstName:    '',
                lastName:     '',
                email:        '',
                phone:        '',
                organisation: '',
                street:       '',
                street2:      '',
                city:         '',
                state:        '',
                zip:          '',
                country:      'United States',
                notes:        '',
            },
            // tracks which fields the user has left (blurred) or tried to submit
            touched: {},
            // set to true on first submit attempt so all fields show errors at once
            submitAttempted: false,
            submitError: null,
        };
    },

    computed: {
        ...mapState(useVabStore, ['isLoading']),

        // Run all rules against current form values
        errors() {
            const result = {}
            for (const [field, rule] of Object.entries(RULES)) {
                const msg = rule(this.form[field], this.form)
                if (msg) result[field] = msg
            }
            return result
        },

        isFormValid() {
            return Object.keys(this.errors).length === 0
        },
    },

    methods: {
        ...mapActions(useVabStore, ['checkoutCart']),

        // Mark a field as touched on blur so its error becomes visible
        touch(field) {
            this.touched = { ...this.touched, [field]: true }
        },

        // Show error only if the field has been touched OR a submit was attempted
        showError(field) {
            return (this.touched[field] || this.submitAttempted) && !!this.errors[field]
        },

        buildShippingAddress() {
            const f = this.form
            return [
                `${f.firstName} ${f.lastName}`.trim(),
                f.organisation || null,
                f.street,
                f.street2 || null,
                `${f.city}${f.state ? ', ' + f.state : ''} ${f.zip}`.trim(),
                f.country,
                f.notes ? `Notes: ${f.notes}` : null,
            ].filter(Boolean).join('\n')
        },

        async handleSubmit() {
            this.submitAttempted = true
            this.submitError = null

            // Block submission if any rule fails
            if (!this.isFormValid) {
                // Focus the first invalid field for accessibility
                const firstInvalid = Object.keys(this.errors)[0]
                const fieldIdMap = {
                    firstName: 'first-name',
                    lastName:  'last-name',
                    email:     'contact-email',
                    phone:     'phone',
                    street:    'street',
                    city:      'city',
                    zip:       'zip',
                }
                const el = document.getElementById(fieldIdMap[firstInvalid])
                if (el) el.focus()
                return
            }

            try {
                const result = await this.checkoutCart(
                    this.buildShippingAddress(),
                    this.form.email,
                )
                this.$emit('success', { ...result, contact_email: this.form.email })
            } catch {
                this.submitError = 'Order submission failed. Please check your connection and try again.'
            }
        },
    },
}
</script>
