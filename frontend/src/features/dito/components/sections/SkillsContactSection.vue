<script setup>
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
</script>

<template>
  <div class="space-y-16">
    <section id="keahlian" class="scroll-mt-24 space-y-6">
      <div>
        <p class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
          Kompetensi
        </p>
        <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Keahlian Teknis &amp; Kolaborasi
        </h2>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-6">
        <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg">
          <h3 class="text-base font-semibold text-white">Technical Skills</h3>
          <p class="mt-1 text-xs sm:text-sm text-slate-400">
            Teknologi pengembangan web, pengelolaan backend, dan penulisan dokumentasi sistem.
          </p>

          <EmptyState
            v-if="!technicalSkills.length"
            class="mt-5"
            title="Belum ada technical skills"
            description="Data keahlian teknis belum tersedia untuk Nandito."
            :show-action="false"
          />
          <ul v-else class="mt-5 divide-y divide-white/10">
            <li
              v-for="skill in technicalSkills"
              :key="skill.name"
              class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
            >
              <span class="text-sm font-medium text-slate-200">{{ skill.name }}</span>
              <BaseBadge v-if="skill.level" variant="primary" size="sm">{{ skill.level }}</BaseBadge>
            </li>
          </ul>
        </div>

        <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col justify-between">
          <div>
            <h3 class="text-base font-semibold text-white">Soft Skills</h3>
            <p class="mt-1 text-xs sm:text-sm text-slate-400">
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
                class="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3"
              >
                <span class="text-sm font-medium text-slate-200">{{ skill.name }}</span>
                <BaseBadge v-if="skill.level" variant="success" size="sm">{{ skill.level }}</BaseBadge>
              </li>
            </ul>
          </div>

          <p class="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400 leading-relaxed">
            Terbiasa menjembatani kebutuhan bisnis dan teknis melalui dokumentasi yang rapi serta implementasi kode yang bersih.
          </p>
        </div>
      </div>
    </section>

    <slot />

    <section id="kontak" class="scroll-mt-24 space-y-6">
      <div>
        <p class="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
          Terhubung
        </p>
        <h2 class="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Kontak
        </h2>
      </div>

      <div class="bg-[#0d1430]/80 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-lg space-y-6">
        <div class="max-w-2xl">
          <h3 class="text-base font-semibold text-white">Saluran Profesional</h3>
          <p class="mt-1 text-sm text-slate-400 leading-relaxed">
            Silakan hubungi saya melalui salah satu saluran berikut untuk diskusi proyek pengembangan web, game 3D, maupun dokumentasi sistem.
          </p>
        </div>

        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <li v-if="contacts.email">
            <a
              :href="`mailto:${contacts.email}`"
              class="h-full flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-blue-400/50 hover:bg-blue-500/10 transition-colors"
            >
              <div class="min-w-0">
                <p class="text-xs text-slate-400 font-medium">Email</p>
                <p class="mt-0.5 font-medium text-slate-100 truncate">{{ contacts.email }}</p>
              </div>
              <span class="text-sky-400 text-xs font-semibold shrink-0">Kirim &nearr;</span>
            </a>
          </li>

          <li v-if="contacts.phone || contacts.whatsappUrl">
            <a
              :href="contacts.whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="h-full flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-blue-400/50 hover:bg-blue-500/10 transition-colors"
            >
              <div class="min-w-0">
                <p class="text-xs text-slate-400 font-medium">Telepon / WhatsApp</p>
                <p class="mt-0.5 font-medium text-slate-100">{{ contacts.phone }}</p>
              </div>
              <span class="text-sky-400 text-xs font-semibold shrink-0">Chat &nearr;</span>
            </a>
          </li>

          <li v-if="contacts.githubUrl">
            <a
              :href="contacts.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="h-full flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-blue-400/50 hover:bg-blue-500/10 transition-colors"
            >
              <div class="min-w-0">
                <p class="text-xs text-slate-400 font-medium">GitHub</p>
                <p class="mt-0.5 font-medium text-slate-100 truncate">github.com/Nandito2545</p>
              </div>
              <span class="text-sky-400 text-xs font-semibold shrink-0">Buka &nearr;</span>
            </a>
          </li>

          <li>
            <a
              v-if="contacts.linkedinUrl"
              :href="contacts.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="h-full flex items-center justify-between gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:border-blue-400/50 hover:bg-blue-500/10 transition-colors"
            >
              <div class="min-w-0">
                <p class="text-xs text-slate-400 font-medium">LinkedIn</p>
                <p class="mt-0.5 font-medium text-slate-100 truncate">Nandito Maulana Yedikar</p>
              </div>
              <span class="text-sky-400 text-xs font-semibold shrink-0">Profil &nearr;</span>
            </a>
            <div
              v-else
              class="h-full flex items-center justify-between gap-3 p-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02]"
            >
              <div>
                <p class="text-xs text-slate-400 font-medium">LinkedIn</p>
                <p class="mt-0.5 text-sm text-slate-400">Nandito Maulana Yedikar</p>
              </div>
              <BaseBadge variant="neutral" size="sm">Belum Ditautkan</BaseBadge>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
