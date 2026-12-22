import { computed, ref } from 'vue';

const STORAGE_KEY = 'ismiati_bookmarked_projects';

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const bookmarkedSlugs = ref(readStorage());

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarkedSlugs.value));
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function useBookmarks() {
  const bookmarkCount = computed(() => bookmarkedSlugs.value.length);

  function isBookmarked(slug) {
    return bookmarkedSlugs.value.includes(slug);
  }

  function toggleBookmark(slug) {
    if (isBookmarked(slug)) {
      bookmarkedSlugs.value = bookmarkedSlugs.value.filter((item) => item !== slug);
      persist();
      return false;
    }
    bookmarkedSlugs.value = [...bookmarkedSlugs.value, slug];
    persist();
    return true;
  }

  function clearBookmarks() {
    bookmarkedSlugs.value = [];
    persist();
  }

  return {
    bookmarkedSlugs,
    bookmarkCount,
    isBookmarked,
    toggleBookmark,
    clearBookmarks,
  };
}
