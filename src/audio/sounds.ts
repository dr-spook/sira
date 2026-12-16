import { features } from '@/config/features'

export type SoundName = 'correct' | 'wrong' | 'tile' | 'region-complete'

// Ajouter les fichiers correspondants dans public/sounds/ quand les effets seront fournis.
const soundUrls: Record<SoundName, string> = {
  correct: '/sounds/correct.webm',
  wrong: '/sounds/wrong.webm',
  tile: '/sounds/tile.webm',
  'region-complete': '/sounds/region-complete.webm',
}

const players = new Map<SoundName, HTMLAudioElement>()
let soundEnabled = true

/** Met à jour l'état audio depuis le réglage persistant et arrête les sons en cours si besoin. */
export function setSoundsEnabled(enabled: boolean) {
  soundEnabled = enabled
  if (!enabled) {
    for (const player of players.values()) {
      player.pause()
      player.currentTime = 0
    }
  }
}

/** Joue un effet au premier usage seulement, si la fonctionnalité et le réglage sont actifs. */
export function playSound(name: SoundName) {
  if (!features.sounds || !soundEnabled) return

  let player = players.get(name)
  if (!player) {
    player = new Audio(soundUrls[name])
    player.preload = 'auto'
    players.set(name, player)
  }

  player.currentTime = 0
  void player.play().catch((error: unknown) => {
    // L'absence d'un fichier audio ne doit pas interrompre le jeu.
    if (import.meta.env.DEV) console.warn(`[SIRA] Lecture du son « ${name} » impossible.`, error)
  })
}
