<template>
  <q-layout view="lHh Lpr lFf">
    <vue-particles id="tsparticles" :options="particlesOptions" class="particles-bg" />

    <q-header elevated> </q-header>

    <q-page-container class="my-content">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
// 2. IMPORTAMOS LA CONFIGURACIÓN
import { particlesOptions } from 'src/config/particlesOptions.js'
</script>

<style lang="scss">
/* El fondo debe ocupar toda la pantalla y estar atrás (z-index 0) */
.particles-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

/* El contenido (tus botones y textos) debe estar enfrente (z-index 1) */
.q-header,
.q-footer,
.my-content {
  position: relative;
  z-index: 1;
}

/* Un pequeño truco para que el fondo del layout sea transparente
   y deje ver las partículas */
.q-layout {
  background: transparent !important;
}
</style>
