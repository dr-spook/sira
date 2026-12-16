import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { catalog } from '@/content/catalog'
import { features } from '@/config/features'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'
import HubScreen from '@/screens/HubScreen.vue'
import SplashScreen from '@/screens/SplashScreen.vue'

const regionExists = (id: unknown) => catalog.regions.some((region) => region.id === id)

export const routes: RouteRecordRaw[] = [
  // Le Splash charge lui-même la sauvegarde, pour afficher sa barre de progression.
  { path: '/', name: 'splash', component: SplashScreen, meta: { loadsItself: true } },
  { path: '/hub', name: 'hub', component: HubScreen },
  { path: '/tour', name: 'tour', component: () => import('@/screens/TourScreen.vue') },
  {
    path: '/jouer/:regionId',
    name: 'question',
    component: () => import('@/screens/QuestionScreen.vue'),
    props: true,
    // Région inconnue ou verrouillée : retour à la carte, jamais un écran vide.
    beforeEnter: (to) =>
      regionExists(to.params.regionId) && useProgressStore().isUnlocked(String(to.params.regionId))
        ? true
        : { name: 'tour' },
  },
  {
    path: '/region/:regionId/terminee',
    name: 'region-done',
    component: () => import('@/screens/RegionDoneScreen.vue'),
    props: true,
    // Cet écran n'a de sens que juste après avoir terminé la région (pas après un rechargement).
    beforeEnter: (to) => {
      const result = useGameStore().lastResult
      return result?.regionComplete && result.puzzle.regionId === to.params.regionId
        ? true
        : { name: 'tour' }
    },
  },
]

if (features.settings) {
  routes.push({
    path: '/parametres',
    name: 'settings',
    component: () => import('@/screens/SettingsScreen.vue'),
    // Le réglage est chargé avant que l'écran puisse afficher son état.
    beforeEnter: () => useSettingsStore().ensureLoaded(),
  })
}

// Pages de dev (/kit…) : en production, Vite remplace import.meta.env.DEV par false
// et supprime ce bloc, elles ne sont pas du tout dans le build.
if (import.meta.env.DEV) {
  routes.push({ path: '/kit', name: 'kit', component: () => import('@/dev/KitScreen.vue') })
  routes.push({
    path: '/dev/temps-ecoule',
    component: () => import('@/screens/TimeUpModal.vue'),
    props: { open: true, answer: 'Bankui' },
  })
  routes.push({
    path: '/dev/pas-assez-de-cauris',
    component: () => import('@/screens/NotEnoughCaurisModal.vue'),
    props: { open: true, cost: 15, balance: 8 },
  })
  routes.push({
    path: '/dev/champion-verrouille',
    component: () => import('@/screens/ChampionLockedModal.vue'),
    props: { open: true, points: 62, required: 100 },
  })
  routes.push({
    path: '/dev/run-termine',
    component: () => import('@/screens/RunDoneScreen.vue'),
    props: { score: 145, isRecord: true, correct: 12, total: 15, bestStreak: 6 },
  })
}

// Bibliothèque : la route n'existe que si la fonctionnalité est livrée (src/config/features.ts).
if (features.library) {
  routes.push({
    path: '/bibliotheque',
    name: 'library',
    component: () => import('@/screens/LibraryScreen.vue'),
  })
}

// Adresse inconnue : on renvoie au Hub plutôt que d'afficher une page vide.
routes.push({ path: '/:pathMatch(.*)*', redirect: '/hub' })

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// Avant chaque écran, la sauvegarde est chargée : aucun écran n'affiche 0 Cauri par erreur.
router.beforeEach(async (to) => {
  if (to.meta.loadsItself) return
  const loads = [usePlayerStore().ensureLoaded(), useProgressStore().ensureLoaded()]
  if (features.sounds) loads.push(useSettingsStore().ensureLoaded())
  await Promise.all(loads)
})
