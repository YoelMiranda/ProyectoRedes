<template>
  <q-page class="flex flex-center q-pa-md">
    <div class="glass-card animated-fade-in" style="max-width: 1200px; width: 100%">

      <div class="row items-center justify-between q-mb-xl">
        <q-btn flat round icon="arrow_back" color="purple-4" @click="$router.push('/')" class="glow-btn-small" />
        <div class="text-center">
          <h2 class="text-h4 text-weight-bold text-white text-shadow q-my-none">
            Calculadora <span class="text-purple-4">VLSM Avanzada</span>
          </h2>
          <div class="text-subtitle2 text-purple-2 q-mt-xs" style="opacity: 0.8">
            Asignación eficiente de subredes (Algoritmo Greedy)
          </div>
        </div>
        <div style="width: 42px"></div>
      </div>

      <div class="row q-col-gutter-xl">

        <div class="col-12 col-md-4">
          <div class="input-panel q-pa-md">
            <div class="text-caption text-purple-3 text-weight-bold q-mb-md" style="letter-spacing: 1px">
              CONFIGURACIÓN DE RED
            </div>

            <q-input
              v-model="baseNetwork"
              placeholder="Ej: 192.168.0.0/24"
              label="Red Base (CIDR)"
              label-color="purple-3"
              outlined
              dark
              color="purple-4"
              bg-color="rgba(0,0,0,0.3)"
              class="neon-input q-mb-md"
              input-class="text-white font-mono"
            >
              <template v-slot:prepend><q-icon name="hub" color="purple-4" /></template>
            </q-input>

            <q-input
              type="number"
              v-model.number="defaultPrefix"
              placeholder="Opcional (Ej: 30)"
              label="Prefijo Límite (Máx)"
              label-color="purple-3"
              outlined
              dark
              color="purple-4"
              bg-color="rgba(0,0,0,0.3)"
              class="neon-input q-mb-lg"
              input-class="text-white font-mono"
            >
              <template v-slot:prepend><q-icon name="vertical_align_bottom" color="purple-4" /></template>
            </q-input>

            <q-separator class="q-my-md separator-glow" />

            <div class="text-caption text-purple-3 text-weight-bold q-mb-sm" style="letter-spacing: 1px">
              LISTA DE HOSTS REQUERIDOS
            </div>
            <div class="text-caption text-grey-5 q-mb-sm">Escribe un número por línea:</div>

            <q-input
              type="textarea"
              v-model="hostsText"
              autogrow
              outlined
              dark
              color="purple-4"
              bg-color="rgba(0,0,0,0.3)"
              class="neon-input text-area-glow"
              input-class="text-white font-mono"
              rows="6"
            />

            <div class="row q-mt-xl q-gutter-md">
              <q-btn
                label="CALCULAR"
                color="purple-6"
                glossy
                rounded
                unelevated
                icon="memory"
                class="col glow-btn text-weight-bold"
                @click="computeVLSM"
              />
              <q-btn
                round
                color="grey-9"
                text-color="purple-3"
                icon="restart_alt"
                class="glow-btn-small"
                @click="resetAll"
              >
                <q-tooltip class="bg-purple-9">Reiniciar</q-tooltip>
              </q-btn>
            </div>

            <div v-if="error" class="error-box q-pa-sm q-mt-md animated-shake">
              <div class="row items-center justify-center text-red-3">
                <q-icon name="warning" class="q-mr-xs" />
                {{ error }}
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-8">

          <div v-if="!allocation.length" class="flex flex-center full-height column text-grey-6" style="min-height: 400px; border: 3.5px dashed rgba(156, 39, 176, 0.35); border-radius: 12px;">
            <q-icon name="manage_search" size="80px" color="purple-9" style="opacity: 0.5" />
            <div class="text-h6 q-mt-md">Esperando datos...</div>
            <div class="text-caption">Ingresa los hosts y presiona Calcular</div>
          </div>

          <div v-else class="animated-pop-in">
            <div class="row items-center justify-between q-mb-md">
              <div class="text-subtitle1 text-white">
                Subredes Generadas: <span class="text-purple-4 text-weight-bold">{{ allocation.length }}</span>
              </div>
              <div class="text-caption text-grey-5">
                <q-icon name="info" /> Click en una IP para copiar
              </div>
            </div>

            <div class="scroll-container custom-scroll">

              <div
                v-for="(subnet, idx) in allocation"
                :key="idx"
                class="subnet-card q-mb-md"
              >
                <div class="row items-center">
                  <div class="col-auto q-mr-md text-center" style="min-width: 50px">
                    <div class="text-caption text-purple-3 text-uppercase">Subred</div>
                    <div class="text-h4 text-weight-bold text-white shadow-text">{{ idx + 1 }}</div>
                  </div>

                  <div class="col">
                    <div class="row justify-between items-center q-mb-xs">
                      <div class="text-h6 text-cyan-3 font-mono cursor-pointer copy-hover" @click="copyToClipboard(subnet.cidr)">
                        {{ subnet.cidr }}
                        <q-tooltip class="bg-cyan-9">Copiar CIDR</q-tooltip>
                      </div>
                      <q-badge :color="getEfficiencyColor(subnet)" class="shadow-box">
                        /{{ subnet.prefix }}
                      </q-badge>
                    </div>

                    <div class="row q-col-gutter-x-md text-caption font-mono">
                      <div class="col-auto text-grey-4">
                        <span class="text-purple-3">RED:</span>
                        <span class="copy-text" @click="copyToClipboard(subnet.network)">{{ subnet.network }}</span>
                      </div>
                      <div class="col-auto text-grey-4">
                        <span class="text-purple-3">BROADCAST:</span>
                        <span class="copy-text" @click="copyToClipboard(subnet.broadcast)">{{ subnet.broadcast }}</span>
                      </div>
                    </div>

                    <div class="q-mt-sm row items-center no-wrap">
                      <div class="col text-caption text-grey-5 q-mr-sm">
                        Hosts: <span class="text-white">{{ subnet.requested }}</span> solicitados / <span class="text-green-4">{{ subnet.usable_hosts }}</span> útiles
                      </div>
                    </div>
                     <q-linear-progress
                      :value="subnet.requested / subnet.usable_hosts"
                      color="purple-5"
                      track-color="purple-10"
                      rounded
                      class="q-mt-xs glow-bar"
                    />
                  </div>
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
import { ref } from 'vue';
import { useQuasar } from 'quasar';

