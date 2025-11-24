<template>
  <q-page padding class="page-bg">
    <div class="column items-center q-py-xl">
      <div class="glass-card q-pa-xl">

        <!-- TÍTULO -->
        <div class="text-center q-mb-xl">
          <div class="text-h4 text-weight-bold text-white title-glow">
            Transformación IPv4 ↔ IPv6
          </div>
          <div class="text-subtitle2 text-light text-white">
            Convierte IPv4 a IPv6-mapped, identifica IPv6 y obtiene detalles técnicos.
          </div>
        </div>

        <div class="row items-center q-gutter-xl justify-between">
          
          <!-- FORMULARIO -->
          <div class="col-12 col-md">
            <q-input
              v-model="input"
              label="Introduce IPv4, IPv4/CIDR o IPv6"
              filled
              clearable
              dark
              dense
              class="input-glow"
              @keyup.enter="handleTransform"
            />

            <div class="row q-mt-md q-gutter-sm">
              <q-btn label="Transformar / Validar" color="primary" class="btn-rounded" @click="handleTransform" />
              <q-btn label="Limpiar" color="grey-5" flat class="btn-rounded" @click="resetAll" />
            </div>

            <!-- RESULTADOS -->
            <div v-if="result" class="q-mt-xl fade-in">

              <!-- ERROR BOX -->
              <div v-if="result.error" class="error-box q-pa-md q-mb-lg">
                <div class="text-h6 text-white q-mb-xs">⚠ Error</div>
                <div class="text-white">{{ result.error }}</div>
              </div>

              <q-separator color="white" v-if="!result.error" />

              <div class="q-mt-md" v-if="!result.error">
                <div class="text-caption text-light">Tipo detectado</div>
                <div class="text-subtitle2 text-white text-weight-bold">
                  {{ result.type }}
                </div>
              </div>

              <q-list
                v-if="!result.error"
                class="q-mt-md result-list"
                bordered
                separator
              >
                <q-item v-for="(val,key) in result.details" :key="key">
                  <q-item-section>
                    <q-item-label caption class="text-light">{{ formatKey(key) }}</q-item-label>
                    <q-item-label class="text-white">{{ val }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>
          </div>

          <!-- ICONO FLOTANTE -->
          <div class="col-auto hide-sm">
            <q-icon name="swap_vert" size="135px" class="floating-icon" />
          </div>
        </div>

      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { Address6 } from 'ip-address';

const $q = useQuasar();
const input = ref('');
const result = ref(null);

const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;

const formatKey = k =>
  k.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());

function toIPv6Mapped(ipv4) {
  return `::ffff:${ipv4}`;
}

function validIPv4(ip) {
  if (!ipv4Regex.test(ip)) return false;
  return ip.split('.').every(o => {
    const n = Number(o);
    return n >= 0 && n <= 255;
  });
}

function ipv6MappedToIPv4(ipv6) {
  const regex = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i;
  const match = ipv6.match(regex);
  return match ? match[1] : null;
}

function handleTransform() {
  result.value = null;
  const raw = input.value?.trim();

  if (!raw) {
    $q.notify({ type: 'negative', message: 'Introduce una dirección IPv4 o IPv6.' });
    result.value = { error: "No ingresaste ninguna dirección IP." };
    return;
  }

  // IPv6
  if (raw.includes(':')) {
    try {
      const addr6 = new Address6(raw);

      if (!addr6.isValid()) {
        result.value = {
          error: "La dirección IPv6 es inválida.",
        };
        $q.notify({ type: 'negative', message: 'IPv6 inválida.' });
        return;
      }

      const mapped = ipv6MappedToIPv4(raw);

      result.value = {
        type: "IPv6 válida",
        details: {
          canonical: addr6.correctForm(),
          compressed: addr6.canonicalForm(),
          ipv4_mapped: mapped || "No",
          ipv4_equivalente: mapped || "N/A",
          is_6to4: addr6.is6to4?.(),
          is_teredo: addr6.isTeredo?.(),
        }
      };

      $q.notify({ type: 'positive', message: 'IPv6 válida.' });
      return;

    } catch (e) {
      result.value = { error: "Error procesando IPv6: " + e.message };
      $q.notify({ type: 'negative', message: 'Error procesando IPv6.' });
      return;
    }
  }

  // IPv4
  const ipOnly = raw.split('/')[0];

  if (!validIPv4(ipOnly)) {
    result.value = { error: "La dirección IPv4 es inválida." };
    $q.notify({ type: 'negative', message: 'IPv4 inválida.' });
    return;
  }

  const mapped = toIPv6Mapped(ipOnly);

  const octs = ipOnly.split('.').map(Number);
  const hexPart = ((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0;
  const hexStr = hexPart.toString(16).padStart(8, '0');
  const embedded = `::ffff:${hexStr.slice(0, 4)}:${hexStr.slice(4)}`;

  result.value = {
    type: "IPv4 convertida",
    details: {
      ipv4: ipOnly,
      cidr: raw.includes('/') ? raw.split('/')[1] : "N/A",
      ipv6_mapped: mapped,
      ipv6_embedded: embedded,
    }
  };

  $q.notify({ type: 'positive', message: 'Transformación exitosa.' });
}

function resetAll() {
  input.value = '';
  result.value = null;
}
</script>

<style scoped>
.page-bg {
  background: radial-gradient(circle at top, #103040, #081420 60%, #020710);
  min-height: 100vh;
}

.text-light {
  color: rgba(255, 255, 255, 0.85);
}

.glass-card {
  width: 95%;
  max-width: 1080px;
  border-radius: 22px;
  backdrop-filter: blur(18px);
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 55px rgba(0, 0, 0, 0.55);
}

.error-box {
  background: rgba(255, 80, 90, 0.25);
  border: 1px solid rgba(255, 120, 130, 0.5);
  border-radius: 14px;
  backdrop-filter: blur(6px);
}

.floating-icon {
  color: rgba(255, 255, 255, 0.8);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0% { transform: translateY(0); }
  50% { transform: translateY(-14px); }
  100% { transform: translateY(0); }
}

.title-glow {
  text-shadow: 0px 0px 14px rgba(255, 255, 255, 0.6);
}

.input-glow :deep(.q-field__control) {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.result-list {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
}

.fade-in {
  animation: fade 0.5s ease-out;
}

@keyframes fade {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.btn-rounded {
  border-radius: 12px;
}
</style>
