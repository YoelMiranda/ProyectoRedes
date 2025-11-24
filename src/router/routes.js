const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),

    // TODAS LAS PÁGINAS DEBEN IR AQUÍ
    children: [
      { path: '', component: () => import('pages/IndexPage.vue') },
      { path: 'transformacion', component: () => import('pages/TransformacionPage.vue') },
      { path: 'calculadora-basica', component: () => import('pages/CalculadoraBasica.vue') },
      { path: 'calculadora-avanzada', component: () => import('pages/CalculadoraAvanzada.vue') }
    ]
  },

  // 404
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  }
]

export default routes
