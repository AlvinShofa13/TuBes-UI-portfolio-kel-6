<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getMembers, updateMember } from '@/api/members';
import { uploadFile, resolveAssetUrl } from '@/api/client';
import { buildMemberContactLinks } from '@/utils/memberContacts';

const members = ref([]);
const loading = ref(true);
const errorMsg = ref('');
const uploadingOwner = ref(null);

const toast = reactive({ show: false, type: 'success', message: '' });

function memberContactLinks(member) {
  return buildMemberContactLinks(member).filter((link) => link.url);
}

function showToast(message, type = 'success') {
  toast.type = type;
  toast.message = message;
  toast.show = true;
}

async function loadMembers() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const data = await getMembers();
    members.value = Array.isArray(data) ? data : [];
  } catch (err) {
    errorMsg.value = err.message || 'Gagal memuat daftar anggota';
  } finally {
    loading.value = false;
  }
}

async function handlePhotoChange(member, event) {
  const file = event.target.files?.[0];
  if (!file) return;

  uploadingOwner.value = member.slug || member.id;
  try {
    const uploaded = await uploadFile(file);
    const updated = await updateMember(member.slug || member.id, { photo: uploaded.url });
    const targetKey = member.slug || member.id;
    members.value = members.value.map((item) =>
      (item.slug || item.id) === targetKey
        ? { ...item, ...(updated || {}), photo: updated?.photo || uploaded.url }
        : item
    );
    showToast(`Foto ${member.name} berhasil diperbarui.`);
  } catch (err) {
    showToast(err.message || 'Gagal mengupload foto anggota', 'error');
  } finally {
    uploadingOwner.value = null;
    event.target.value = '';
  }
}

onMounted(loadMembers);
</script>

<template>
  <section class="admin-members">
    <div class="header">
      <div>
        <h1>Daftar Anggota</h1>
        <p class="subtitle">Upload atau ganti foto profil setiap anggota dari halaman ini.</p>
      </div>
      <RouterLink class="btn-secondary" :to="{ name: 'admin-projects' }">← Kembali ke Project</RouterLink>
    </div>

    <p v-if="loading" class="state">Memuat anggota...</p>
    <div v-else-if="errorMsg" class="state error" role="alert">
      <span>{{ errorMsg }}</span>
      <button type="button" class="btn-retry" @click="loadMembers">Coba Lagi</button>
    </div>
    <p v-else-if="!members.length" class="state">Belum ada anggota.</p>

    <div v-else class="member-grid">
      <article v-for="member in members" :key="member.slug || member.id" class="member-card">
        <div class="avatar-box">
          <span class="initials">{{ member.initials || member.name?.slice(0, 2) }}</span>
          <img
            v-if="member.photo"
            :src="resolveAssetUrl(member.photo)"
            :alt="member.name"
            class="avatar-img"
          />
        </div>
        <div class="member-info">
          <h2>{{ member.name }}</h2>
          <p class="nim">NIM {{ member.nim }}</p>
          <p class="headline">{{ member.headline || member.description }}</p>
          <div class="member-links">
            <a
              v-for="link in memberContactLinks(member)"
              :key="link.key"
              :href="link.url"
              :target="link.key === 'email' ? undefined : '_blank'"
              :rel="link.key === 'email' ? undefined : 'noreferrer'"
              class="member-link"
            >
              {{ link.label }}
            </a>
          </div>
        </div>
        <label class="upload-btn" :class="{ disabled: uploadingOwner === (member.slug || member.id) }">
          {{ uploadingOwner === (member.slug || member.id) ? 'Mengupload...' : 'Upload Foto' }}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            :disabled="uploadingOwner !== null"
            @change="handlePhotoChange(member, $event)"
          />
        </label>
      </article>
    </div>

    <BaseToast
      :show="toast.show"
      :type="toast.type"
      :message="toast.message"
      @close="toast.show = false"
    />
  </section>
</template>

<style scoped>
.admin-members {
  max-width: none;
  width: 100%;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}
.header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.subtitle {
  margin: 6px 0 0;
  font-size: 0.85rem;
  color: #94a3b8;
}
.btn-secondary {
  padding: 8px 14px;
  background: #334155;
  color: #fff;
  text-decoration: none;
  border-radius: 6px;
  font-size: 0.85rem;
  white-space: nowrap;
}
.state {
  padding: 18px;
  border-radius: 8px;
  background: #1e293b;
  color: #cbd5e1;
}
.state.error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  color: #fca5a5;
}
.btn-retry {
  padding: 6px 12px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.member-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
  gap: 16px;
}
.member-card {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.avatar-box {
  width: 96px;
  height: 112px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  border: 1px solid #475569;
}
.initials {
  font-size: 1.5rem;
  font-weight: 700;
  color: #cbd5e1;
}
.avatar-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.member-info {
  flex: 1;
}
.member-info h2 {
  margin: 0;
  font-size: 1.05rem;
}
.nim {
  margin: 4px 0 0;
  font-size: 0.78rem;
  color: #38bdf8;
  font-family: monospace;
}
.headline {
  margin: 6px 0 0;
  font-size: 0.82rem;
  color: #94a3b8;
  line-height: 1.45;
}
.member-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.member-link {
  display: inline-block;
  font-size: 0.76rem;
  color: #38bdf8;
  text-decoration: none;
}
.member-link:hover {
  text-decoration: underline;
}
.upload-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  background: #3b82f6;
  color: #fff;
  border-radius: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.upload-btn.disabled {
  opacity: 0.65;
  cursor: wait;
}
.upload-btn input[type='file'] {
  display: none;
}
@media (max-width: 480px) {
  .header h1 {
    font-size: 1.25rem;
  }
  .member-grid {
    grid-template-columns: 1fr;
  }
}
</style>
