<script setup>
import { reactive, ref, computed } from 'vue';
import { sendDitoMessage } from '@/features/dito/api/ditoProjectsApi';

defineProps({
  technicalSkills: {
    type: Array,
    default: () => [],
  },
  softSkills: {
    type: Array,
    default: () => [],
  },
  contacts: {
    type: Object,
    default: () => ({}),
  },
});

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
const toast = reactive({
  show: false,
  type: 'success',
  message: '',
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const errors = computed(() => ({
  name:
    form.name.trim().length < 2
      ? 'Nama wajib diisi minimal 2 karakter.'
      : '',
  email: !form.email.trim()
    ? 'Alamat email wajib diisi.'
    : !EMAIL_REGEX.test(form.email.trim())
      ? 'Format alamat email belum valid.'
      : '',
  subject:
    form.subject.trim().length < 3
      ? 'Subjek pesan minimal 3 karakter.'
      : '',
  message:
    form.message.trim().length < 10
      ? 'Isi pesan minimal 10 karakter agar jelas.'
      : '',
}));

const isFormValid = computed(
  () => !errors.value.name && !errors.value.email && !errors.value.subject && !errors.value.message
);

function markAllTouched() {
  touched.name = true;
  touched.email = true;
  touched.subject = true;
  touched.message = true;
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

async function handleSubmit() {
  markAllTouched();
  if (!isFormValid.value) {
    toast.type = 'error';
    toast.message = 'Mohon periksa kembali kolom formulir yang belum sesuai.';
    toast.show = true;
    return;
  }

  submitting.value = true;
  try {
    const senderName = form.name.trim();
    await sendDitoMessage({
      name: senderName,
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    resetForm();

    toast.type = 'success';
    toast.message = `Terima kasih, ${senderName}! Pesan Anda telah masuk ke kotak pesan Nandito.`;
    toast.show = true;
  } catch (err) {
    toast.type = 'error';
    toast.message = err?.message || 'Gagal mengirim pesan. Silakan coba beberapa saat lagi.';
    toast.show = true;
  } finally {
    submitting.value = false;
  }
}

function inputClasses(field) {
  const hasError = touched[field] && errors.value[field];
  return [
    'w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 bg-white placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2',
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100',
  ];
}
</script>

<template>
  <div class="space-y-16">
    <section id="keahlian" class="scroll-mt-24 space-y-6">
      <div>
        <p class="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          Kompetensi
        </p>
        <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Keahlian Teknis &amp; Kolaborasi
        </h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-6">
        <div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
          <h3 class="text-base font-semibold text-slate-900">Technical Skills</h3>
          <p class="mt-1 text-xs sm:text-sm text-slate-500">
            Teknologi pengembangan web, pengelolaan backend, dan penulisan dokumentasi sistem.
          </p>

          <EmptyState
            v-if="!technicalSkills.length"
            class="mt-5"
            title="Belum ada technical skills"
            description="Data keahlian teknis belum tersedia untuk Nandito."
            :show-action="false"
          />
          <ul v-else class="mt-5 divide-y divide-slate-100">
            <li
              v-for="skill in technicalSkills"
              :key="skill.name"
              class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <span class="text-sm font-medium text-slate-800">{{ skill.name }}</span>
              <BaseBadge v-if="skill.level" variant="primary" size="sm">{{ skill.level }}</BaseBadge>
            </li>
          </ul>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <h3 class="text-base font-semibold text-slate-900">Soft Skills</h3>
            <p class="mt-1 text-xs sm:text-sm text-slate-500">
              Pendekatan kerja tim lintas divisi dan penyelesaian masalah secara terstruktur.
            </p>

            <EmptyState
              v-if="!softSkills.length"
              class="mt-5"
              title="Belum ada soft skills"
              description="Data keahlian kolaborasi belum tersedia untuk Nandito."
              :show-action="false"
            />
            <ul v-else class="mt-5 space-y-3">
              <li
                v-for="skill in softSkills"
                :key="skill.name"
                class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
              >
                <span class="text-sm font-medium text-slate-800">{{ skill.name }}</span>
                <BaseBadge v-if="skill.level" variant="success" size="sm">{{ skill.level }}</BaseBadge>
              </li>
            </ul>
          </div>

          <p class="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            Terbiasa menjembatani kebutuhan bisnis dan teknis melalui dokumentasi yang rapi serta implementasi kode yang bersih.
          </p>
        </div>
      </div>
    </section>

    <slot />

    <section id="kontak" class="scroll-mt-24 space-y-6">
      <div>
        <p class="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
          Terhubung
        </p>
        <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Kontak &amp; Kirim Pesan
        </h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-6 items-start">
        <div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <h3 class="text-base font-semibold text-slate-900">Saluran Profesional</h3>
            <p class="mt-1 text-sm text-slate-500 leading-relaxed">
              Silakan hubungi saya untuk diskusi proyek pengembangan web, game 3D, maupun dokumentasi sistem.
            </p>
          </div>

          <ul class="space-y-3 text-sm">
            <li>
              <a
                :href="`mailto:${contacts.email}`"
                class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
              >
                <div class="min-w-0">
                  <p class="text-xs text-slate-400 font-medium">Email</p>
                  <p class="font-medium text-slate-800 truncate">{{ contacts.email }}</p>
                </div>
                <span class="text-blue-600 text-xs font-semibold shrink-0">Kirim &nearr;</span>
              </a>
            </li>

            <li>
              <a
                :href="contacts.whatsappUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
              >
                <div>
                  <p class="text-xs text-slate-400 font-medium">Telepon / WhatsApp</p>
                  <p class="font-medium text-slate-800">{{ contacts.phone }}</p>
                </div>
                <span class="text-blue-600 text-xs font-semibold shrink-0">Chat &nearr;</span>
              </a>
            </li>

            <li>
              <a
                :href="contacts.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
              >
                <div class="min-w-0">
                  <p class="text-xs text-slate-400 font-medium">GitHub</p>
                  <p class="font-medium text-slate-800 truncate">github.com/Nandito2545</p>
                </div>
                <span class="text-blue-600 text-xs font-semibold shrink-0">Buka &nearr;</span>
              </a>
            </li>

            <li>
              <a
                v-if="contacts.linkedinUrl"
                :href="contacts.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
              >
                <div class="min-w-0">
                  <p class="text-xs text-slate-400 font-medium">LinkedIn</p>
                  <p class="font-medium text-slate-800 truncate">Nandito Maulana Yedikar</p>
                </div>
                <span class="text-blue-600 text-xs font-semibold shrink-0">Profil &nearr;</span>
              </a>
              <div
                v-else
                class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70"
              >
                <div>
                  <p class="text-xs text-slate-400 font-medium">LinkedIn</p>
                  <p class="text-sm text-slate-500">Nandito Maulana Yedikar</p>
                </div>
                <BaseBadge variant="neutral" size="sm">Slot Siap Isi</BaseBadge>
              </div>
            </li>
          </ul>
        </div>

        <form
          novalidate
          class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-4"
          @submit.prevent="handleSubmit"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="contact-name" class="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Lengkap <span class="text-red-500">*</span>
              </label>
              <input
                id="contact-name"
                v-model="form.name"
                type="text"
                placeholder="Nama Anda"
                :class="inputClasses('name')"
                @blur="touched.name = true"
              />
              <p v-if="touched.name && errors.name" class="mt-1 text-xs text-red-600">
                {{ errors.name }}
              </p>
            </div>

            <div>
              <label for="contact-email" class="block text-xs font-semibold text-slate-700 mb-1.5">
                Email <span class="text-red-500">*</span>
              </label>
              <input
                id="contact-email"
                v-model="form.email"
                type="email"
                placeholder="nama@email.com"
                :class="inputClasses('email')"
                @blur="touched.email = true"
              />
              <p v-if="touched.email && errors.email" class="mt-1 text-xs text-red-600">
                {{ errors.email }}
              </p>
            </div>
          </div>

          <div>
            <label for="contact-subject" class="block text-xs font-semibold text-slate-700 mb-1.5">
              Subjek <span class="text-red-500">*</span>
            </label>
            <input
              id="contact-subject"
              v-model="form.subject"
              type="text"
              placeholder="Contoh: Kolaborasi Proyek Web"
              :class="inputClasses('subject')"
              @blur="touched.subject = true"
            />
            <p v-if="touched.subject && errors.subject" class="mt-1 text-xs text-red-600">
              {{ errors.subject }}
            </p>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="contact-message" class="block text-xs font-semibold text-slate-700">
                Pesan <span class="text-red-500">*</span>
              </label>
              <span class="text-[11px] font-mono text-slate-400">
                {{ form.message.trim().length }} / min. 10 karakter
              </span>
            </div>
            <textarea
              id="contact-message"
              v-model="form.message"
              rows="4"
              placeholder="Tuliskan detail kebutuhan atau pesan Anda..."
              :class="inputClasses('message')"
              @blur="touched.message = true"
            />
            <p v-if="touched.message && errors.message" class="mt-1 text-xs text-red-600">
              {{ errors.message }}
            </p>
          </div>

          <div class="pt-2 flex items-center justify-between gap-4">
            <p class="text-xs text-slate-400">
              Kolom bertanda <span class="text-red-500">*</span> wajib diisi.
            </p>
            <BaseButton type="submit" variant="primary" :loading="submitting">
              {{ submitting ? 'Mengirim...' : 'Kirim Pesan' }}
            </BaseButton>
          </div>
        </form>
      </div>
    </section>

    <BaseToast
      :show="toast.show"
      :type="toast.type"
      :message="toast.message"
      @close="toast.show = false"
    />
  </div>
</template>
