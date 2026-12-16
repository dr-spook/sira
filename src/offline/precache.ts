// Précache hors-ligne : télécharge à l'avance les images d'une région pour qu'elles entrent dans
// le cache du service worker (règle « sira-images » de vite.config.ts).
// Quelles images ? C'est de la logique pure et testée. Seule precacheRegions touche au réseau.
import { catalog } from '@/content/catalog'
import type { Puzzle } from '@/engine/types'

/** Nombre de régions préchargées après la région en cours. */
export const REGIONS_AHEAD = 1

const IMAGE_DIR = `${import.meta.env.BASE_URL}content/img/`

/**
 * Attend que le service worker contrôle la page. Avant, les requêtes ne passent pas par lui :
 * les images téléchargées n'entreraient pas dans son cache. Sans service worker (`npm run dev`),
 * la promesse ne se résout jamais, et rien n'est téléchargé.
 */
export function whenControlled(container: ServiceWorkerContainer): Promise<void> {
  if (container.controller) return Promise.resolve()
  return new Promise((resolve) => {
    container.addEventListener('controllerchange', () => resolve(), { once: true })
  })
}

/** Adresse d'une image d'énigme (fichier WebP généré par `npm run content`). */
export const imageUrl = (file: string) => `${IMAGE_DIR}${file}`

/** Adresses des images d'une région, dans l'ordre des énigmes, sans doublon. */
export function regionImageUrls(regionId: string, puzzles: readonly Puzzle[]): string[] {
  const files = puzzles
    .filter((puzzle) => puzzle.regionId === regionId)
    .flatMap((puzzle) => puzzle.images)
  return [...new Set(files)].map(imageUrl)
}

/** La région en cours, puis les suivantes dans l'ordre du Tour. Vide si la région est inconnue. */
export function regionsToPrecache(
  currentId: string,
  order: readonly string[],
  ahead = REGIONS_AHEAD,
): string[] {
  const index = order.indexOf(currentId)
  return index === -1 ? [] : order.slice(index, index + 1 + ahead)
}

/**
 * Télécharge en tâche de fond les images de ces régions : le service worker les range dans son
 * cache au passage. Une erreur réseau n'est jamais bloquante, le jeu marche sans le précache.
 */
export async function precacheRegions(regionIds: readonly string[]): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  const urls = regionIds.flatMap((id) => regionImageUrls(id, catalog.puzzles))
  for (const url of urls) {
    try {
      await fetch(url)
    } catch {
      // Réseau coupé ou serveur indisponible : on s'arrête, on réessaiera à la prochaine ouverture.
      return
    }
  }
}
