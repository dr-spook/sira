// Le store de la bibliothèque, avec une vraie sauvegarde simulée (fake-indexeddb).
import 'fake-indexeddb/auto'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { catalog } from '@/content/catalog'
import { db } from '@/db/database'
import { unlockAnecdote } from '@/db/repository'
import { useLibraryStore } from './library'

const firstId = catalog.puzzles[0]!.id
const secondId = catalog.puzzles[1]!.id

beforeEach(async () => {
  setActivePinia(createPinia())
  await db.anecdotes.clear()
})

describe('useLibraryStore', () => {
  it('est vide quand le joueur n’a rien gagné', async () => {
    const library = useLibraryStore()
    await library.load()

    expect(library.loaded).toBe(true)
    expect(library.unlocked).toEqual([])
  })

  it('montre l’anecdote d’une énigme réussie', async () => {
    await unlockAnecdote(firstId)
    const library = useLibraryStore()
    await library.load()

    expect(library.unlocked.map((puzzle) => puzzle.id)).toEqual([firstId])
  })

  it('retrouve les anecdotes après un redémarrage (nouveau store, même sauvegarde)', async () => {
    await unlockAnecdote(firstId)
    await unlockAnecdote(secondId)

    setActivePinia(createPinia())
    const library = useLibraryStore()
    await library.load()

    expect(library.unlocked.map((puzzle) => puzzle.id).sort()).toEqual([firstId, secondId].sort())
  })

  it('prend en compte une anecdote gagnée entre deux ouvertures de l’écran', async () => {
    const library = useLibraryStore()
    await library.load()
    expect(library.unlocked).toHaveLength(0)

    await unlockAnecdote(firstId)
    await library.load()
    expect(library.unlocked).toHaveLength(1)
  })

  it('liste comme verrouillées toutes les anecdotes pas encore gagnées', async () => {
    await unlockAnecdote(firstId)
    const library = useLibraryStore()
    await library.load()

    const lockedIds = library.locked.map((puzzle) => puzzle.id)
    expect(lockedIds).toHaveLength(catalog.puzzles.length - 1)
    expect(lockedIds).not.toContain(firstId)
    expect(lockedIds).toContain(secondId)
  })

  it('ignore une anecdote dont l’énigme n’existe plus dans le catalogue', async () => {
    await unlockAnecdote('enigme-inconnue')
    const library = useLibraryStore()
    await library.load()

    expect(library.unlocked).toEqual([])
  })
})
