<script setup>
import { ref, computed } from 'vue';
import BaseBadge from '@/features/dito/components/ui/BaseBadge.vue';
import BaseButton from '@/features/dito/components/ui/BaseButton.vue';
import BaseModal from '@/features/dito/components/ui/BaseModal.vue';
import LoadingSkeleton from '@/features/dito/components/states/LoadingSkeleton.vue';
import ErrorState from '@/features/dito/components/states/ErrorState.vue';
import EmptyState from '@/features/dito/components/states/EmptyState.vue';

const props = defineProps({
  messages: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['retry', 'mark-read', 'delete']);

const searchQuery = ref('');
const statusFilter = ref('Semua');
const deleteTarget = ref(null);
const deleting = ref(false);

const filterOptions = ['Semua', 'Belum Dibaca', 'Sudah Dibaca'];

const filteredMessages = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return props.messages.filter((item) => {
    if (statusFilter.value === 'Belum Dibaca' && item.read) return false;
    if (statusFilter.value === 'Sudah Dibaca' && !item.read) return false;
    if (!q) return true;

    return (
      item.name?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.subject?.toLowerCase().includes(q) ||
      item.message?.toLowerCase().includes(q)
    );
  });
});

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function resetFilter() {
  searchQuery.value = '';
  statusFilter.value = 'Semua';
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    emit('delete', deleteTarget.value);
    deleteTarget.value = null;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="space-y-5">
    <div v-if="!error" class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="relative flex-1">
          <svg
            class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Cari pengirim, email, subjek, atau isi pesan..."
            aria-label="Cari pesan masuk"
            class="w-full pl-10 pr-4 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-colors"
          />
        </div>

        <span class="text-xs text-slate-500 shrink-0">
          Menampilkan <strong class="text-slate-800 font-semibold">{{ filteredMessages.length }}</strong> dari
          <strong class="text-slate-800 font-semibold">{{ messages.length }}</strong> pesan
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="opt in filterOptions"
          :key="opt"
          type="button"
          :class="[
            'px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer',
            statusFilter === opt
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50',
          ]"
          @click="statusFilter = opt"
        >
          {{ opt }}
        </button>
      </div>
    </div>

    <LoadingSkeleton v-if="loading" variant="table" :count="3" />

    <ErrorState
      v-else-if="error"
      title="Gagal Memuat Kotak Masuk"
      :message="error"
      @retry="emit('retry')"
    />

    <EmptyState
      v-else-if="filteredMessages.length === 0"
      :title="messages.length === 0 ? 'Belum ada pesan masuk' : 'Pesan tidak ditemukan'"
      :description="
        messages.length === 0
          ? 'Setiap pesan yang dikirim melalui formulir Kontak di halaman portofolio akan langsung muncul di sini.'
          : 'Tidak ada pesan yang cocok dengan pencarian atau filter status saat ini.'
      "
      :show-action="messages.length > 0"
      action-label="Reset Filter Pesan"
      @reset="resetFilter"
    />

    <div v-else class="space-y-4">
      <article
        v-for="msg in filteredMessages"
        :key="msg.id"
        :class="[
          'bg-white border rounded-2xl p-5 sm:p-6 shadow-xs transition-colors',
          msg.read ? 'border-slate-200' : 'border-blue-200 bg-blue-50/20',
        ]"
      >
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <BaseBadge :variant="msg.read ? 'neutral' : 'primary'" :dot="!msg.read" size="sm">
                {{ msg.read ? 'Sudah Dibaca' : 'Baru' }}
              </BaseBadge>
              <span class="text-xs font-mono text-slate-400">
                {{ formatDate(msg.createdAt) }}
              </span>
            </div>

            <h3 class="text-base font-bold text-slate-900 pt-1">
              {{ msg.subject }}
            </h3>
            <p class="text-xs sm:text-sm text-slate-600">
              Dari <strong class="font-semibold text-slate-800">{{ msg.name }}</strong>
              &middot;
              <a :href="`mailto:${msg.email}`" class="text-blue-600 hover:underline">{{ msg.email }}</a>
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              @click="emit('mark-read', msg)"
            >
              {{ msg.read ? 'Tandai Belum Dibaca' : 'Tandai Dibaca' }}
            </button>
            <a
              :href="`mailto:${msg.email}?subject=${encodeURIComponent('Re: ' + msg.subject)}`"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
            >
              Balas Email &nearr;
            </a>
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              @click="deleteTarget = msg"
            >
              Hapus
            </button>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {{ msg.message }}
        </div>
      </article>
    </div>

    <BaseModal
      :open="Boolean(deleteTarget)"
      title="Hapus Pesan?"
      description="Pesan yang dihapus tidak dapat dikembalikan."
      max-width="sm"
      :close-on-backdrop="!deleting"
      @close="!deleting && (deleteTarget = null)"
    >
      <p class="text-sm text-slate-600 leading-relaxed">
        Hapus pesan dari <strong class="text-slate-900 font-semibold">{{ deleteTarget?.name }}</strong>
        dengan subjek <strong class="text-slate-900 font-semibold">"{{ deleteTarget?.subject }}"</strong>?
      </p>

      <template #footer>
        <BaseButton variant="secondary" size="sm" :disabled="deleting" @click="deleteTarget = null">
          Batal
        </BaseButton>
        <BaseButton variant="danger" size="sm" :loading="deleting" @click="confirmDelete">
          Ya, Hapus Pesan
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
