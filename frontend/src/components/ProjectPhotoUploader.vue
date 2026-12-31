<script setup>
import { ref, computed } from 'vue';
import { uploadFile, resolveAssetUrl } from '@/api/client';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  max: {
    type: Number,
    default: 5,
  },
});

const emit = defineEmits(['update:modelValue']);

const uploading = ref(false);
const error = ref('');
const urlInput = ref('');

const images = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));
const canAdd = computed(() => images.value.length < props.max);

function replaceValue(next) {
  emit('update:modelValue', next.slice(0, props.max));
}

async function handleFile(event, index = null) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (index === null && !canAdd.value) {
    error.value = `Maksimal ${props.max} foto. Hapus salah satu foto terlebih dahulu.`;
    event.target.value = '';
    return;
  }

  uploading.value = true;
  error.value = '';
  try {
    const uploaded = await uploadFile(file);
    const next = [...images.value];
    if (index !== null && index >= 0 && index < next.length) next[index] = uploaded.url;
    else next.push(uploaded.url);
    replaceValue(next);
  } catch (err) {
    error.value = err?.message || 'Gagal mengupload foto';
  } finally {
    uploading.value = false;
    event.target.value = '';
  }
}

function removeImage(index) {
  error.value = '';
  replaceValue(images.value.filter((_, idx) => idx !== index));
}

function addByUrl() {
  const value = urlInput.value.trim();
  if (!value) return;
  if (!canAdd.value) {
    error.value = `Maksimal ${props.max} foto. Hapus salah satu foto terlebih dahulu.`;
    return;
  }
  if (!/^(https?:\/\/|\/)/i.test(value)) {
    error.value = 'URL foto harus diawali http(s):// atau path /...';
    return;
  }
  error.value = '';
  replaceValue([...images.value, value]);
  urlInput.value = '';
}
</script>

<template>
  <div class="photo-uploader">
    <div class="photo-header">
      <span class="photo-label">Foto Project (maks. {{ max }})</span>
      <span class="photo-count">{{ images.length }}/{{ max }}</span>
    </div>

    <p v-if="error" class="photo-error" role="alert">{{ error }}</p>

    <div class="photo-grid">
      <div v-for="(img, index) in images" :key="`${img}-${index}`" class="photo-item">
        <img :src="resolveAssetUrl(img)" :alt="`Foto project ${index + 1}`" class="photo-preview" />
        <div class="photo-actions">
          <label class="upload-btn">
            Ganti Foto
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              :disabled="uploading"
              @change="handleFile($event, index)"
            />
          </label>
          <button type="button" class="remove-btn" :disabled="uploading" @click="removeImage(index)">
            Hapus
          </button>
        </div>
      </div>

      <div v-if="canAdd" class="photo-item photo-item--empty">
        <div class="empty-preview">Belum ada foto</div>
        <label class="upload-btn upload-btn--primary">
          {{ uploading ? 'Mengupload...' : '+ Upload Foto' }}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            :disabled="uploading"
            @change="handleFile($event)"
          />
        </label>
      </div>
    </div>

    <div v-if="canAdd" class="url-row">
      <label class="url-field">
        URL Foto / GDrive (opsional)
        <input
          v-model="urlInput"
          type="url"
          placeholder="https://drive.google.com/... atau https://..."
          @keydown.enter.prevent="addByUrl"
        />
      </label>
      <button type="button" class="add-url-btn" :disabled="uploading" @click="addByUrl">
        Tambah URL
      </button>
    </div>
  </div>
</template>

<style scoped>
.photo-uploader {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.photo-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.photo-label {
  font-size: 0.85rem;
  font-weight: 600;
}
.photo-count {
  font-size: 0.78rem;
  opacity: 0.8;
  font-family: monospace;
}
.photo-error {
  margin: 0;
  color: #fca5a5;
  font-size: 0.82rem;
}
.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
  gap: 10px;
}
.photo-item {
  border: 1px solid #475569;
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #0f172a;
}
.photo-item--empty {
  align-items: center;
  justify-content: center;
  min-height: 150px;
}
.photo-preview,
.empty-preview {
  width: 100%;
  height: 100px;
  object-fit: cover;
  border-radius: 6px;
  background: #1e293b;
}
.empty-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: #94a3b8;
}
.photo-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.upload-btn,
.add-url-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  background: #334155;
  color: #fff;
  border: none;
}
.upload-btn input[type='file'] {
  display: none;
}
.upload-btn--primary {
  background: #3b82f6;
  width: 100%;
}
.remove-btn {
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.78rem;
  cursor: pointer;
  background: #7f1d1d;
  color: #fecaca;
  border: none;
}
button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.url-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
}
.url-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.82rem;
  flex: 1;
  min-width: 200px;
}
.url-field input {
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  background: #0f172a;
  color: #fff;
  border: 1px solid #475569;
  border-radius: 6px;
  font-family: inherit;
}
.add-url-btn {
  padding: 9px 14px;
  background: #334155;
}
</style>
