import { defineStore } from 'pinia'
import { ref } from 'vue'
import { setSoundsEnabled } from '@/audio/sounds'
import { loadSettings, saveSetting } from '@/db/repository'

const DEFAULT_SOUND_ENABLED = true

export const useSettingsStore = defineStore('settings', () => {
  const soundEnabled = ref(DEFAULT_SOUND_ENABLED)
  const loaded = ref(false)
  let loading: Promise<void> | null = null

  /** Partage le chargement si plusieurs écrans le demandent en même temps. */
  function ensureLoaded(): Promise<void> {
    loading ??= load()
    return loading
  }

  async function load() {
    const settings = await loadSettings()
    // Une nouvelle installation utilise la valeur par défaut jusqu'au premier choix sauvegardé.
    soundEnabled.value = settings.sound ?? DEFAULT_SOUND_ENABLED
    setSoundsEnabled(soundEnabled.value)
    loaded.value = true
  }

  async function setSoundEnabled(enabled: boolean) {
    // L'interface ne change qu'après la confirmation de l'écriture dans IndexedDB.
    await saveSetting('sound', enabled)
    soundEnabled.value = enabled
    setSoundsEnabled(enabled)
  }

  return { soundEnabled, loaded, load, ensureLoaded, setSoundEnabled }
})
