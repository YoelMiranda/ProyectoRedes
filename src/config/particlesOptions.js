export const particlesOptions = {
  fullScreen: { enable: false, zIndex: 0 },
  background: {
    color: { value: '#0b1426' },
  },
  fpsLimit: 120,
  interactivity: {
    events: {
      onHover: {
        enable: true,
        mode: 'grab',
      },
      // === AQUÍ ESTÁ EL CAMBIO ===
      onClick: {
        enable: true,
        mode: 'push', // Al hacer clic, CREA estrellas (es lo más visible que hay)
      },
      resize: true,
    },
    modes: {
      grab: {
        distance: 200,
        links: { opacity: 1, color: '#ffffff' },
      },
      // Configuración de la explosión al hacer clic
      push: {
        quantity: 6, // Crea 6 estrellas nuevas de golpe
      },
    },
  },
  particles: {
    color: { value: '#ffffff' },
    links: {
      color: '#ffffff',
      distance: 150,
      enable: true,
      opacity: 0.4,
      width: 1,
    },
    move: {
      direction: 'none',
      enable: true,
      outModes: 'bounce',
      random: false,
      speed: 1,
      straight: false,
    },
    number: {
      density: { enable: true, area: 800 },
      value: 120,
    },
    opacity: { value: 0.6 },
    shape: { type: 'circle' },
    size: { value: { min: 1, max: 3 } },
  },
  detectRetina: true,
}
