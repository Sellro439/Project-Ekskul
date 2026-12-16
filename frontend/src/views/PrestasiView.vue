<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';

const prestasiList = ref([]);
const ekskulList = ref([]);
const siswaList = ref([]);
const errorMessage = ref('');
const successMessage = ref('');
const isSubmitting = ref(false);

const form = ref({
  nisn: '',
  id_ekskul: '',
  peringkat: ''
});

const fetchInitialData = async () => {
  errorMessage.value = '';
  try {
    const [resPrestasi, resEkskul, resSiswa] = await Promise.all([
      api.get('/prestasi'),
      api.get('/ekskul'),
      api.get('/master/siswa')
    ]);

    prestasiList.value = resPrestasi.data.data || [];
    ekskulList.value = resEkskul.data.data || [];
    siswaList.value = resSiswa.data.data || [];
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Gagal memuat data prestasi dari server.';
  }
};

const handleSubmit = async () => {
  errorMessage.value = '';
  successMessage.value = '';
  isSubmitting.value = true;

  try {
    await api.post('/prestasi', form.value);
    successMessage.value = 'Prestasi siswa berhasil dicatat!';
    form.value = {
      nisn: '',
      id_ekskul: '',
      peringkat: ''
    };
    await fetchInitialData();
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Gagal menyimpan data prestasi.';
  } finally {
    isSubmitting.value = false;
  }
};

const handleDelete = async (id) => {
  if (!confirm('Yakin ingin menghapus data prestasi ini?')) return;

  errorMessage.value = '';
  successMessage.value = '';
  try {
    await api.delete(`/prestasi/${id}`);
    successMessage.value = 'Data prestasi berhasil dihapus.';
    await fetchInitialData();
  } catch (err) {
    errorMessage.value = err.response?.data?.message || 'Gagal menghapus data prestasi.';
  }
};

onMounted(() => {
  fetchInitialData();
});
</script>

<template>
  <div class="space-y-6">
    <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
      <h2 class="text-xl font-bold text-slate-800">Pencatatan Prestasi Siswa</h2>
      <p class="text-sm text-slate-500 mt-1">
        Catat capaian kejuaraan siswa yang mewakili ekstrakurikuler sekolah.
      </p>
    </div>

    <div
      v-if="errorMessage"
      class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm"
    >
      {{ errorMessage }}
    </div>
    <div
      v-if="successMessage"
      class="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm"
    >
      {{ successMessage }}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Form Input -->
      <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
        <h3 class="text-base font-bold text-slate-800 mb-4">Tambah Prestasi</h3>
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-600 uppercase mb-1">Siswa</label>
            <select
              v-model="form.nisn"
              required
              class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            >
              <option value="" disabled>-- Pilih Siswa --</option>
              <option v-for="s in siswaList" :key="s.nisn" :value="s.nisn">
                {{ s.nisn }} - {{ s.nama_lengkap }} ({{ s.kelas }})
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-600 uppercase mb-1">Ekstrakurikuler</label>
            <select
              v-model="form.id_ekskul"
              required
              class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            >
              <option value="" disabled>-- Pilih Ekskul --</option>
              <option v-for="ek in ekskulList" :key="ek.id_ekskul" :value="ek.id_ekskul">
                {{ ek.nama_ekskul }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-600 uppercase mb-1">Peringkat / Prestasi</label>
            <input
              v-model="form.peringkat"
              type="text"
              required
              placeholder="Contoh: Juara 1 LKS Web Technologies"
              class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-800"
            />
          </div>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer"
          >
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan Prestasi' }}
          </button>
        </form>
      </div>

      <!-- Tabel Prestasi -->
      <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
              <th class="py-3.5 px-4">No</th>
              <th class="py-3.5 px-4">Siswa</th>
              <th class="py-3.5 px-4">Ekstrakurikuler</th>
              <th class="py-3.5 px-4">Peringkat</th>
              <th class="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 text-sm">
            <tr v-for="(item, index) in prestasiList" :key="item.id_prestasi" class="hover:bg-slate-50">
              <td class="py-3.5 px-4 text-slate-500">{{ index + 1 }}</td>
              <td class="py-3.5 px-4">
                <div class="font-bold text-slate-800">{{ item.nama_lengkap }}</div>
                <div class="text-xs text-slate-400">NISN: {{ item.nisn }} • {{ item.kelas }}</div>
              </td>
              <td class="py-3.5 px-4 text-slate-700">{{ item.nama_ekskul }}</td>
              <td class="py-3.5 px-4">
                <span class="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {{ item.peringkat }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-center">
                <button
                  @click="handleDelete(item.id_prestasi)"
                  class="bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-3 py-1.5 rounded text-xs transition cursor-pointer"
                >
                  Hapus
                </button>
              </td>
            </tr>
            <tr v-if="prestasiList.length === 0">
              <td colspan="5" class="py-8 text-center text-slate-400">
                Belum ada data prestasi tersimpan.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>