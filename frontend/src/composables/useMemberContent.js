import { computed, onMounted, ref } from 'vue';
import { getExperiences } from '@/api/experiences';
import { getSkills } from '@/api/skills';

/**
 * Ambil experiences & skills satu anggota dari backend (database).
 * Data skill juga dikelompokkan per kategori agar mudah dipakai komponen section.
 */
export function useMemberContent(owner) {
  const experiences = ref([]);
  const skills = ref([]);
  const loading = ref(true);
  const error = ref('');

  const groupedSkills = computed(() => {
    const groups = [];
    const map = new Map();

    for (const skill of skills.value) {
      const category = skill.category || 'Technical';
      if (!map.has(category)) {
        const group = { category, items: [] };
        map.set(category, group);
        groups.push(group);
      }
      map.get(category).items.push({
        name: skill.name,
        level: skill.level || '',
      });
    }

    return groups;
  });

  async function load() {
    loading.value = true;
    error.value = '';
    try {
      const [experienceItems, skillItems] = await Promise.all([
        getExperiences(owner),
        getSkills(owner),
      ]);
      experiences.value = Array.isArray(experienceItems) ? experienceItems : [];
      skills.value = Array.isArray(skillItems) ? skillItems : [];
    } catch (err) {
      error.value = err?.message || 'Gagal memuat data pengalaman dan keahlian.';
    } finally {
      loading.value = false;
    }
  }

  onMounted(load);

  return {
    experiences,
    skills,
    groupedSkills,
    loading,
    error,
    reload: load,
  };
}
