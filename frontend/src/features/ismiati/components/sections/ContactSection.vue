<script setup>
import { computed, reactive, ref } from 'vue';
import { submitIsmiatiContact } from '../../api/ismiatiApi';
import { useToast } from '../../composables/useToast';
import SectionHeader from '../ui/SectionHeader.vue';
import FormInput from '../ui/FormInput.vue';
import BaseButton from '../ui/BaseButton.vue';
import BaseBadge from '../ui/BaseBadge.vue';

const props = defineProps({
  contact: {
    type: Object,
    default: () => ({
      email: 'ismiatiandini6@gmail.com',
      phone: '0857-1184-6938',
      whatsapp: 'https://wa.me/6285711846938',
      location: 'Kota Depok, Jawa Barat',
      github: 'https://github.com/ismiatiandini',
      linkedin: 'https://www.linkedin.com/in/ismiatiandini/',
    }),
  },
});

const { showToast } = useToast();

const contactInfo = computed(() => ({
  email: props.contact?.email || 'ismiatiandini6@gmail.com',
  phone: props.contact?.phone || '0857-1184-6938',
  whatsapp: props.contact?.whatsapp || 'https://wa.me/6285711846938',
  location: props.contact?.location || 'Kota Depok, Jawa Barat',
  github: props.contact?.github || 'https://github.com/ismiatiandini',
  linkedin: props.contact?.linkedin || 'https://www.linkedin.com/in/ismiatiandini/',
}));

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
});

const touched = reactive({
  name: false,
  email: false,
  subject: false,
  message: false,
});

const submitting = ref(false);
const lastSubmittedAt = ref('');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validationErrors = computed(() => {
  const errors = {
    name: '',
    email: '',
    subject: '',
    message: '',
  };

  if (form.name.trim().length === 0) {
    errors.name = 'Nama lengkap wajib diisi.';
  } else if (form.name.trim().length < 2) {
    errors.name = 'Nama minimal 2 karakter.';
  }

  if (form.email.trim().length === 0) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = 'Masukkan format email yang valid (mis. nama@email.com).';
  }

  if (form.subject.trim().length > 100) {
    errors.subject = 'Subjek maksimal 100 karakter.';
  }

  if (form.message.trim().length === 0) {
    errors.message = 'Pesan wajib diisi.';
  } else if (form.message.trim().length < 10) {
    errors.message = 'Pesan minimal 10 karakter agar mudah dipahami.';
  }

  return errors;
});

const isFormValid = computed(
  () =>
    !validationErrors.value.name &&
    !validationErrors.value.email &&
    !validationErrors.value.subject &&
    !validationErrors.value.message
);

function fieldError(field) {
  return touched[field] ? validationErrors.value[field] : '';
}

function markTouched(field) {
  touched[field] = true;
}

function resetForm() {
  form.name = '';
  form.email = '';
  form.subject = '';
  form.message = '';
  touched.name = false;
  touched.email = false;
  touched.subject = false;
  touched.message = false;
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactInfo.value.email);
    showToast({
      type: 'success',
      message: 'Alamat email berhasil disalin.',
    });
  } catch {
    showToast({
      type: 'info',
      message: `Email: ${contactInfo.value.email}`,
    });
  }
}

