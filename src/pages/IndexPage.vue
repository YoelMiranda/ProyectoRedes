<template>
  <q-page class="flex flex-center bg-transparent q-pa-md">
    <div class="column items-center q-my-xl full-width" style="max-width: 1200px">
      <div
        class="column items-center animated-fade-in text-shadow"
        style="z-index: 2; margin-top: -50px"
      >
        <div
          class="text-h6 text-weight-bold text-white text-uppercase q-mb-xs"
          style="letter-spacing: 1px; opacity: 0.9"
        >
          Bienvenido al
        </div>
        <h1
          class="text-weight-bolder text-white text-center q-my-none title-responsive"
          style="line-height: 1; letter-spacing: -2px"
        >
          Gestor de Redes IP
        </h1>
        <div
          class="text-subtitle1 text-white text-center q-mt-md"
          style="max-width: 600px; opacity: 0.8"
        >
          Herramientas avanzadas para análisis, cálculo y transformación de direcciones IP.
        </div>
      </div>

      <div class="glowing-separator q-mt-lg q-mb-lg animated-fade-in delay-1"></div>

      <div
        class="row items-center justify-center animated-fade-in delay-1 full-width"
        style="margin-top: 0px; margin-bottom: 20px"
      >
        <q-icon name="hub" size="50px" color="cyan-4" class="side-floating-icon q-mr-md" />

        <div class="text-h4 text-weight-bold text-white text-shadow text-center">
          ¿Qué deseas hacer hoy?
        </div>

        <q-icon name="hub" size="50px" color="cyan-4" class="side-floating-icon q-ml-md" />
      </div>

      <div
        class="row q-col-gutter-xl justify-center full-width animated-fade-in delay-2 cards-container"
      >
        <div class="col-12 col-md-4">
          <div class="glass-option-card text-center" @click="$router.push('/transformacion')">
            <div class="absolute-icon-wrapper">
              <q-icon name="sync_alt" size="70px" color="green-4" class="glow-icon" />
            </div>
            <div class="q-mt-xl q-pt-sm items-center column full-height justify-between">
              <div class="text-h5 text-weight-bold text-white q-my-lg">Transformación</div>
              <q-btn
                label="IPv4 → IPv6"
                color="green-5"
                glossy
                rounded
                unelevated
                class="full-width q-py-sm text-weight-bold"
                size="lg"
              />
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="glass-option-card text-center" @click="$router.push('/calculadora-basica')">
            <div class="absolute-icon-wrapper">
              <q-icon name="calculate" size="70px" color="blue-4" class="glow-icon" />
            </div>
            <div class="q-mt-xl q-pt-sm items-center column full-height justify-between">
              <div class="text-h5 text-weight-bold text-white q-my-lg">Calc. Básica</div>
              <q-btn
                label="Básica"
                color="blue-5"
                glossy
                rounded
                unelevated
                class="full-width q-py-sm text-weight-bold"
                size="lg"
              />
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div class="glass-option-card text-center" @click="$router.push('/calculadora-avanzada')">
            <div class="absolute-icon-wrapper">
              <q-icon
                name="settings_input_component"
                size="70px"
                color="purple-4"
                class="glow-icon"
              />
            </div>
            <div class="q-mt-xl q-pt-sm items-center column full-height justify-between">
              <div class="text-h5 text-weight-bold text-white q-my-lg">Calc. Avanzada</div>
              <q-btn
                label="Avanzada"
                color="purple-5"
                glossy
                rounded
                unelevated
                class="full-width q-py-sm text-weight-bold"
                size="lg"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="glowing-separator q-mt-xl animated-fade-in delay-2"></div>
    </div>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
const $router = useRouter()
</script>

<style scoped lang="scss">
/* ============ NUEVO ESTILO PARA EL SEPARADOR BRILLANTE ============ */
.glowing-separator {
  width: 90%; /* No ocupa todo el ancho para que se vea mejor el efecto */
  height: 3px; /* Grosor de la línea */
  /* Degradado radial para que el centro sea intenso y los bordes transparentes */
  background: radial-gradient(
    ellipse at center,
    rgba(0, 255, 255, 0.8) 0%,
    rgba(0, 255, 255, 0) 70%
  );
  /* Sombra para el resplandor */
  filter: drop-shadow(0 0 15px rgba(0, 255, 255, 0.6));
  border-radius: 50%; /* Bordes redondeados suaves */
  opacity: 0.9;
}

/* ============ ESTILOS GENERALES ============ */
.text-shadow {
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.6);
}

.title-responsive {
  font-size: 3rem;
  @media (min-width: 600px) {
    font-size: 4.5rem;
  }
}

.cards-container {
  width: 100%;
  margin-top: 0px;
}

/* ============ TARJETA "GLASS" ============ */
.glass-option-card {
  position: relative;
  overflow: visible;
  background: rgba(13, 22, 40, 0.7);
  backdrop-filter: blur(12px);
  border: 2px solid rgba(0, 255, 255, 0.15);
  border-radius: 24px;
  padding: 30px 25px;
  height: 100%;
  min-height: 320px; /* Altura mínima para uniformidad */
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.5);
}

.glass-option-card:hover {
  transform: translateY(-15px) scale(1.02);
  border-color: rgba(0, 255, 255, 0.5);
  box-shadow:
    0 20px 40px -10px rgba(0, 0, 0, 0.7),
    0 0 20px rgba(0, 255, 255, 0.2) inset;
  background: rgba(13, 22, 40, 0.85);
}

/* ============ ICONO FLOTANTE ============ */
.absolute-icon-wrapper {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(-50%, -50%);
  background: radial-gradient(circle, rgba(13, 22, 40, 1) 0%, rgba(13, 22, 40, 0) 70%);
  border-radius: 50%;
  padding: 10px;
  z-index: 10;
}

.glow-icon {
  filter: drop-shadow(0 0 12px currentColor);
  transition: transform 0.4s ease;
}

.glass-option-card:hover .glow-icon {
  transform: scale(1.15) rotate(5deg);
  filter: drop-shadow(0 0 20px currentColor);
}

/* ============ ANIMACIONES ============ */
.side-floating-icon {
  animation: floatSide 4s ease-in-out infinite;
  filter: drop-shadow(0 0 10px rgba(0, 255, 255, 0.6));
}

@keyframes floatSide {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
}

.animated-fade-in {
  opacity: 0;
  transform: translateY(30px);
  animation: fadeInUp 0.8s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
}
.delay-1 {
  animation-delay: 0.2s;
}
.delay-2 {
  animation-delay: 0.4s;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