const $q = useQuasar();
const baseNetwork = ref('192.168.1.0/24');
const defaultPrefix = ref(null);
const hostsText = ref('50\n20\n10\n2');
const error = ref('');
const allocation = ref([]);

// helpers de red
const ipv4CidrRegex = /^(\d{1,3}\.){3}\d{1,3}\/([0-9]|[12][0-9]|3[0-2])$/;
const ipToInt = ip => ip.split('.').map(n=>Number(n)).reduce((acc,n)=> (acc<<8)+n,0) >>> 0;
const intToIp = num => [ (num>>>24)&255, (num>>>16)&255, (num>>>8)&255, num&255 ].join('.');
const prefixToMaskInt = p => p===0?0: (0xffffffff << (32-p)) >>> 0;
const usableHostsForPrefix = p => { const t = Math.pow(2, 32 - p); return t >= 2 ? t - 2 : 0; };

function parseBase() {
  if (!ipv4CidrRegex.test(baseNetwork.value)) { error.value = 'Red base inválida. Formato: x.x.x.x/prefijo'; return null; }
  const [ip,p] = baseNetwork.value.split('/');
  const ipInt = ipToInt(ip);
  const prefix = Number(p);
  return { ipInt, prefix };
}

function smallestPrefixForHosts(hosts) {
  for (let p=32; p>=0; p--) {
    if (usableHostsForPrefix(p) >= hosts) return p;
  }
  return null;
}

function getEfficiencyColor(subnet) {
    const ratio = subnet.requested / subnet.usable_hosts;
    if (ratio > 0.8) return 'green-5'; // Muy eficiente
    if (ratio > 0.5) return 'orange-5'; // Normal
    return 'red-5'; // Mucho desperdicio
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
  $q.notify({ type: 'info', message: 'Copiado: ' + text, timeout: 500, color: 'purple-9', position: 'top' });
}

