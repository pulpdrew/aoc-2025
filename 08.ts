import { readFile } from 'node:fs/promises'

type Coordinate = [number, number, number]


interface PairwiseDistance {
    c1: Coordinate
    c2: Coordinate
    k1: string
    k2: string
    distance: number
}

function toKey([x, y, z]: Coordinate) {
    return `${x}-${y}-${z}`
}

function getCoordinates(input: string): Coordinate[] {
    return input.split('\n')
        .map(l => l.split(',')
            .map(n => Number.parseInt(n, 10)) as Coordinate
        )
}

function distance([x1, y1, z1]: Coordinate, [x2, y2, z2]: Coordinate): number {
    return Math.sqrt(
        (x2 - x1) * (x2 - x1) +
        (y2 - y1) * (y2 - y1) +
        (z2 - z1) * (z2 - z1)
    )
}

function getPairwiseDistances(coordinates: Coordinate[]): PairwiseDistance[] {
    return coordinates.flatMap((c1, i) => coordinates
        .filter((_, j) => j > i)
        .map(c2 => ({
            c1,
            c2,
            k1: toKey(c1),
            k2: toKey(c2),
            distance: distance(c1, c2)
        }))
    ).sort((a, b) => b.distance - a.distance)
}

function union<T>(sets: Set<T>[]) {
    return new Set(sets.flatMap(s => [...s]))
}

function multiplyTop3SetsSizes(sets: Set<string>[]) {
    return sets
        .map(s => s.size)
        .sort((a, b) => b - a)
        .slice(0, 3)
        .reduce((product, next) => product * next)
}

function combineCircuits(
    circuits: Set<string>[],
    k1: string,
    k2: string,
): Set<string>[] {
    return [
        union(circuits.filter(c => c.has(k1) || c.has(k2))),
        ...circuits.filter(c => !(c.has(k1) || c.has(k2)))
    ]
}

function connectBoxes(maxConnections: number) {
    return (coordinates: Coordinate[]) => {
        const distances = getPairwiseDistances(coordinates)

        let currentCircuits = coordinates.map((c) => new Set([toKey(c)]))
        let connections = 0
        let lastConnection: PairwiseDistance | undefined = undefined
        while (currentCircuits.length > 1 && connections++ < maxConnections) {
            lastConnection = distances.pop()!
            currentCircuits = combineCircuits(currentCircuits, lastConnection.k1, lastConnection.k2)
        }

        return { currentCircuits, lastConnection: lastConnection! }
    }
}

export default async function () {
    await readFile('08.txt', 'utf-8')
        .then(getCoordinates)
        .then(connectBoxes(1000))
        .then(({ currentCircuits }) => multiplyTop3SetsSizes(currentCircuits))
        .then(console.log)

    await readFile('08.txt', 'utf-8')
        .then(getCoordinates)
        .then(connectBoxes(Infinity))
        .then(({ lastConnection }) => lastConnection.c1[0] * lastConnection.c2[0])
        .then(console.log)
}