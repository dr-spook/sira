import { describe, expect, it } from 'vitest'
import { filesToPrune } from './prune.ts'

describe('filesToPrune', () => {
  it('renvoie les .webp que plus aucune énigme ne cite', () => {
    expect(filesToPrune(['a1.webp', 'b2.webp', 'c3.webp'], ['b2.webp'])).toEqual([
      'a1.webp',
      'c3.webp',
    ])
  })

  it('ne renvoie rien quand toutes les images sont citées', () => {
    expect(filesToPrune(['a1.webp', 'b2.webp'], ['a1.webp', 'b2.webp', 'b2.webp'])).toEqual([])
  })

  it('ne renvoie rien quand le dossier est vide', () => {
    expect(filesToPrune([], ['a1.webp'])).toEqual([])
  })

  it('ne touche jamais à .gitkeep ni à un fichier qui n’est pas un .webp', () => {
    const existing = ['.gitkeep', 'notes.txt', 'photo.png', 'old.webp.bak', 'old.webp']
    expect(filesToPrune(existing, [])).toEqual(['old.webp'])
  })

  it('ignore une citation vers un fichier absent du dossier', () => {
    expect(filesToPrune(['a1.webp'], ['a1.webp', 'fantome.webp'])).toEqual([])
  })

  it('renvoie les fichiers dans l’ordre alphabétique, quel que soit l’ordre du dossier', () => {
    expect(filesToPrune(['c3.webp', 'a1.webp', 'b2.webp'], [])).toEqual([
      'a1.webp',
      'b2.webp',
      'c3.webp',
    ])
  })

  it('ne modifie pas les listes reçues', () => {
    const existing = ['b2.webp', 'a1.webp']
    filesToPrune(existing, [])
    expect(existing).toEqual(['b2.webp', 'a1.webp'])
  })
})