async function handleSubmit() {
  touched.name = true;
  touched.email = true;
  touched.subject = true;
  touched.message = true;

  if (!isFormValid.value) {
    showToast({
      type: 'warning',
      message: 'Periksa kembali kolom form yang belum valid.',
    });
    return;
  }

  submitting.value = true;
  try {
    const res = await submitIsmiatiContact({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    lastSubmittedAt.value = res?.receivedAt || new Date().toISOString();
    resetForm();
    showToast({
      type: 'success',
      message: 'Pesan berhasil dikirim ke Ismiati Andini. Terima kasih!',
    });
  } catch (err) {
    showToast({
      type: 'error',
      message: err.message || 'Gagal mengirim pesan. Coba beberapa saat lagi.',
    });
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section id="kontak" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9">
    <SectionHeader
      eyebrow="05 · Terhubung"
      title="Kontak & Kolaborasi"
      subtitle="Terbuka untuk diskusi proyek IT, analisis sistem, perancangan UI/UX, maupun peluang kerja sama."
    />

    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 lg:gap-8">
      <div class="space-y-4">
        <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 space-y-4">
          <p class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
            Informasi Kontak
          </p>

          <div class="space-y-3 text-sm">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="text-xs text-slate-400">Email</p>
                <a
                  :href="`mailto:${contactInfo.email}`"
                  class="font-medium text-slate-100 hover:text-indigo-300 break-all transition-colors"
                >
                  {{ contactInfo.email }}
                </a>
              </div>
              <BaseButton variant="outline" size="sm" @click="copyEmail">
                Salin
              </BaseButton>
            </div>

            <div>
              <p class="text-xs text-slate-400">Telepon / WhatsApp</p>
              <a
                :href="contactInfo.whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-slate-100 hover:text-indigo-300 transition-colors"
              >
                {{ contactInfo.phone }}
              </a>
            </div>

            <div>
              <p class="text-xs text-slate-400">Domisili</p>
              <p class="font-medium text-slate-100">{{ contactInfo.location }}</p>
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 space-y-3">
          <p class="text-xs font-semibold uppercase tracking-[0.16em] text-purple-300">
            Tautan Profesional
          </p>

          <div class="flex flex-wrap gap-2.5">
            <BaseButton
              :href="contactInfo.github"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="sm"
            >
              GitHub · ismiatiandini ↗
            </BaseButton>

            <BaseButton
              v-if="contactInfo.linkedin"
              :href="contactInfo.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="sm"
            >
              LinkedIn · ismiatiandini ↗
            </BaseButton>
            <BaseBadge v-else variant="neutral" size="md">
              LinkedIn · Siap ditautkan
            </BaseBadge>

            <BaseButton
              :href="contactInfo.whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              size="sm"
            >
              WhatsApp ↗
            </BaseButton>
          </div>
        </div>
      </div>

      <form
        novalidate
        class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 sm:p-6 space-y-4"
        @submit.prevent="handleSubmit"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            id="contact-name"
            v-model="form.name"
            label="Nama Lengkap"
            placeholder="Masukkan nama Anda"
            required
            :disabled="submitting"
            :error="fieldError('name')"
            @blur="markTouched('name')"
          />

          <FormInput
            id="contact-email"
            v-model="form.email"
            type="email"
            label="Alamat Email"
            placeholder="nama@email.com"
            required
            :disabled="submitting"
            :error="fieldError('email')"
            @blur="markTouched('email')"
          />
        </div>

        <FormInput
          id="contact-subject"
          v-model="form.subject"
          label="Subjek"
          placeholder="Mis. Kolaborasi Proyek UI/UX atau Analisis Sistem"
          :disabled="submitting"
          :error="fieldError('subject')"
          @blur="markTouched('subject')"
        />

        <FormInput
          id="contact-message"
          v-model="form.message"
          label="Pesan"
          placeholder="Tulis pesan atau detail diskusi minimal 10 karakter..."
          multiline
          :rows="4"
          required
          :disabled="submitting"
          :error="fieldError('message')"
          @blur="markTouched('message')"
        >
          <template #label-extra>
            <span
              class="text-[11px] font-mono"
              :class="form.message.trim().length >= 10 ? 'text-emerald-300' : 'text-slate-400'"
            >
              {{ form.message.trim().length }} / 10+ karakter
            </span>
          </template>
        </FormInput>

        <div class="pt-1 flex flex-wrap items-center justify-between gap-3">
          <p v-if="lastSubmittedAt" class="text-xs text-emerald-300" role="status">
            Pesan terakhir terkirim dengan sukses.
          </p>
          <p v-else class="text-xs text-slate-400">
            Kolom bertanda <span class="text-purple-300">*</span> wajib diisi.
          </p>

          <BaseButton
            type="submit"
            variant="primary"
            size="md"
            :loading="submitting"
          >
            {{ submitting ? 'Mengirim...' : 'Kirim Pesan' }}
          </BaseButton>
        </div>
      </form>
    </div>
  </section>
</template>
