import 'fake-indexeddb/auto'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '@/db/database'
import { useSettingsStore } from '@/stores/settings'
import { playSound } from './sounds'

const featureFlags = vi.hoisted(() => ({ sounds: true }))
const audioPlayers: FakeAudio[] = []

vi.mock('@/config/features', () => ({ features: featureFlags }))

class FakeAudio {
  currentTime = 0
  preload = ''
  paused = false
  play = vi.fn(() => {
    this.paused = false
    return Promise.resolve()
  })
  pause = vi.fn(() => {
    this.paused = true
  })

  constructor(readonly src: string) {
    audioPlayers.push(this)
  }
}

beforeEach(async () => {
  vi.stubGlobal('Audio', FakeAudio)
  setActivePinia(createPinia())
  await db.delete()
  await db.open()
  audioPlayers.length = 0
  featureFlags.sounds = true
  await useSettingsStore().load()
})

afterEach(async () => {
  await db.delete()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('lecture des sons', () => {
  it('ne crée pas de lecteur lorsque le son est coupé dans les Paramètres', async () => {
    await useSettingsStore().setSoundEnabled(false)

    playSound('correct')

    expect(audioPlayers).toHaveLength(0)
  })

  it('ne crée pas de lecteur lorsque l’interrupteur sounds est désactivé', () => {
    featureFlags.sounds = false

    playSound('correct')

    expect(audioPlayers).toHaveLength(0)
  })

  it('réutilise le lecteur du même son et interrompt la lecture à la désactivation', async () => {
    const settings = useSettingsStore()
    playSound('tile')
    playSound('tile')

    expect(audioPlayers).toHaveLength(1)
    expect(audioPlayers[0]!.play).toHaveBeenCalledTimes(2)

    await settings.setSoundEnabled(false)

    expect(audioPlayers[0]!.pause).toHaveBeenCalledOnce()
    expect(audioPlayers[0]!.currentTime).toBe(0)
  })
})
