import { readFile } from 'node:fs/promises'

interface TachyonManifold {
    xySplitters: Set<string>
    xyBeamsToPathCount: Map<string, number>
    height: number
}

function toXY(x: number, y: number) {
    return `${x}-${y}`
}

function fromXY(xy: string): [number, number] {
    const parts = xy.split('-')
    return [
        Number.parseInt(parts[0], 10),
        Number.parseInt(parts[1], 10),
    ]
}

function getManifold(input: string): TachyonManifold {
    const lines = input.split('\n')

    const manifold: TachyonManifold = {
        xySplitters: new Set(),
        xyBeamsToPathCount: new Map(),
        height: lines.length
    }

    for (let y = 0; y < lines.length; y++) {
        for (let x = 0; x < lines[y].length; x++) {
            if (lines[y][x] === '^') {
                manifold.xySplitters.add(toXY(x, y))
            } else if (lines[y][x] === 'S') {
                manifold.xyBeamsToPathCount.set(toXY(x, y), 1)
            }
        }
    }

    return manifold
}

function updateManifold(manifold: TachyonManifold): [TachyonManifold, number] {
    const { xyBeamsToPathCount, xySplitters } = manifold

    const newBeams = new Map<string, number>()
    const updateNewBeams = (newXY: string, pathCount: number) => {
        newBeams.set(newXY, pathCount + (newBeams.get(newXY) ?? 0))
    }

    let splitCount = 0
    for (const [xy, paths] of xyBeamsToPathCount.entries()) {
        const [x, y] = fromXY(xy);
        const shouldSplit = xySplitters.has(toXY(x, y + 1))
        if (shouldSplit) {
            splitCount++
            updateNewBeams(toXY(x - 1, y + 1), paths)
            updateNewBeams(toXY(x + 1, y + 1), paths)
        } else {
            updateNewBeams(toXY(x, y + 1), paths)
        }
    }

    return [
        {
            ...manifold,
            xyBeamsToPathCount: newBeams
        },
        splitCount
    ]
}

function runManifold(manifold: TachyonManifold) {
    let totalSplits = 0
    let currentManifold = manifold
    for (let y = 0; y < manifold.height; y++) {
        const [newManifold, splitCount] = updateManifold(currentManifold)
        currentManifold = newManifold
        totalSplits += splitCount
    }

    const totalPaths = [...currentManifold.xyBeamsToPathCount.values()]
        .reduce((sum, next) => sum + next, 0)

    return { totalSplits, totalPaths }
}

export default async function () {
    await readFile('07.txt', 'utf-8')
        .then(getManifold)
        .then(runManifold)
        .then(console.log)
}