function computeVLSM() {
  error.value = '';
  allocation.value = [];

  const base = parseBase();
  if (!base) return;

  const lines = hostsText.value.split('\n').map(l=>l.trim()).filter(Boolean);
  if (!lines.length) { error.value = 'Ingresa al menos un requerimiento de hosts.'; return; }

  // Ordenar requerimientos de mayor a menor (Algoritmo Greedy)
  const requests = lines.map((l, idx) => ({ requested: Number(l), idx }))
                        .filter(r => !isNaN(r.requested) && r.requested > 0)
                        .sort((a,b)=> b.requested - a.requested);

  if (!requests.length) { error.value = 'Revisa los números (deben ser mayores a 0).'; return; }

  let cursor = base.ipInt & prefixToMaskInt(base.prefix);
  const baseBroadcast = (cursor + Math.pow(2, 32 - base.prefix) - 1) >>> 0;

  for (const req of requests) {
    let neededPrefix = smallestPrefixForHosts(req.requested);
    if (neededPrefix === null) { error.value = `Imposible asignar ${req.requested} hosts.`; allocation.value = []; return; }

    if (defaultPrefix.value) {
      const dp = Number(defaultPrefix.value);
      if (!isNaN(dp) && dp >= 0 && dp <= 32) {
        neededPrefix = Math.min(neededPrefix, dp);
      }
    }

    // Alinear cursor al bloque
    const blockSize = Math.pow(2, 32 - neededPrefix);
    const aligned = Math.floor(cursor / blockSize) * blockSize;
    if (aligned < cursor) cursor = aligned + blockSize;

    const network = cursor;
    const broadcast = (network + blockSize - 1) >>> 0;

    // Verificar desbordamiento
    if (broadcast > baseBroadcast) {
      error.value = 'Espacio insuficiente en la red base para todos los hosts.';
      return;
    }

    allocation.value.push({
      requested: req.requested,
      prefix: neededPrefix,
      cidr: `${intToIp(network)}/${neededPrefix}`,
      network: intToIp(network),
      broadcast: intToIp(broadcast),
      usable_hosts: usableHostsForPrefix(neededPrefix)
    });

    cursor = (broadcast + 1) >>> 0;
  }
  $q.notify({ type: 'positive', message: 'Cálculo VLSM Exitoso', color: 'purple-5' });
}

function resetAll() {
  baseNetwork.value = '';
  hostsText.value = '';
  defaultPrefix.value = null;
  allocation.value = [];
  error.value = '';
}
</script>

<style scoped lang="scss">
/* === ESTILO BASE DE LA TARJETA PRINCIPAL === */
/* === TARJETA SUPER BRILLANTE === */
.glass-card {
  background: rgba(13, 22, 40, 0.9);
  backdrop-filter: blur(15px);

  /* Borde más claro y casi sólido para que defina la forma */
  border: 2px solid rgba(224, 64, 251, 0.5);

  border-radius: 20px;
  padding: 40px;

  /* AQUÍ ESTÁ LA MAGIA DEL BRILLO: */
  box-shadow:
    0 0 15px rgba(224, 64, 251, 0.5),       /* Resplandor cercano */
    0 0 30px rgba(224, 64, 251, 0.3),       /* Resplandor lejano */
    0 0 20px rgba(224, 64, 251, 0.2) inset, /* Resplandor INTERNO */
    0 20px 50px rgba(0, 0, 0, 0.8);         /* Sombra negra para profundidad */

  /* Una pequeña animación para que parezca vivo (opcional, pero queda genial) */
  animation: borderPulse 4s infinite alternate;
}

@keyframes borderPulse {
  from { box-shadow: 0 0 15px rgba(224, 64, 251, 0.5), 0 0 10px rgba(224, 64, 251, 0.2) inset, 0 20px 50px rgba(0,0,0,0.8); }
  to   { box-shadow: 0 0 25px rgba(224, 64, 251, 0.8), 0 0 20px rgba(224, 64, 251, 0.4) inset, 0 20px 50px rgba(0,0,0,0.8); }
}

