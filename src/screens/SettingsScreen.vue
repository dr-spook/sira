<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton.vue'
import GameModal from '@/components/GameModal.vue'
import ScreenHeader from '@/components/ScreenHeader.vue'
import { features } from '@/config/features'
import { fr } from '@/i18n/fr'
import { resetProgress } from '@/db/repository'
import { useGameStore } from '@/stores/game'
import { usePlayerStore } from '@/stores/player'
import { useProgressStore } from '@/stores/progress'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const game = useGameStore()
const player = usePlayerStore()
const progress = useProgressStore()
const settings = useSettingsStore()
const confirmationOpen = ref(false)

async function confirmReset() {
  await resetProgress()
  // La partie gardée en mémoire est oubliée : « Continuer » ne doit pas reprendre l'ancienne.
  game.reset()
  // Le Hub relit les stores afin d'afficher immédiatement la partie réinitialisée.
  await Promise.all([player.load(), progress.load()])
  confirmationOpen.value = false
  await router.replace({ name: 'hub' })
}
</script>

<template>
  <main class="settings">
    <ScreenHeader :title="fr.settings.title" :back="{ name: 'hub' }" />

    <!-- Le choix sonore est sauvegardé même si son contrôle est masqué par l'interrupteur I7. -->
    <section v-if="features.sounds" class="settings__section">
      <label class="settings__sound" for="sound-enabled">
        <span class="settings__sound-copy">
          <span class="settings__label">{{ fr.settings.sound }}</span>
          <span class="settings__description">{{ fr.settings.soundDescription }}</span>
        </span>
        <input
          id="sound-enabled"
          class="settings__switch"
          type="checkbox"
          :checked="settings.soundEnabled"
          :disabled="!settings.loaded"
          @change="settings.setSoundEnabled(($event.target as HTMLInputElement).checked)"
        />
      </label>
    </section>

    <BaseButton class="settings__reset" variant="secondary" block @click="confirmationOpen = true">
      {{ fr.settings.reset }}
    </BaseButton>

    <GameModal v-model:open="confirmationOpen" :title="fr.settings.confirmTitle">
      <p class="settings__confirmation">{{ fr.settings.confirmText }}</p>
      <template #actions>
        <BaseButton block @click="confirmReset">{{ fr.settings.confirm }}</BaseButton>
        <BaseButton variant="secondary" block @click="confirmationOpen = false">
          {{ fr.settings.cancel }}
        </BaseButton>
      </template>
    </GameModal>
  </main>
</template>

<style scoped>
.settings {
  max-width: 480px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 0 var(--space-16) var(--space-32);
}

.settings__section {
  margin: var(--space-16) 0 var(--space-24);
  padding: var(--space-16);
  border: var(--border-width) solid var(--border-soft);
  border-radius: var(--radius-lg);
  background: var(--surface-card);
}

.settings__sound {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  min-height: var(--touch-target);
  cursor: pointer;
}

.settings__sound-copy {
  display: flex;
  flex-direction: column;
}

.settings__label {
  font-weight: var(--font-weight-title);
}

.settings__description {
  color: var(--text-medium);
  font-size: var(--font-size-14);
}

.settings__switch {
  flex: none;
  width: 24px;
  height: 24px;
  accent-color: var(--action-primary);
}

.settings__reset {
  margin-top: var(--space-24);
}

.settings__confirmation {
  margin: 0;
  color: var(--text-medium);
}
</style>
