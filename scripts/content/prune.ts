// Ménage des images générées : repère les WebP que plus aucune énigme n'utilise.
// Fonction pure (aucun accès au disque) : build-content.ts lit le dossier et supprime.

/**
 * Fichiers de `public/content/img/` à supprimer : les `.webp` cités par aucune énigme.
 * Par prudence, rien d'autre qu'un `.webp` n'est jamais renvoyé (ni `.gitkeep`, ni un fichier
 * déposé là par erreur). Résultat trié, pour un rapport stable.
 */
export function filesToPrune(
  existingFiles: readonly string[],
  referencedFiles: readonly string[],
): string[] {
  const referenced = new Set(referencedFiles)
  return existingFiles.filter((file) => file.endsWith('.webp') && !referenced.has(file)).sort()
}