/* === INPUTS ESTILO NEÓN === */
/* === INPUTS ESTILO NEÓN === */
.neon-input :deep(.q-field__control) {
  border-radius: 8px;
  /* Borde base un poco más visible */
  border: 2px solid rgba(224, 64, 251, 0.3);
  background: rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

/* Al pasar el mouse o escribir */
.neon-input:hover :deep(.q-field__control),
.neon-input:focus-within :deep(.q-field__control) {
  /* Borde casi blanco (núcleo del neón) */
  border-color: rgba(255, 200, 255, 1);

  /* Explosión de luz morada */
  box-shadow:
    0 0 15px rgba(224, 64, 251, 0.8),
    0 0 30px rgba(224, 64, 251, 0.4) inset;

  transform: scale(1.01); /* Un pequeño zoom sutil */
}
.neon-input.text-area-glow :deep(.q-field__control) {
    background: rgba(0, 0, 0, 0.2);
}

/* === BOTONES === */
.glow-btn {
  box-shadow: 0 0 15px rgba(156, 39, 176, 0.4);
  transition: all 0.3s;
}
.glow-btn:hover {
  box-shadow: 0 0 25px rgba(156, 39, 176, 0.7);
  transform: translateY(-2px);
}
.glow-btn-small:hover {
    background: rgba(156, 39, 176, 0.2);
    box-shadow: 0 0 10px rgba(156, 39, 176, 0.4);
}

/* === TARJETAS DE RESULTADO INDIVIDUALES === */
.scroll-container {
    max-height: 500px;
    overflow-y: auto;
    padding-right: 10px;
}
.subnet-card {
    background: linear-gradient(90deg, rgba(156, 39, 176, 0.1) 0%, rgba(0,0,0,0.4) 100%);
    border-left: 4px solid #e040fb; /* Borde izquierdo morado neón */
    border-radius: 8px;
    padding: 15px 20px;
    border-top: 1px solid rgba(255,255,255,0.05);
    border-bottom: 1px solid rgba(255,255,255,0.05);
    border-right: 1px solid rgba(255,255,255,0.05);
    transition: transform 0.2s, box-shadow 0.2s;
}
.subnet-card:hover {
    transform: translateX(5px);
    background: linear-gradient(90deg, rgba(156, 39, 176, 0.2) 0%, rgba(0,0,0,0.5) 100%);
    box-shadow: -5px 0 15px rgba(224, 64, 251, 0.2);
}

/* === TEXTOS E UTILIDADES === */
.font-mono { font-family: 'Courier New', monospace; letter-spacing: -0.5px; }
.text-shadow { text-shadow: 0 0 10px rgba(224, 64, 251, 0.6); }
.separator-glow { background: rgba(156, 39, 176, 0.5); height: 2px; box-shadow: 0 0 5px rgba(156, 39, 176, 0.5); }
.error-box { border: 1px solid rgba(244, 67, 54, 0.5); background: rgba(244, 67, 54, 0.1); border-radius: 6px; }

/* === COPY INTERACTIONS === */
.copy-hover { transition: color 0.3s; }
.copy-hover:hover { color: #fff !important; text-shadow: 0 0 8px currentColor; }
.copy-text { cursor: pointer; border-bottom: 1px dashed rgba(255,255,255,0.2); }
.copy-text:hover { color: #e040fb; border-color: #e040fb; }

/* === CUSTOM SCROLLBAR === */
.custom-scroll::-webkit-scrollbar { width: 8px; }
.custom-scroll::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
.custom-scroll::-webkit-scrollbar-thumb { background: rgba(156, 39, 176, 0.5); border-radius: 4px; }
.custom-scroll::-webkit-scrollbar-thumb:hover { background: rgba(156, 39, 176, 0.8); }

/* === ANIMACIONES === */
.animated-fade-in { animation: fadeIn 0.8s ease-out; }
.animated-pop-in { animation: popIn 0.4s ease-out; }
.animated-shake { animation: shake 0.4s ease; }

@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes popIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
@keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
</style>
