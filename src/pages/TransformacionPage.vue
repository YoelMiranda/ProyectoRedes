<template>
  <q-page class="flex flex-center q-pa-md">
    <div class="glass-card animated-fade-in">
      <div class="text-center q-mb-lg">
        <h2 class="text-h4 text-weight-bold text-white text-shadow q-my-none">
          Transformación <span class="text-cyan-4">IPv4 ↔ IPv6</span>
        </h2>
        <div class="text-subtitle2 text-grey-4 q-mt-sm">
          Conversión avanzada, mapeo y validación de formatos.
        </div>
      </div>

      <div class="input-section q-mb-lg">
        <div class="text-caption text-cyan-3 q-mb-xs text-weight-bold" style="letter-spacing: 1px">
          TERMINAL DE ENTRADA
        </div>

        <q-input
          v-model="input"
          placeholder="Ej: 192.168.1.1 o 2001:db8::1"
          outlined
          dark
          color="cyan-4"
          bg-color="rgba(0,0,0,0.3)"
          class="neon-input text-h6"
          input-class="text-white font-mono"
          @keyup.enter="handleTransform"
        >
          <template v-slot:prepend>
            <q-icon name="terminal" color="cyan-4" />
          </template>
          <template v-slot:append v-if="input">
            <q-icon name="close" color="grey-5" class="cursor-pointer" @click="resetAll" />
          </template>
        </q-input>
      </div>

      <div class="row justify-center q-mb-xl">
        <q-btn
          label="EJECUTAR ANÁLISIS"
          color="cyan-6"
          glossy
          rounded
          unelevated
          icon="memory"
          size="lg"
          class="full-width text-weight-bold shadow-action glow-btn"
          @click="handleTransform"
        />
      </div>

      <div v-if="result && result.error" class="error-box q-pa-md animated-shake">
        <div class="row items-center">
          <q-icon name="warning" color="red-5" size="md" class="q-mr-md" />
          <div>
            <div class="text-red-4 text-weight-bold">ERROR DE SINTAXIS</div>
            <div class="text-white">{{ result.error }}</div>
            <div v-if="result.debug" class="text-grey-6 text-caption q-mt-xs">
              {{ result.debug }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="result && !result.error" class="result-box animated-pop-in">
        <div class="row items-center justify-between q-mb-md border-bottom q-pb-sm">
          <div class="text-subtitle1 text-cyan-4 text-weight-bold text-uppercase">
            {{ result.type }}
          </div>
          <q-icon name="verified" color="green-4" size="sm" />
        </div>

        <div class="column q-gutter-y-sm">
          <div
            v-for="(val, key) in result.details"
            :key="key"
            class="row justify-between items-center detail-row"
          >
            <div class="text-grey-5 text-caption text-uppercase" style="letter-spacing: 1px">
              {{ formatKey(key) }}
            </div>
            <div
              class="text-white font-mono text-weight-bold text-right break-all copy-text"
              @click="copiar(val)"
            >
              {{ val }}
            </div>
          </div>
        </div>

        <div class="text-center q-mt-md">
          <span class="text-caption text-grey-6">* Haz clic en un valor para copiarlo</span>
        </div>
      </div>

      <div class="absolute-right-center gt-xs q-mr-lg" style="opacity: 0.8">
        <q-icon name="swap_vert" size="80px" color="cyan-4" class="floating-arrows" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { Address6, Address4 } from 'ip-address'

const $q = useQuasar()
const input = ref('')
const result = ref(null)

const formatKey = (k) => k.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())

function copiar(texto) {
  if (!texto || texto === 'N/A' || texto === 'No') return
  navigator.clipboard.writeText(texto)
  $q.notify({ type: 'info', message: 'Copiado al portapapeles', timeout: 1000 })
}

