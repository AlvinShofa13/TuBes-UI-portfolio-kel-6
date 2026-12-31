<script setup>
import { computed } from 'vue';
import { useToast } from '../../composables/useToast';
import { buildLinkedinSearchUrl } from '@/utils/memberContacts';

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
  linkedin:
    props.contact?.linkedin ||
    props.contact?.linkedinUrl ||
    buildLinkedinSearchUrl('Ismiati Andini'),
}));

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
</script>

<template>
  <section id="kontak" class="scroll-mt-24 lg:scroll-mt-8 ismi-card p-6 sm:p-9 space-y-6">
    <SectionHeader
      title="Kontak & Kolaborasi"
      subtitle="Terbuka untuk diskusi proyek IT, analisis sistem, perancangan UI/UX, maupun peluang kerja sama."
    />

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-4 hover:border-purple-400/40 transition-colors">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300">
            WhatsApp
          </p>
          <p class="text-base font-semibold text-slate-50">
            {{ contactInfo.phone }}
          </p>
          <p class="text-xs text-slate-400">
            Hubungi langsung melalui pesan WhatsApp
          </p>
        </div>
        <div>
          <BaseButton
            :href="contactInfo.whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="sm"
          >
            Chat WhatsApp ↗
          </BaseButton>
        </div>
      </div>

      <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-4 hover:border-purple-400/40 transition-colors">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300">
            LinkedIn
          </p>
          <p class="text-base font-semibold text-slate-50">
            Ismiati Andini
          </p>
          <p class="text-xs text-slate-400">
            linkedin.com/in/ismiatiandini
          </p>
        </div>
        <div>
          <BaseButton
            :href="contactInfo.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="sm"
          >
            Buka LinkedIn ↗
          </BaseButton>
        </div>
      </div>

      <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-4 hover:border-purple-400/40 transition-colors">
        <div class="space-y-1 min-w-0">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300">
            Email
          </p>
          <p class="text-sm sm:text-base font-semibold text-slate-50 break-words">
            {{ contactInfo.email }}
          </p>
          <p class="text-xs text-slate-400">
            Kirim email atau salin alamat untuk korespondensi
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <BaseButton
            :href="`mailto:${contactInfo.email}`"
            variant="secondary"
            size="sm"
          >
            Kirim Email ↗
          </BaseButton>
          <BaseButton variant="outline" size="sm" @click="copyEmail">
            Salin Email
          </BaseButton>
        </div>
      </div>

      <div class="rounded-2xl border border-indigo-300/15 bg-white/[0.03] p-5 flex flex-col justify-between gap-4 hover:border-purple-400/40 transition-colors">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-purple-300">
            GitHub
          </p>
          <p class="text-base font-semibold text-slate-50">
            @ismiatiandini
          </p>
          <p class="text-xs text-slate-400">
            Repositori kode &amp; proyek pengembangan
          </p>
        </div>
        <div>
          <BaseButton
            :href="contactInfo.github"
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
            size="sm"
          >
            Lihat GitHub ↗
          </BaseButton>
        </div>
      </div>
    </div>
  </section>
</template>
