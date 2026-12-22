<script setup>
import { computed } from 'vue';

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  modelValue: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'text',
  },
  placeholder: {
    type: String,
    default: '',
  },
  error: {
    type: String,
    default: '',
  },
  hint: {
    type: String,
    default: '',
  },
  required: {
    type: Boolean,
    default: false,
  },
  multiline: {
    type: Boolean,
    default: false,
  },
  rows: {
    type: Number,
    default: 4,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'blur']);

const describedBy = computed(() => {
  if (props.error) return `${props.id}-error`;
  if (props.hint) return `${props.id}-hint`;
  return undefined;
});

const fieldClasses = computed(() => [
  'w-full rounded-2xl bg-[#090d20]/85 border px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none',
  props.error
    ? 'border-rose-400/70 focus:border-rose-400'
    : 'border-indigo-300/20 focus:border-purple-400/65',
  props.disabled ? 'opacity-60 cursor-not-allowed' : '',
]);
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between gap-2">
      <label :for="id" class="block text-xs sm:text-sm font-medium text-slate-200">
        {{ label }}
        <span v-if="required" class="text-purple-300" aria-hidden="true">*</span>
      </label>
      <slot name="label-extra" />
    </div>

    <textarea
      v-if="multiline"
      :id="id"
      :rows="rows"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-invalid="Boolean(error)"
      :aria-describedby="describedBy"
      :class="fieldClasses"
      @input="emit('update:modelValue', $event.target.value)"
      @blur="emit('blur')"
    />

    <input
      v-else
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :aria-invalid="Boolean(error)"
      :aria-describedby="describedBy"
      :class="fieldClasses"
      @input="emit('update:modelValue', $event.target.value)"
      @blur="emit('blur')"
    />

    <p v-if="error" :id="`${id}-error`" role="alert" class="text-xs text-rose-300">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="`${id}-hint`" class="text-xs text-slate-400">
      {{ hint }}
    </p>
  </div>
</template>
