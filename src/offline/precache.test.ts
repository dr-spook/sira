import { afterEach, describe, expect, it, vi } from 'vitest'
import { catalog } from '@/content/catalog'
import type { Puzzle } from '@/engine/types'
import {
  imageUrl,
  precacheRegions,
  regionImageUrls,
  regionsToPrecache,
  whenControlled,
} from './precache'

/** Un faux `navigator.serviceWorker` : un contrôleur (ou pas) et l'événement `controllerchange`. */
function fakeContainer(controlled: boolean) {
  const events = new EventTarget()
  const fake = Object.assign(events, { controller: controlled ? {} : null })
  return {
    container: fake as unknown as ServiceWorkerContainer,
    /** Le service worker prend le contrôle de la page. */
    takeControl() {
      fake.controller = {}
      events.dispatchEvent(new Event('controllerchange'))
    },
  }
}

describe('whenControlled', () => {
  it('se résout tout de suite quand le service worker contrôle déjà la page', async () => {
    await expect(whenControlled(fakeContainer(true).container)).resolves.toBeUndefined()
  })

  it('attend la prise de contrôle à la première visite', async () => {
    const { container, takeControl } = fakeContainer(false)
    let done = false
    const waiting = whenControlled(container).then(() => (done = true))

    await Promise.resolve()
    expect(done).toBe(false)

    takeControl()
    await waiting
    expect(done).toBe(true)
  })
})

function puzzle(id: string, regionId: string, images: string[]): Puzzle {
  return {
    id,
    regionId,
    answer: id,
    tiles: [],
    lang: 'fr',
    logic: 'A',
    images,
    anecdote: { title: '', text: '' },
    distractors: [],
    decoyLetters: [],
    credits: [],
    source: null,
  }
}

afterEach(() => vi.unstubAllGlobals())

describe('regionImageUrls', () => {
  it('liste les images des énigmes de la région, dans l’ordre', () => {
    const puzzles = [
      puzzle('a', 'r1', ['1.webp', '2.webp']),
      puzzle('b', 'r2', ['3.webp']),
      puzzle('c', 'r1', ['4.webp']),
    ]
    expect(regionImageUrls('r1', puzzles)).toEqual(['1.webp', '2.webp', '4.webp'].map(imageUrl))
  })

  it('ne répète pas une image partagée entre deux énigmes', () => {
    const puzzles = [puzzle('a', 'r1', ['1.webp', '2.webp']), puzzle('b', 'r1', ['2.webp'])]
    expect(regionImageUrls('r1', puzzles)).toEqual(['1.webp', '2.webp'].map(imageUrl))
  })

  it('renvoie une liste vide pour une région sans énigme', () => {
    expect(regionImageUrls('vide', [puzzle('a', 'r1', ['1.webp'])])).toEqual([])
  })
})

describe('regionsToPrecache', () => {
  const order = ['a', 'b', 'c']

  it('renvoie la région en cours et la suivante', () => {
    expect(regionsToPrecache('a', order)).toEqual(['a', 'b'])
  })

  it('ne renvoie que la région en cours quand c’est la dernière', () => {
    expect(regionsToPrecache('c', order)).toEqual(['c'])
  })

  it('renvoie une liste vide pour une région inconnue', () => {
    expect(regionsToPrecache('z', order)).toEqual([])
  })

  it('suit le nombre de régions demandé à l’avance', () => {
    expect(regionsToPrecache('a', order, 0)).toEqual(['a'])
    expect(regionsToPrecache('a', order, 2)).toEqual(['a', 'b', 'c'])
  })
})

describe('precacheRegions', () => {
  const regionId = catalog.puzzles[0]!.regionId
  const expected = regionImageUrls(regionId, catalog.puzzles)

  it('télécharge chaque image de la région une seule fois', async () => {
    const fetchMock = vi.fn().mockResolvedValue({})
    vi.stubGlobal('fetch', fetchMock)

    await precacheRegions([regionId])

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(expected)
  })

  it('ne plante pas et s’arrête quand le réseau échoue', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('réseau coupé'))
    vi.stubGlobal('fetch', fetchMock)

    await expect(precacheRegions([regionId])).resolves.toBeUndefined()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('ne télécharge rien quand le téléphone est hors-ligne', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('navigator', { onLine: false })

    await precacheRegions([regionId])

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
