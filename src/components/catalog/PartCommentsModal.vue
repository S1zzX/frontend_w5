<template>
    <div v-if="isOpen"
        class="usa-modal-wrapper is-visible"
        role="dialog" aria-modal="true"
        :aria-labelledby="'comments-heading-' + partId"
        @keydown.esc="$emit('close')"
        @click.self="$emit('close')">

        <div class="comments-modal bg-white border-2px border-ink radius-0"
            tabindex="-1" ref="modalEl"
            style="box-shadow: 6px 6px 0 rgba(0,0,0,0.35);">

            <!-- Header -->
            <div class="display-flex flex-justify flex-align-center padding-x-3 padding-y-205 border-bottom-1px border-base-lighter bg-base-lightest flex-no-shrink">
                <h2 :id="'comments-heading-' + partId"
                    class="margin-0 font-sans-lg text-ink text-bold">
                    Comments
                    <span class="font-sans-xs text-base-dark text-normal margin-left-1">
                        — {{ partTitle }}
                    </span>
                </h2>
                <button class="usa-button usa-button--unstyled" @click="$emit('close')" aria-label="Close comments">
                    <svg class="usa-icon width-3 height-3 text-base-dark" aria-hidden="true" focusable="false">
                        <use xlink:href="nasawds/src/img/sprite.svg#close"></use>
                    </svg>
                </button>
            </div>

            <!-- Body -->
            <div class="comments-body padding-x-3 padding-y-2">

                <!-- New comment form (auth only) -->
                <div v-if="isAuthenticated" class="margin-bottom-3">
                    <form @submit.prevent="submitComment" novalidate>
                        <div class="usa-form-group" :class="{ 'usa-form-group--error': newCommentError }">
                            <label class="usa-label text-ink text-bold" :for="'new-comment-' + partId">
                                Add a comment
                            </label>
                            <span v-if="newCommentError" class="usa-error-message">
                                {{ newCommentError }}
                            </span>
                            <textarea
                                :id="'new-comment-' + partId"
                                class="usa-textarea"
                                :class="{ 'usa-input--error': newCommentError }"
                                v-model.trim="newBody"
                                rows="3"
                                placeholder="Share your thoughts on this component…"
                                :aria-describedby="newCommentError ? 'new-comment-err' : undefined"
                                @input="newCommentError = null">
                            </textarea>
                        </div>
                        <div class="display-flex flex-justify-end margin-top-1">
                            <button type="submit" class="usa-button" :disabled="submitting">
                                <span v-if="submitting">Posting…</span>
                                <span v-else>Post Comment</span>
                            </button>
                        </div>
                    </form>
                    <div class="border-bottom-1px border-base-lighter margin-y-3"></div>
                </div>

                <div v-else class="usa-alert usa-alert--info usa-alert--slim margin-bottom-3" role="note">
                    <div class="usa-alert__body">
                        <p class="usa-alert__text font-sans-xs">
                            <router-link to="/login" class="usa-link" @click="$emit('close')">Log in</router-link>
                            to post a comment.
                        </p>
                    </div>
                </div>

                <!-- Loading -->
                <div v-if="loading" class="text-center padding-y-4">
                    <span class="font-sans-xs text-base-dark">Loading comments…</span>
                </div>

                <!-- Empty -->
                <div v-else-if="comments.length === 0" class="text-center padding-y-4">
                    <p class="font-sans-sm text-base margin-0">No comments yet. Be the first!</p>
                </div>

                <!-- Comment list -->
                <ul v-else class="usa-list usa-list--unstyled margin-0">
                    <li v-for="c in comments" :key="c.id"
                        class="padding-y-2 border-bottom-1px border-base-lighter">

                        <div class="display-flex flex-justify flex-align-start">
                            <!-- Avatar + meta -->
                            <div class="display-flex flex-align-center margin-bottom-1 flex-1" style="min-width:0;">
                                <div class="display-flex flex-align-center flex-justify-center bg-primary-darker text-white text-bold font-sans-3xs margin-right-1 flex-no-shrink"
                                    style="width:28px;height:28px;border-radius:50%;" aria-hidden="true">
                                    {{ c.username.slice(0,2).toUpperCase() }}
                                </div>
                                <div style="min-width:0;">
                                    <span class="font-sans-xs text-bold text-ink">{{ c.username }}</span>
                                    <span class="font-sans-3xs text-base-light margin-left-1">
                                        {{ formatDate(c.created_at) }}
                                        <span v-if="c.updated_at !== c.created_at" class="font-italic"> (edited)</span>
                                    </span>
                                </div>
                            </div>

                            <!-- Owner actions -->
                            <div v-if="c.is_owner" class="display-flex flex-no-shrink margin-left-1" style="gap:4px;">
                                <button class="usa-button usa-button--unstyled font-sans-3xs text-primary display-flex flex-align-center"
                                    @click="startEdit(c)" :aria-label="'Edit comment by ' + c.username">
                                    <fa-icon icon="pen" style="font-size: 11px; margin-right: 3px;" />
                                    Edit
                                </button>
                                <button class="usa-button usa-button--unstyled font-sans-3xs text-secondary-vivid display-flex flex-align-center"
                                    @click="deleteComment(c.id)" :aria-label="'Delete comment by ' + c.username">
                                    <fa-icon icon="trash" style="font-size: 11px; margin-right: 3px;" />
                                    Delete
                                </button>
                            </div>
                        </div>

                        <!-- View mode -->
                        <p v-if="editingId !== c.id"
                            class="font-sans-xs text-ink margin-0 margin-top-05"
                            style="white-space: pre-wrap; word-break: break-word;">
                            {{ c.body }}
                        </p>

                        <!-- Edit mode -->
                        <div v-else class="margin-top-1">
                            <textarea class="usa-textarea" v-model.trim="editBody" rows="3"></textarea>
                            <div class="display-flex flex-justify-end margin-top-1" style="gap:8px;">
                                <button class="usa-button usa-button--outline" @click="cancelEdit">Cancel</button>
                                <button class="usa-button" @click="saveEdit(c.id)" :disabled="submitting">Save</button>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>

        </div>
    </div>
