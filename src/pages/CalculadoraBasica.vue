<template>
  <q-page padding class="page-bg">
    <div class="column items-center q-py-xl">
      <div class="glass-card q-pa-xl" style="max-width: 880px;">
        <div class="text-h5 text-white q-mb-md">Calculadora IP — Básica</div>
        <div class="text-subtitle2 text-white-60 q-mb-lg">Introduce una IPv4 con /prefijo para calcular subred, broadcast, máscara, hosts y binarios.</div>

        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-6">
            <q-input v-model="input" label="IPv4 o CIDR (ej. 192.168.1.10/24)" filled @keyup.enter="calculate" clearable />
            <q-toggle v-model="showBinary" label="Mostrar binarios" class="q-mt-sm" />
            <div class="row q-mt-md">
              <q-btn label="Calcular" color="primary" @click="calculate" />
              <q-btn label="Limpiar" flat color="grey-5" class="q-ml-sm" @click="resetAll" />
            </div>
          </div>

          <div class="col-12 col-md-6">
            <div v-if="error" class="text-negative q-mb-md">{{ error }}</div>

            <div v-if="results" class="q-mb-md">
              <q-list bordered separator>
                <q-item v-for="(v,k) in results.general" :key="k">
                  <q-item-section>
                    <q-item-label caption>{{ formatKey(k) }}</q-item-label>
                    <q-item-label class="text-white">{{ v }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>

              <q-separator spaced />

              <q-list bordered separator class="q-mt-md">
                <q-item v-for="(v,k) in results.network" :key="k">
                  <q-item-section>
                    <q-item-label caption>{{ formatKey(k) }}</q-item-label>
                    <q-item-label class="text-white">{{ v }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>

              <div v-if="showBinary" class="q-mt-md">
                <q-separator />
                <div class="q-mt-md text-white text-caption">Binary (Network / Mask)</div>
                <pre class="binary-box">{{ results.binary.v4_binario }} / {{ results.binary.mask_binario }}</pre>
              </div>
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

const ipToInt = (ip) => ip.split('.').map(n=>Number(n)).reduce((acc,n)=> (acc<<8)+n,0) >>> 0;
const intToIp = (num) => [ (num>>>24)&255, (num>>>16)&255, (num>>>8)&255, num&255 ].join('.');
const prefixToMaskInt = (p) => p===0?0: (0xffffffff << (32-p)) >>> 0;
const ipToBin32 = (ipStr) => ipStr.split('.').map(n=>Number(n).toString(2).padStart(8,'0')).join('');

const formatKey = (k) => k.replace(/_/g,' ').replace(/\b\w/g,ch=>ch.toUpperCase());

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
    return;
  }
  if (!ipv4CidrRegex.test(raw)) { error.value = 'Formato CIDR inválido.'; return; }

  const [ipOnly, prefixStr] = raw.split('/');
  if (!validateIPv4Octets(ipOnly)) { error.value = 'Octetos IPv4 fuera de rango.'; return; }
  const prefix = Number(prefixStr);

  const ipInt = ipToInt(ipOnly);
  const maskInt = prefixToMaskInt(prefix);
  const networkInt = ipInt & maskInt;
  const broadcastInt = networkInt | (~maskInt >>> 0);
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
      total_hosts: String(total),
      usable_hosts: String(usable),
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

<style scoped>
.page-bg {
  background: linear-gradient(135deg, #071426, #0b2b3a);
  min-height: 100vh;
  padding-bottom: 40px;
}
.glass-card {
  border-radius: 16px;
  backdrop-filter: blur(10px);
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
  color: #fff;
}
.binary-box {
  background: rgba(0,0,0,0.25);
  padding: 12px;
  border-radius: 8px;
  color: #dbeafe;
  overflow-x: auto;
}
</style>
