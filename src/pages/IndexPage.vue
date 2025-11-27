<template>
  <q-page class="flex flex-center bg-transparent">
    <div class="column items-center q-my-xl" style="width: 100%">
      <div class="text-h2 text-weight-bold text-white q-mb-sm animated-fade-in text-shadow">
        Bienvenido al Gestor de Redes IP
      </div>

      <div
        class="text-subtitle1 text-white text-center q-mb-xl animated-fade-in delay-1 text-shadow"
      >
        Herramientas avanzadas para análisis, cálculo y transformación de direcciones IP.
      </div>

      <div class="glass-card animated-fade-in delay-2">
        <div class="column items-center q-pa-lg q-pa-md-xl">
          <q-icon name="hub" size="80px" color="cyan-4" class="floating-icon q-mb-lg" />

          <div class="text-h5 text-bold text-white q-mb-md">¿Qué deseas hacer hoy?</div>

          <div class="row q-col-gutter-lg justify-center full-width">
            <div class="col-12 col-md-4" @click="$router.push('/transformacion')">
              <div class="option-card">
                <q-icon name="sync_alt" size="55px" color="green-4" class="q-mb-md" />
                <div class="text-white text-subtitle1 text-bold q-mb-sm">Transformación</div>
                <div class="button-wrapper">
                  <q-btn
                    label="IPv4 → IPv6"
                    color="green"
                    glossy
                    rounded
                    unelevated
                    class="btn-regular-width"
                  />
                </div>
              </div>
            </div>

            <div class="col-12 col-md-4" @click="$router.push('/calculadora-basica')">
              <div class="option-card">
                <q-icon name="calculate" size="55px" color="blue-4" class="q-mb-md" />
                <div class="text-white text-subtitle1 text-bold q-mb-sm">Calculadora</div>
                <div class="button-wrapper">
                  <q-btn
                    label="Básica"
                    color="blue"
                    glossy
                    rounded
                    unelevated
                    class="btn-regular-width"
                  />
                </div>
              </div>
            </div>

            <div class="col-12 col-md-4" @click="$router.push('/calculadora-avanzada')">
              <div class="option-card">
                <q-icon
                  name="settings_input_component"
                  size="55px"
                  color="purple-4"
                  class="q-mb-md"
                />
                <div class="text-white text-subtitle1 text-bold q-mb-sm">Calculadora</div>
                <div class="button-wrapper">
                  <q-btn
                    label="Avanzada"
                    color="purple"
                    glossy
                    rounded
                    unelevated
                    class="btn-regular-width"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
const $router = useRouter()
</script>

<style scoped>
/* 🌑 Eliminé el .page-bg viejo. Ahora confiamos en el MainLayout */

/* Sombra para el texto (Mejora lectura sobre partículas) */
.text-shadow {
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

/* 🧊 Efecto glassmorphism TECH (Más oscuro) */
.glass-card {
  width: 95%;
  max-width: 750px;
  border-radius: 25px;
  /* Fondo negro semitransparente en lugar de blanco */
  background: rgba(13, 22, 40, 0.6);
  backdrop-filter: blur(10px);
  /* Borde sutil cian para efecto neón */
  border: 1px solid rgba(0, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

/* 🔮 Tarjetas de opciones */
.option-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 18px;
  padding: 22px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.05);
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  transition: 0.3s ease;
  cursor: pointer;
}

.option-card:hover {
  transform: translateY(-5px);
  /* Resplandor al pasar el mouse */
  background: rgba(255, 255, 255, 0.1);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.2);
  border-color: rgba(0, 255, 255, 0.3);
}

/* ⚙️ Botones */
.button-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
}

.btn-regular-width {
  width: 100%;
}

/* 🌬 Icono flotante principal */
.floating-icon {
  animation: float 4s ease-in-out infinite;
  filter: drop-shadow(0 0 10px rgba(0, 255, 255, 0.5)); /* Brillo neon */
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

/* ✨ Animaciones de entrada */
.animated-fade-in {
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.8s ease forwards;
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
