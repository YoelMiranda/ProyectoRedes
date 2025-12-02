<template>
  <q-page class="flex flex-center q-pa-md">

    <div class="glass-card animated-fade-in">

      <div class="row items-center justify-between q-mb-lg">
        <q-btn flat round icon="arrow_back" color="blue-4" @click="$router.push('/')" class="glow-btn-small" />

        <div class="text-center">
          <div class="text-h4 text-weight-bold text-white text-shadow">
            Calculadora <span class="text-blue-4">IP Básica</span>
          </div>
          <div class="text-subtitle2 text-blue-2 q-mt-xs" style="opacity: 0.8">
            Subnetting, rangos y conversión binaria
          </div>
        </div>

        <div style="width: 42px"></div>
      </div>

      <div class="input-section q-mb-xl">
        <div class="text-caption text-blue-3 q-mb-xs text-weight-bold" style="letter-spacing: 1px;">
          DIRECCIÓN IP / CIDR
        </div>

        <q-input
          v-model="input"
          placeholder="Ej: 192.168.1.10/24"
          outlined
          dark
          color="blue-4"
          bg-color="rgba(0,0,0,0.3)"
          class="neon-input text-h6"
          input-class="text-white font-mono"
          @keyup.enter="calculate"
        >
          <template v-slot:prepend>
            <q-icon name="lan" color="blue-4" />
          </template>
          <template v-slot:append v-if="input">
            <q-icon name="close" color="grey-5" class="cursor-pointer" @click="resetAll" />
          </template>
        </q-input>

        <div class="row justify-end q-mt-sm">
          <q-toggle
            v-model="showBinary"
            label="Mostrar Binarios"
            color="blue-5"
            keep-color
            class="text-blue-1"
          />
        </div>
      </div>

      <div class="row justify-center q-mb-xl">
        <q-btn
          label="CALCULAR SUBRED"
          color="blue-6"
          glossy
          rounded
          unelevated
          icon="calculate"
          size="lg"
          class="full-width text-weight-bold shadow-action glow-btn"
          @click="calculate"
        />
      </div>

      <div v-if="error" class="error-box q-pa-md animated-shake q-mb-lg">
        <div class="row items-center">
          <q-icon name="warning" color="red-5" size="md" class="q-mr-md" />
          <div class="text-white">{{ error }}</div>
        </div>
      </div>

      <div v-if="results" class="animated-pop-in">

        <div class="result-grid q-mb-lg">

          <div class="info-card">
            <div class="label text-blue-3">ID DE RED</div>
            <div class="value text-white">{{ results.network.network_address }}</div>
            <q-icon name="hub" class="card-icon" />
          </div>

          <div class="info-card">
            <div class="label text-purple-3">BROADCAST</div>
            <div class="value text-white">{{ results.network.broadcast }}</div>
            <q-icon name="sensors" class="card-icon" />
          </div>

          <div class="info-card">
            <div class="label text-cyan-3">MÁSCARA</div>
            <div class="value text-white">{{ results.network.mask }}</div>
            <div class="sub-value text-grey-5">Wildcard: {{ results.network.wildcard }}</div>
            <q-icon name="grid_4x4" class="card-icon" />
          </div>

          <div class="info-card highlight">
            <div class="label text-white">HOSTS UTILIZABLES</div>
            <div class="value text-white text-h4">{{ results.network.usable_hosts }}</div>
            <div class="sub-value text-blue-1">Total: {{ results.network.total_hosts }}</div>
            <q-icon name="devices" class="card-icon" style="opacity: 0.2; color: white;" />
          </div>
        </div>

        <div class="info-card q-mb-lg full-width-card">
          <div class="row items-center justify-between">
            <div class="col-12 col-md-5">
              <div class="label text-green-4">PRIMER HOST</div>
              <div class="value text-white">{{ results.network.host_min }}</div>
            </div>
            <div class="col-12 col-md-2 text-center gt-sm">
              <q-icon name="arrow_forward" color="grey-6" size="md" />
            </div>
            <div class="col-12 col-md-5 text-right">
              <div class="label text-red-4">ÚLTIMO HOST</div>
              <div class="value text-white">{{ results.network.host_max }}</div>
            </div>
          </div>
        </div>

        <div class="text-center q-mb-lg">
          <q-chip :color="results.general.private ? 'green-9' : 'orange-9'" text-color="white" icon="security">
            IP {{ results.general.private ? 'PRIVADA (Local)' : 'PÚBLICA (Internet)' }}
          </q-chip>
        </div>

        <div v-if="showBinary" class="binary-section">
          <div class="text-caption text-grey-5 q-mb-xs font-mono">BINARY DATA STREAM</div>
          <div class="binary-box">
            <div class="row justify-between">
              <span class="text-blue-3">IP BINARY:</span>
              <span class="text-white">{{ formatBinary(results.binary.v4_binario) }}</span>
            </div>
            <div class="row justify-between q-mt-sm">
              <span class="text-purple-3">MASK BIN :</span>
              <span class="text-white">{{ formatBinary(results.binary.mask_binario) }}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const input = ref('192.168.1.10/24');
const results = ref(null);
const error = ref('');
const showBinary = ref(true);

const ipv4CidrRegex = /^(\d{1,3}\.){3}\d{1,3}\/([0-9]|[12][0-9]|3[0-2])$/;

// Utilidades Lógicas
const ipToInt = (ip) => ip.split('.').map(n=>Number(n)).reduce((acc,n)=> (acc<<8)+n,0) >>> 0;
const intToIp = (num) => [ (num>>>24)&255, (num>>>16)&255, (num>>>8)&255, num&255 ].join('.');
const prefixToMaskInt = (p) => p===0?0: (0xffffffff << (32-p)) >>> 0;
const ipToBin32 = (ipStr) => ipStr.split('.').map(n=>Number(n).toString(2).padStart(8,'0')).join('');

