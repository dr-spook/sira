<!--
  Bande tissée rouge, jaune et vert : élément signature (couleurs-v1.md §8.3). Purement décorative.
  Posée en tête de la carte « Le savais-tu ? » (InfoCard) et de la carte du titre (Bibliothèque).
-->
<template>
  <div class="pattern-band" aria-hidden="true" />
</template>

<style scoped>
/* Blocs de 13 px rouge, jaune, vert, séparés par un trait encre de 3 px, comme sur la maquette. */
.pattern-band {
  --block: 13px;
  --gap: 3px;
  --step: calc(var(--block) + var(--gap));

  height: 8px;
  border-bottom: var(--border-width) solid var(--pattern-gap);
  background: repeating-linear-gradient(
    to right,
    var(--pattern-red) 0 var(--block),
    var(--pattern-gap) var(--block) var(--step),
    var(--pattern-yellow) var(--step) calc(var(--step) + var(--block)),
    var(--pattern-gap) calc(var(--step) + var(--block)) calc(var(--step) * 2),
    var(--pattern-green) calc(var(--step) * 2) calc(var(--step) * 2 + var(--block)),
    var(--pattern-gap) calc(var(--step) * 2 + var(--block)) calc(var(--step) * 3)
  );
}
</style>