</template>

<script>
import { mapState } from 'pinia';
import { useAuthStore } from '@/stores/authStore';
import axios from 'axios';

const API = 'http://localhost:8000/api/catalog';
const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
});

export default {
    name: 'PartCommentsModal',
    props: {
        isOpen:    { type: Boolean, required: true },
        partId:    { type: Number,  default: null },
        partTitle: { type: String,  default: '' },
    },
    emits: ['close'],
    data() {
        return {
            comments: [],
            loading: false,
            newBody: '',
            newCommentError: null,
            submitting: false,
            editingId: null,
            editBody: '',
        };
    },
    computed: {
        ...mapState(useAuthStore, ['isAuthenticated']),
    },
    watch: {
        isOpen(val) {
            if (val && this.partId) {
                this.$nextTick(() => this.$refs.modalEl?.focus());
                this.fetchComments();
            } else {
                this.reset();
            }
        },
        partId(val) {
            if (val && this.isOpen) this.fetchComments();
        },
    },
    methods: {
        async fetchComments() {
            this.loading = true;
            try {
                const res = await axios.get(`${API}/comments/`, { params: { part: this.partId } });
                this.comments = res.data;
            } catch (err) {
                console.error('Failed to load comments:', err);
            } finally {
                this.loading = false;
            }
        },

        async submitComment() {
            if (!this.newBody) {
                this.newCommentError = 'Comment cannot be empty.';
                return;
            }
            this.submitting = true;
            try {
                const res = await axios.post(`${API}/comments/`,
                    { part: this.partId, body: this.newBody },
                    authHeaders()
                );
                this.comments.unshift(res.data);
                this.newBody = '';
            } catch (err) {
                this.newCommentError = 'Failed to post comment. Please try again.';
            } finally {
                this.submitting = false;
            }
        },

        startEdit(comment) {
            this.editingId = comment.id;
            this.editBody = comment.body;
        },

        cancelEdit() {
            this.editingId = null;
            this.editBody = '';
        },

        async saveEdit(id) {
            if (!this.editBody) return;
            this.submitting = true;
            try {
                const res = await axios.patch(`${API}/comments/${id}/`,
                    { body: this.editBody },
                    authHeaders()
                );
                const idx = this.comments.findIndex(c => c.id === id);
                if (idx !== -1) this.comments[idx] = res.data;
                this.cancelEdit();
            } catch (err) {
                console.error('Failed to edit comment:', err);
            } finally {
                this.submitting = false;
            }
        },

        async deleteComment(id) {
            try {
                await axios.delete(`${API}/comments/${id}/`, authHeaders());
                this.comments = this.comments.filter(c => c.id !== id);
            } catch (err) {
                console.error('Failed to delete comment:', err);
            }
        },

        formatDate(iso) {
            return new Date(iso).toLocaleDateString('en-AU', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        },

        reset() {
            this.comments = [];
            this.newBody = '';
            this.newCommentError = null;
            this.editingId = null;
            this.editBody = '';
        },
    },
};
</script>

<style scoped>
.usa-modal-wrapper {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,0.6);
    display: flex;
    align-items: center;
    justify-content: center;
}

.comments-modal {
    width: 100%;
    max-width: 600px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    outline: none;
}

.comments-body {
    flex: 1;
    overflow-y: auto;
}
</style>
