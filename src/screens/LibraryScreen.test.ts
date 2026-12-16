// @vitest-environment happy-dom
// L'écran Bibliothèque, avec une vraie sauvegarde simulée (fake-indexeddb).
import 'fake-indexeddb/auto'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { catalog } from '@/content/catalog'
import { db } from '@/db/database'
import { unlockAnecdote } from '@/db/repository'
import { fr } from '@/i18n/fr'
import LibraryScreen from './LibraryScreen.vue'

const first = catalog.puzzles[0]!

beforeEach(async () => {
  setActivePinia(createPinia())
  await db.anecdotes.clear()
})

async function show() {
  const wrapper = mount(LibraryScreen, { global: { stubs: { RouterLink: true } } })
  await flushPromises()
  return wrapper
}

describe('LibraryScreen', () => {
  it('affiche une ligne touchable par anecdote gagnée, et grise les autres', async () => {
    await unlockAnecdote(first.id)
    const wrapper = await show()

    const unlocked = wrapper.findAll('button.library__row')
    expect(unlocked).toHaveLength(1)
    expect(unlocked[0]!.text()).toContain(first.anecdote.title)

    const locked = wrapper.findAll('.library__row--locked')
    expect(locked).toHaveLength(catalog.puzzles.length - 1)
    expect(locked[0]!.text()).toContain(fr.library.locked)
  })

  it('une ligne verrouillée n’est pas un bouton et n’ouvre rien', async () => {
    const wrapper = await show()

    const locked = wrapper.find('.library__row--locked')
    expect(locked.element.tagName).toBe('DIV')
    await locked.trigger('click')
    expect(document.querySelector('.modal')).toBeNull()
  })
})
