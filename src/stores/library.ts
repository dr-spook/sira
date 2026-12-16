// La bibliothèque : les anecdotes que le joueur a gagnées en réussissant des énigmes.
// Lit la table `anecdotes` de la sauvegarde : l'écran ne touche jamais à la base directement.
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { catalog } from '@/content/catalog'
import { listAnecdotes } from '@/db/repository'

const puzzleById = new Map(catalog.puzzles.map((puzzle) => [puzzle.id, puzzle]))

export const useLibraryStore = defineStore('library', () => {
  /** Identifiants des énigmes dont l'anecdote est débloquée. */
  const unlockedIds = ref<string[]>([])
  const loaded = ref(false)

  /** Relit la sauvegarde. À appeler à chaque ouverture de l'écran : une anecdote peut avoir été gagnée entre-temps. */
  async function load() {
    const rows = await listAnecdotes()
    unlockedIds.value = rows.map((row) => row.puzzleId)
    loaded.value = true
  }

  /** Les énigmes dont l'anecdote est débloquée (une anecdote d'un contenu retiré est ignorée). */
  const unlocked = computed(() =>
    unlockedIds.value.flatMap((id) => {
      const puzzle = puzzleById.get(id)
      return puzzle ? [puzzle] : []
    }),
  )

  /** Les énigmes dont l'anecdote reste à gagner, dans l'ordre du catalogue. */
  const locked = computed(() => {
    const unlockedSet = new Set(unlockedIds.value)
    return catalog.puzzles.filter((puzzle) => !unlockedSet.has(puzzle.id))
  })

  return { loaded, unlocked, locked, load }
})
