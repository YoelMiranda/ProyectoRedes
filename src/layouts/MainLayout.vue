<template>
  <q-layout view="lHh Lpr lFf">
    <div class="particles-container">
      <vue-particles id="tsparticles" :options="particlesOptions" />
    </div>

    <q-page-container class="content-layer">
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { particlesOptions } from 'src/config/particlesOptions.js'
</script>

<style>
/* === ESTILOS DEL LAYOUT === */

/* 1. El contenedor de partículas se pega al fondo */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  z-index: 0; /* Piso bajo */
  overflow: hidden;
}

/* 2. El contenido (botones, textos) va encima */
.content-layer {
  position: relative;
  z-index: 2; /* Piso alto */

  /* TRUCO DE MAGIA: */
  /* "pointer-events: none" hace que los clics atraviesen las partes vacías del layout */
  pointer-events: none;
}

/* 3. PERO... reactivamos el clic para los botones y tarjetas */
/* El selector "> *" significa "todos los hijos directos" */
.content-layer > * {
  pointer-events: auto;
}

/* 4. Aseguramos que el layout no tenga fondo blanco por defecto */
.q-layout,
.q-page-container {
  background: transparent !important;
}
</style>
