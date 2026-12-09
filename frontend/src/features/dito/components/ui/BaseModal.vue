<script setup>
import { computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  maxWidth: {
    type: String,
    default: 'md',
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['close']);

const widthMap = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-3xl',
};

const panelWidth = computed(() => widthMap[props.maxWidth] || widthMap.md);

function close() {
  emit('close');
}

function handleBackdropClick() {
  if (props.closeOnBackdrop) close();
}

function handleKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    close();
  }
}

watch(
  () => props.open,
  (isOpen) => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
);

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog'"
        @click.self="handleBackdropClick"
      >
        <div
          :class="[
            'w-full bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-xl flex flex-col max-h-[90vh]',
            panelWidth,
          ]"
        >
          <div v-if="title || description" class="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200">
            <div>
              <h3 v-if="title" class="text-base sm:text-lg font-semibold text-slate-900">
                {{ title }}
              </h3>
              <p v-if="description" class="mt-0.5 text-xs sm:text-sm text-slate-500">
                {{ description }}
              </p>
            </div>
            <button
              type="button"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Tutup modal"
              @click="close"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="px-6 py-5 overflow-y-auto">
            <slot />
          </div>

          <div v-if="$slots.footer" class="px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-2xl flex items-center justify-end gap-2.5">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
