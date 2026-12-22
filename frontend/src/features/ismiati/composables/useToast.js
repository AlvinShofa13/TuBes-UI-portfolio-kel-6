import { ref } from 'vue';

const toasts = ref([]);
let nextId = 1;

export function useToast() {
  function dismissToast(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  function showToast({ message, type = 'info', duration = 3500 }) {
    const id = nextId++;
    toasts.value.push({ id, message, type });

    if (duration > 0) {
      setTimeout(() => dismissToast(id), duration);
    }

    return id;
  }

  function clearToasts() {
    toasts.value = [];
  }

  return {
    toasts,
    showToast,
    dismissToast,
    clearToasts,
  };
}
