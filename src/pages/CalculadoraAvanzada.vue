<template>
  <q-page padding class="page-bg">
    <div class="column items-center q-py-xl">
      <div class="glass-card q-pa-xl" style="max-width: 1100px;">
        <div class="row items-start q-wrap q-gutter-md">

          <div class="col-12">
            <div class="text-h5 text-white q-mb-sm">Calculadora Avanzada — VLSM & CIDR</div>
            <div class="text-subtitle2 text-white-60 q-mb-md">Asigna subredes mediante VLSM según requerimientos de hosts (una asignación greedy). Ingresa la red base y una lista de requerimientos de hosts.</div>
          </div>

          <div class="col-12 col-md-5">
            <q-input v-model="baseNetwork" label="Red base (ej: 10.0.0.0/8)" filled clearable />
            <q-input type="number" v-model.number="defaultPrefix" label="Prefijo por defecto (opcional)" filled class="q-mt-sm" />
            <q-separator class="q-my-md" />
            <div class="text-white q-mb-xs">Requerimientos (hosts) — escribe uno por línea</div>
            <q-input type="textarea" v-model="hostsText" autogrow filled placeholder="Ej: 1000\n200\n50\n10" class="q-mt-sm" />
            <div class="row q-mt-md">
              <q-btn label="Calcular VLSM" color="primary" @click="computeVLSM" />
              <q-btn label="Limpiar" flat class="q-ml-sm" @click="resetAll" />
            </div>
            <div v-if="error" class="text-negative q-mt-md">{{ error }}</div>
          </div>

          <div class="col-12 col-md-7">
            <div v-if="allocation.length">
              <div class="text-white text-subtitle2 q-mb-sm">Asignaciones</div>
              <q-list bordered separator>
                <q-item v-for="(a, idx) in allocation" :key="idx" clickable>
                  <q-item-section>
                    <q-item-label header class="text-bold text-white">{{ a.name || 'Subnet ' + (idx+1) }}</q-item-label>
                    <q-item-label caption>{{ a.cidr }} — Hosts útiles: {{ a.usable_hosts }}</q-item-label>
                    <q-item-label class="text-white q-mt-xs">Rango: {{ a.network }} — {{ a.broadcast }}</q-item-label>
                  </q-item-section>
                  <q-item-section side top class="text-right">
                    <div class="text-caption text-white-60">Necesitaba: {{ a.requested }} hosts</div>
                    <div class="text-caption text-white-60">Máscara: /{{ a.prefix }}</div>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>

            <div v-else class="text-white-60">Aquí aparecerán las subredes asignadas tras ejecutar VLSM.</div>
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
const baseNetwork = ref('10.0.0.0/8');
const defaultPrefix = ref(null);
const hostsText = ref('1000\n200\n50\n10');
const error = ref('');
const allocation = ref([]);

// helpers
const ipv4CidrRegex = /^(\d{1,3}\.){3}\d{1,3}\/([0-9]|[12][0-9]|3[0-2])$/;

const ipToInt = ip => ip.split('.').map(n=>Number(n)).reduce((acc,n)=> (acc<<8)+n,0) >>> 0;
const intToIp = num => [ (num>>>24)&255, (num>>>16)&255, (num>>>8)&255, num&255 ].join('.');
const prefixToMaskInt = p => p===0?0: (0xffffffff << (32-p)) >>> 0;
const usableHostsForPrefix = p => { const t = Math.pow(2, 32 - p); return t >= 2 ? t - 2 : 0; };

function parseBase() {
  if (!ipv4CidrRegex.test(baseNetwork.value)) { error.value = 'Red base inválida (usa formato a.b.c.d/prefijo).'; return null; }
  const [ip,p] = baseNetwork.value.split('/');
  const ipInt = ipToInt(ip);
  const prefix = Number(p);
  return { ipInt, prefix };
}

function smallestPrefixForHosts(hosts) {
  // find smallest prefix such that usableHosts >= hosts
  for (let p=32; p>=0; p--) {
    if (usableHostsForPrefix(p) >= hosts) return p;
  }
  return null;
}

function computeVLSM() {
  error.value = '';
  allocation.value = [];

  const base = parseBase();
  if (!base) return;

  // parse host requirements lines
  const lines = hostsText.value.split('\n').map(l=>l.trim()).filter(Boolean);
  if (!lines.length) { error.value = 'Agrega al menos un requerimiento de hosts.'; return; }

  // prepare list of requirements with original order preserved but sort by descending hosts
  const requests = lines.map((l, idx) => ({ requested: Number(l), name: null, idx }))
                        .filter(r => !isNaN(r.requested) && r.requested > 0)
                        .sort((a,b)=> b.requested - a.requested);

  if (!requests.length) { error.value = 'Revisa los números de hosts (deben ser enteros > 0).'; return; }

  // Allocation algorithm (greedy):
  // Start at base network address aligned to prefix
  let cursor = base.ipInt & prefixToMaskInt(base.prefix);

  for (const req of requests) {
    // determine smallest prefix for requested hosts
    let neededPrefix = smallestPrefixForHosts(req.requested);
    if (neededPrefix === null) { error.value = `No es posible asignar ${req.requested} hosts.`; allocation.value = []; return; }

    // if user provided defaultPrefix, ensure we don't go below it (larger subnets only)
    if (defaultPrefix.value !== null && defaultPrefix.value !== undefined && defaultPrefix.value !== '') {
      const dp = Number(defaultPrefix.value);
      if (!isNaN(dp) && dp >=0 && dp <=32) {
        // prefer the larger (smaller prefix number) between neededPrefix and dp? we will take the min prefix number (bigger block)
        neededPrefix = Math.min(neededPrefix, dp);
      }
    }

    // align cursor to neededPrefix boundary (network address must be multiple of block size)
    const blockSize = Math.pow(2, 32 - neededPrefix);
    const aligned = Math.floor(cursor / blockSize) * blockSize;
    if (aligned < cursor) cursor = aligned + blockSize; // move to next aligned block if needed

    // compute network and broadcast
    const network = cursor;
    const broadcast = (network + blockSize - 1) >>> 0;
    const usable = usableHostsForPrefix(neededPrefix);

    allocation.value.push({
      name: req.name || `Subnet for ${req.requested} hosts`,
      requested: req.requested,
      prefix: neededPrefix,
      cidr: `${intToIp(network)}/${neededPrefix}`,
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      usable_hosts: usable
    });

    // advance cursor
    cursor = (broadcast + 1) >>> 0;

    // check overflow (beyond base network range)
    const baseBroadcast = (base.ipInt & prefixToMaskInt(base.prefix)) + Math.pow(2, 32 - base.prefix) - 1 >>> 0;
    if (cursor - 1 > baseBroadcast) {
      error.value = 'No hay suficiente espacio en la red base para todas las subredes solicitadas.';
      return;
    }
  }

  $q.notify({ type: 'positive', message: 'VLSM calculado correctamente.' });
}

function resetAll() {
  baseNetwork.value = '10.0.0.0/8';
  hostsText.value = '';
  defaultPrefix.value = null;
  allocation.value = [];
  error.value = '';
}
</script>

<style scoped>
.page-bg {
  background: linear-gradient(135deg, #041022, #0b2430);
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
</style>
