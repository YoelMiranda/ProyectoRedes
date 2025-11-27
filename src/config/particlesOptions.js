export const particlesOptions = {
  fullScreen: {
    enable: false, // Importante: dejar en false para que respete el layout de Quasar
    zIndex: 0,
  },
  background: {
    color: {
      value: '#0b1426', // Tu azul oscuro
    },
  },
  fpsLimit: 120,
  interactivity: {
    events: {
      onHover: {
        enable: true,
        mode: ['grab', 'attract'],
      },
      resize: true,
    },
    modes: {
      // Configuración del "Agarrar" (Luces fuertes)
      grab: {
        distance: 200,
        links: {
          opacity: 1, // Se ponen blancas brillantes
          color: '#ffffff',
        },
      },
      // Configuración del "Atraer" (El efecto imán)
      attract: {
        distance: 250, // Radio de acción del imán (cuán lejos te detectan)
        duration: 0.4,
        easing: 'ease-out-quad',
        factor: 5, // Fuerza del imán (si es muy fuerte, bájalo a 3 o 2)
        maxSpeed: 50,
        speed: 1,
      },
    },
  },
  particles: {
    color: {
      value: '#ffffff',
    },
    links: {
      color: '#ffffff',
      distance: 160, // Distancia de conexión un poco más larga para "constelaciones"
      enable: true,
      opacity: 0.35, // Opacidad base visible siempre
      width: 1,
    },
    move: {
      direction: 'none',
      enable: true,
      outModes: {
        default: 'bounce',
      },
      random: false,
      speed: 1, // Velocidad base relajada
      straight: false,
    },
    number: {
      density: {
        enable: true,
        area: 800,
      },
      value: 130, // Buena cantidad de estrellas para cubrir la pantalla
    },
    opacity: {
      value: 0.6, // Puntos base bien visibles
    },
    shape: {
      type: 'circle',
    },
    size: {
      value: { min: 1, max: 3 },
    },
  },
  detectRetina: true,
}