function handleTransform() {
  result.value = null

  // Limpiamos espacios invisibles que suelen dar problemas
  const raw = input.value?.replace(/\s/g, '')

  if (!raw) {
    $q.notify({ type: 'warning', message: 'Terminal vacía.' })
    return
  }

  // --- LÓGICA IPV6 ---
  if (raw.includes(':')) {
    // 1. Validamos PRIMERO usando la función estática (Aquí estaba el error)
    if (!Address6.isValid(raw)) {
      result.value = {
        error: 'IPv6 inválida. Verifica caracteres (0-9, A-F) y dos puntos (:).',
        debug: 'Address6.isValid() retornó false',
      }
      return
    }

    try {
      // 2. Si es válida, creamos el objeto
      const addr6 = new Address6(raw)

      // Detectives de tipo
      let tipoRed = 'Global Unicast'
      if (addr6.isLoopback()) tipoRed = 'Loopback (Localhost)'
      if (addr6.isMulticast()) tipoRed = 'Multicast'
      if (addr6.isLinkLocal()) tipoRed = 'Link-Local'
      if (raw === '::') tipoRed = 'Unspecified'

      // Extracción IPv4
      let ipv4Extracted = 'N/A (Nativo)'

      if (addr6.is4()) {
        try {
          ipv4Extracted = addr6.to4().correctForm()
          tipoRed = 'IPv4-Mapped'
        } catch {
          //ignorar
        }
      } else if (addr6.is6to4()) {
        try {
          ipv4Extracted = addr6.to4().correctForm()
          tipoRed = '6to4 Tunnel'
        } catch {
          //ignorar
        }
      }

      result.value = {
        type: `PROTOCOLO IPv6`,
        details: {
          tipo_de_red: tipoRed,
          forma_completa: addr6.correctForm(),
          forma_abreviada: addr6.canonicalForm(),
          ipv4_equivalente: ipv4Extracted,
          es_multicast: addr6.isMulticast() ? 'Sí' : 'No',
          // Usamos toHexString para evitar problemas con BigInteger
          grupo_inicial: addr6.parsedAddress ? addr6.parsedAddress[0] : 'N/A',
        },
      }
      $q.notify({ type: 'positive', message: 'Análisis IPv6 Exitoso' })
      return
    } catch (e) {
      console.error(e)
      result.value = { error: 'Error inesperado procesando la IPv6.', debug: e.message }
      return
    }
  }

  // --- LÓGICA IPV4 ---
  const ipOnly = raw.split('/')[0]

  if (Address4.isValid(ipOnly)) {
    // Cálculos manuales simples y seguros
    const octs = ipOnly.split('.').map(Number)
    const hexStr = octs
      .map((o) => o.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
    const embedded = `::ffff:${hexStr.substring(0, 4)}:${hexStr.substring(4)}`

    result.value = {
      type: 'PROTOCOLO IPv4',
      details: {
        ipv4_estandar: ipOnly,
        mascara: raw.includes('/') ? '/' + raw.split('/')[1] : 'N/A',
        ipv6_mapped: `::ffff:${ipOnly}`,
        ipv6_hex: embedded,
        hexadecimal: '0x' + hexStr,
      },
    }
    $q.notify({ type: 'positive', message: 'Conversión Exitosa' })
  } else {
    result.value = { error: 'No es una dirección IPv4 válida (0-255).' }
    $q.notify({ type: 'negative', message: 'Formato desconocido' })
  }
}

function resetAll() {
  input.value = ''
  result.value = null
}
</script>

<style scoped lang="scss">
/* === TARJETA DE CRISTAL === */
.glass-card {
  width: 100%;
  max-width: 900px;
  background: rgba(13, 22, 40, 0.85); /* Fondo oscuro para que se note la tarjeta */
  backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 255, 255, 0.15);
  border-radius: 20px;
  padding: 40px;
  position: relative;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.5);
}

/* === RESTO DE ESTILOS === */
.neon-input :deep(.q-field__control) {
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}
.neon-input:hover :deep(.q-field__control) {
  border-color: rgba(0, 255, 255, 0.5);
  box-shadow: 0 0 15px rgba(0, 255, 255, 0.1);
}

.glow-btn {
  box-shadow: 0 0 15px rgba(0, 229, 255, 0.4);
  transition: all 0.3s;
}
.glow-btn:hover {
  box-shadow: 0 0 25px rgba(0, 229, 255, 0.7);
  transform: translateY(-2px);
}

.result-box {
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-left: 4px solid #00e5ff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.detail-row {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 8px;
  margin-bottom: 8px;
}
.detail-row:last-child {
  border-bottom: none;
}

.copy-text {
  cursor: pointer;
  transition: color 0.3s;
}
.copy-text:hover {
  color: #00e5ff !important;
}

.error-box {
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.4);
  border-radius: 8px;
}

.font-mono {
  font-family: 'Courier New', monospace;
  letter-spacing: 0.5px;
}
.text-shadow {
  text-shadow: 0 0 10px rgba(0, 255, 255, 0.3);
}
.break-all {
  word-break: break-all;
}

.absolute-right-center {
  position: absolute;
  top: 100px;
  right: 0;
  transform: translateY(-50%);
  pointer-events: none;
}
.floating-arrows {
  animation: float 3s ease-in-out infinite;
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
.animated-fade-in {
  animation: fadeIn 0.8s ease-out;
}
.animated-pop-in {
  animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.animated-shake {
  animation: shake 0.4s ease;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}
</style>
