<template>
  <q-page padding class="page-bg flex flex-center">

    <div class="column items-center q-my-xl" style="width: 100%;">

      <div class="text-h2 text-weight-bold text-white q-mb-sm animated-fade-in">
        Bienvenido al Gestor de Redes IP
      </div>

      <div class="text-subtitle1 text-white text-center q-mb-xl animated-fade-in delay-1">
        Herramientas avanzadas para análisis, cálculo y transformación de direcciones IP.
      </div>

      <div class="glass-card animated-fade-in delay-2">
        <div class="column items-center q-pa-lg q-pa-md-xl">

          <q-icon name="public" size="80px" color="white" class="floating-icon q-mb-lg" />

          <div class="text-h5 text-bold text-white q-mb-md">
            ¿Qué deseas hacer hoy?
          </div>

          <div class="row q-col-gutter-lg justify-center full-width">

            <div class="col-12 col-md-4" @click="$router.push('/transformacion')">
              <div class="option-card option-card-hover">
                <q-icon name="sync_alt" size="55px" color="green-4" class="q-mb-md floating-icon" />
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
              <div class="option-card option-card-hover">
                <q-icon name="calculate" size="55px" color="blue-4" class="q-mb-md floating-icon" />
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
              <div class="option-card option-card-hover">
                <q-icon name="tune" size="55px" color="purple-4" class="q-mb-md floating-icon" />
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
import { useRouter } from 'vue-router'; // Importar useRouter para la navegación
const $router = useRouter(); // Inicializar el router
</script>

<style scoped>

/* 🌈 Fondo degradado animado */
.page-bg {
  background: linear-gradient(135deg, #0F2027, #203A43, #2C5364);
  background-size: 300% 300%;
  animation: gradientShift 12s ease infinite;
  min-height: 100vh;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* 🧊 Efecto glassmorphism */
.glass-card {
  width: 95%;
  max-width: 750px;
  border-radius: 25px;
  backdrop-filter: blur(18px);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25);
}

/* 🔮 Tarjetas de opciones */
.option-card {
  /* Se eliminaron los estilos de cursor y transición de la tarjeta padre */
  background: rgba(255, 255, 255, 0.10);
  border-radius: 18px;
  padding: 22px;
  text-align: center;
  border: 1px solid rgba(255,255,255,0.15);
  height: 100%; /* Asegura que todas las tarjetas tengan la misma altura */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  transition: 0.3s ease;
  cursor: pointer;
}

.option-card:hover {
  transform: translateY(-8px) scale(1.03);
  box-shadow: 0px 10px 35px rgba(0, 0, 0, 0.35);
}

/* ⚙️ CONTENEDOR DEL BOTÓN Y BOTÓN REGULAR */
.button-wrapper {
  /* Contenedor para centrar el botón y limitar su tamaño */
  width: 100%;
  display: flex;
  justify-content: center;
}

.btn-regular-width {
  /* Clase para reducir el ancho del botón */
  width: 150px; 
  /* Puedes ajustar este valor (ej: 140px, 60%) si es necesario */
}

/* 🌬 Iconos flotantes suaves */
.floating-icon {
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
  100% { transform: translateY(0px); }
}

/* ✨ Animaciones de entrada */
.animated-fade-in {
  opacity: 0;
  transform: translateY(10px);
  animation: fadeInUp 0.8s ease forwards;
}

.delay-1 { animation-delay: 0.3s; }
.delay-2 { animation-delay: 0.6s; }

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>