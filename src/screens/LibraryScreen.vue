<!--
  Bibliothèque (maquette 16) : le titre « Griot du Faso » en cours, puis les anecdotes gagnées.
  Une anecdote se débloque en réussissant son énigme ; un toucher sur sa ligne l'ouvre.
-->
<script setup lang="ts">
import { ChevronRight, Lock, Trophy } from 'lucide-vue-next'
import { computed, onMounted, ref } from 'vue'
import BaseButton from '@/components/BaseButton.vue'
import GameModal from '@/components/GameModal.vue'
import InfoCard from '@/components/InfoCard.vue'
import PatternBand from '@/components/PatternBand.vue'
import ScreenHeader from '@/components/ScreenHeader.vue'
import TagPill from '@/components/TagPill.vue'
import { gameConfig } from '@/config/game'
import { catalog } from '@/content/catalog'
import type { Puzzle } from '@/engine/types'
import { fr } from '@/i18n/fr'
import { useLibraryStore } from '@/stores/library'
import { useProgressStore } from '@/stores/progress'

const library = useLibraryStore()
const progress = useProgressStore()

const total = gameConfig.classique.regionOrder.length
const done = computed(
  () => Object.values(progress.regions).filter((region) => region.status === 'done').length,
)

const regionName = (regionId: string) =>
  catalog.regions.find((region) => region.id === regionId)?.name ?? regionId

/** L'anecdote ouverte dans la modale. */
const opened = ref<Puzzle>()

// Relue à chaque ouverture : une anecdote a pu être gagnée depuis la dernière visite.
onMounted(() => library.load())
</script>

<template>
  <main class="library">
    <ScreenHeader
      :title="fr.library.title"
      :subtitle="fr.library.subtitle(library.unlocked.length)"
      :back="{ name: 'hub' }"
    />

    <section class="library__title-card">
      <PatternBand />
      <div class="library__title-body">
        <div class="library__title-text">
          <h2 class="library__title">{{ fr.library.titleCard }}</h2>
          <TagPill>{{ fr.library.titleProgress(done, total) }}</TagPill>
        </div>
        <span class="library__trophy" aria-hidden="true"><Trophy :size="28" /></span>
      </div>
    </section>

    <template v-if="library.loaded">
      <p v-if="library.unlocked.length === 0" class="library__empty">{{ fr.library.empty }}</p>
      <ul class="library__list">
        <li v-for="puzzle in library.unlocked" :key="puzzle.id">
          <button type="button" class="library__row" @click="opened = puzzle">
            <span class="library__row-text">
              <strong class="library__row-title">{{ puzzle.anecdote.title }}</strong>
              <span class="library__row-region">{{ regionName(puzzle.regionId) }}</span>
            </span>
            <ChevronRight :size="20" aria-hidden="true" />
          </button>
        </li>
        <!-- Anecdote pas encore gagnée : grisée, avec un cadenas, et pas touchable (maquette 16). -->
        <li v-for="puzzle in library.locked" :key="puzzle.id">
          <div class="library__row library__row--locked">
            <span class="library__row-text">
              <strong class="library__row-title">{{ fr.library.locked }}</strong>
              <span class="library__row-region">{{ regionName(puzzle.regionId) }}</span>
            </span>
            <Lock :size="18" aria-hidden="true" />
          </div>
        </li>
      </ul>
    </template>

    <GameModal
      v-if="opened"
      :open="true"
      :title="opened.anecdote.title"
      dismissible
      @close="opened = undefined"
    >
      <InfoCard :text="opened.anecdote.text" />
      <template #actions>
        <BaseButton variant="secondary" block @click="opened = undefined">
          {{ fr.common.close }}
        </BaseButton>
      </template>
    </GameModal>
  </main>
</template>

<style scoped>
.library {
  max-width: 480px;
  margin: 0 auto;
  padding: 0 var(--space-16) var(--space-32);
}

.library__title-card {
  overflow: hidden;
  margin: var(--space-12) 0 var(--space-16);
  border: var(--border-width-strong) solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: 0 var(--depth) 0 var(--edge-strong);
  background: var(--surface-card);
}

.library__title-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
  padding: var(--space-12) var(--space-16) var(--space-16);
}

.library__title-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
}

.library__title {
  margin: 0;
  font-size: var(--font-size-20);
  font-weight: var(--font-weight-display);
}

.library__trophy {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  border: var(--border-width) solid var(--border-strong);
  border-radius: 50%;
  background: var(--reward);
  color: var(--reward-text);
}

.library__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  margin: 0;
  padding: 0;
  list-style: none;
}

.library__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
  width: 100%;
  min-height: var(--touch-target);
  padding: var(--space-12) var(--space-16);
  border: var(--border-width) solid var(--border-strong);
  border-radius: var(--radius-lg);
  box-shadow: 0 var(--depth) 0 var(--edge-strong);
  background: var(--surface-card);
  color: var(--text-high);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.library__row--locked {
  border-color: var(--border-soft);
  box-shadow: none;
  background: var(--surface-locked);
  color: var(--state-locked-text);
  cursor: default;
}

.library__row--locked .library__row-region {
  color: var(--state-locked-text);
}

.library__row-text {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.library__row-title {
  font-weight: var(--font-weight-title);
}

.library__row-region {
  color: var(--text-medium);
  font-size: var(--font-size-14);
}

.library__empty {
  margin: 0 0 var(--space-16);
  color: var(--text-medium);
  text-align: center;
}
</style>