const formatBinary = (binStr) => {
  return binStr ? binStr.match(/.{1,8}/g).join('.') : '';
}

function validateIPv4Octets(ip) {
  const octs = ip.split('.').map(Number);
  return octs.length===4 && octs.every(o=>Number.isInteger(o) && o>=0 && o<=255);
}

function calculate() {
  error.value = '';
  results.value = null;
  const raw = input.value && input.value.trim();

  if (!raw) {
    error.value = 'Introduce una dirección IPv4 con prefijo (ej. 10.0.0.1/24).';
    $q.notify({ type: 'warning', message: 'Input vacío' });
    return;
  }
  if (!ipv4CidrRegex.test(raw)) {
    error.value = 'Formato CIDR inválido. Asegúrate de usar / (ej: /24).';
    $q.notify({ type: 'negative', message: 'Formato incorrecto' });
    return;
  }

  const [ipOnly, prefixStr] = raw.split('/');
  if (!validateIPv4Octets(ipOnly)) {
    error.value = 'Octetos IPv4 fuera de rango (0-255).';
    return;
  }
  const prefix = Number(prefixStr);

  // Cálculos Bitwise (FIX: Agregado >>> 0 para evitar números negativos en IPs altas)
  const ipInt = ipToInt(ipOnly);
  const maskInt = prefixToMaskInt(prefix);
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0;

  const total = Math.pow(2, 32 - prefix) >>> 0;
  const usable = total >= 2 ? total - 2 : 0;

  results.value = {
    general: {
      input: raw,
      version: 'IPv4',
      private: isPrivateIPv4(ipOnly),
    },
    network: {
      cidr: `${intToIp(networkInt)}/${prefix}`,
      network_address: intToIp(networkInt),
      broadcast: intToIp(broadcastInt),
      mask: intToIp(maskInt),
      wildcard: intToIp((~maskInt) >>> 0),
      total_hosts: total.toLocaleString(),
      usable_hosts: usable.toLocaleString(),
      host_min: usable > 0 ? intToIp(networkInt + 1) : 'N/A',
      host_max: usable > 0 ? intToIp(broadcastInt - 1) : 'N/A'
    },
    binary: {
      v4_binario: ipToBin32(intToIp(networkInt)),
      mask_binario: ipToBin32(intToIp(maskInt))
    }
  };
  $q.notify({ type: 'positive', message: 'Cálculo completado.' });
}

function isPrivateIPv4(ip) {
  const [a,b] = ip.split('.').map(Number);
  if (a===10) return true;
  if (a===172 && b>=16 && b<=31) return true;
  if (a===192 && b===168) return true;
  return false;
}

function resetAll() {
  input.value = '';
  results.value = null;
  error.value = '';
}
</script>

<style scoped lang="scss">
/* === GLASS CARD === */
.glass-card {
  width: 100%;
  max-width: 900px;
  background: rgba(13, 22, 40, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(41, 121, 255, 0.5);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.5);
  position: relative;
}

/* === INPUTS === */
.neon-input :deep(.q-field__control) {
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  transition: all 0.3s ease;
}
.neon-input:hover :deep(.q-field__control) {
  border-color: rgba(41, 121, 255, 0.5);
  box-shadow: 0 0 15px rgba(41, 121, 255, 0.2);
}

.glow-btn {
  box-shadow: 0 0 15px rgba(41, 121, 255, 0.4);
  transition: all 0.3s;
}
.glow-btn:hover {
  box-shadow: 0 0 25px rgba(41, 121, 255, 0.7);
  transform: translateY(-2px);
}

.glow-btn-small:hover {
  background: rgba(41, 121, 255, 0.1);
  box-shadow: 0 0 10px rgba(41, 121, 255, 0.4);
}

/* === RESULT GRID === */
.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.info-card {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  position: relative;
  overflow: hidden;
  transition: transform 0.3s;
}

.info-card:hover {
  transform: translateY(-5px);
  border-color: rgba(41, 121, 255, 0.3);
}

.info-card.highlight {
  background: linear-gradient(135deg, rgba(41, 121, 255, 0.2) 0%, rgba(0,0,0,0.3) 100%);
  border: 1px solid rgba(41, 121, 255, 0.4);
}

.full-width-card {
  background: rgba(0, 0, 0, 0.4);
  border-left: 4px solid #448aff;
}

.label {
  font-size: 0.75rem;
  font-weight: bold;
  letter-spacing: 1px;
  margin-bottom: 5px;
}

.value {
  font-family: 'Courier New', monospace;
  font-size: 1.25rem;
  font-weight: bold;
}

.sub-value {
  font-size: 0.8rem;
  margin-top: 5px;
}

.card-icon {
  position: absolute;
  bottom: -10px;
  right: -10px;
  font-size: 80px;
  opacity: 0.05;
  color: white;
}

/* === BINARY SECTION === */
.binary-section {
  margin-top: 20px;
}

.binary-box {
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(41, 121, 255, 0.2);
  border-radius: 8px;
  padding: 15px;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
}

.font-mono {
  font-family: 'Courier New', monospace;
}

.text-shadow {
  text-shadow: 0 0 10px rgba(41, 121, 255, 0.5);
}

/* === ANIMATIONS === */
.animated-shake {
  animation: shake 0.4s ease;
}
.animated-fade-in {
  animation: fadeIn 0.8s ease-out;
}
.animated-pop-in {
  animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes popIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.error-box {
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.4);
  border-radius: 8px;
}
</style>
