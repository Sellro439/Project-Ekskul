<script setup>
import { ref } from 'vue';
import NavbarApp from './components/NavbarApp.vue';
import EkskulView from './views/EkskulView.vue';
import AnggotaView from './views/AnggotaView.vue';
import PrestasiView from './views/PrestasiView.vue';

const activeTab = ref('ekskul');
</script>

<template>
  <div class="min-h-screen bg-slate-100">
    <NavbarApp :active-tab="activeTab" @change-tab="activeTab = $event" />
    <main class="max-w-6xl mx-auto p-6">
      <EkskulView v-if="activeTab === 'ekskul'" />
      <AnggotaView v-else-if="activeTab === 'anggota'" />
      <PrestasiView v-else-if="activeTab === 'prestasi'" />
    </main>
  </div>
</template>