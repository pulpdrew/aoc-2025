import { readFile } from 'node:fs/promises'

type Coordinate = [number, number]
type Edge = [Point, Point]

interface Point {
    original: Coordinate
    compressed: Coordinate
}

interface Poly {
    points: Point[]
    edges: Edge[]
    verticalEdges: Edge[]
}

interface Rectangle {
    c1: Point
    c2: Point
    originalArea: number
}

function area([x1, y1]: Coordinate, [x2, y2]: Coordinate): number {
    return (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1)
}

function getEdges(points: Point[]): Edge[] {
    return points.map((t, i) => [t, points[(i + 1) % points.length]])
}

function isEdgeVertical([c1, c2]: Edge) {
    return c1.compressed[0] === c2.compressed[0]
}

function getPoly(input: string): Poly {
    const originalCoordinates = input.split('\n')
        .map(l => l.split(',')
            .map(n => Number.parseInt(n, 10)) as Coordinate
        )

    const xMappings = [...new Set([...originalCoordinates.map(([x]) => x)])]
        .sort((a, b) => a - b)
        .reduce((xMappings, x, idx) => xMappings.set(x, idx), new Map<number, number>)
    const yMappings = [...new Set([...originalCoordinates.map(([, y]) => y)])]
        .sort((a, b) => a - b)
        .reduce((yMappings, y, idx) => yMappings.set(y, idx), new Map<number, number>)

    const points = originalCoordinates.map((original) => ({
        original,
        compressed: [xMappings.get(original[0])!, yMappings.get(original[1])!]
    }) satisfies Point)

    const edges = getEdges(points)
    const verticalEdges = edges.filter(isEdgeVertical)

    return { points, edges, verticalEdges }
}

function isOnEdge([x, y]: Coordinate, e: Edge) {
    const [{ compressed: c1 }, { compressed: c2 }] = e

    return isEdgeVertical(e)
        ? x === c1[0] && y >= Math.min(c1[1], c2[1]) && y < Math.max(c1[1], c2[1])
        : y === c1[1] && x >= Math.min(c1[0], c2[0]) && x < Math.max(c1[0], c2[0])
}

function isEqual([x1, y1]: Coordinate, [x2, y2]: Coordinate) {
    return x1 === x2 && y1 === y2;
}

function isCoordinateInCompressedPolygon([x, y]: Coordinate, { points, edges, verticalEdges }: Poly): boolean {
    if (points.some(p => isEqual(p.compressed, [x, y])) || edges.some((e) => isOnEdge([x, y], e))) {
        return true
    }

    let intersections = 0
    for (let rayX = x - 1; rayX >= 0; rayX--) {
        for (const edge of verticalEdges) {
            if (isOnEdge([rayX, y], edge)) {
                intersections++
            }
        }
    }

    return (intersections % 2) === 1
}

function toKey([x, y]: Coordinate) {
    return `${x}-${y}`
}

const memo = new Map<string, boolean>()
function isPointInPolygonMemo(c: Coordinate, poly: Poly) {
    const key = toKey(c)
    if (memo.has(key)) {
        return memo.get(key)
    } else {
        const isIn = isCoordinateInCompressedPolygon(c, poly)
        memo.set(toKey(c), isIn)
        return isIn
    }
}

function isRectInPolygon(rect: Rectangle, poly: Poly) {
    const xMin = Math.min(rect.c1.compressed[0], rect.c2.compressed[0])
    const xMax = Math.max(rect.c1.compressed[0], rect.c2.compressed[0])
    const yMin = Math.min(rect.c1.compressed[1], rect.c2.compressed[1])
    const yMax = Math.max(rect.c1.compressed[1], rect.c2.compressed[1])

    for (let x = xMin; x <= xMax; x++) {
        if (!isPointInPolygonMemo([x, yMin], poly) || !isPointInPolygonMemo([x, yMax], poly)) {
            return false
        }
    }

    for (let y = yMin; y <= yMax; y++) {
        if (!isPointInPolygonMemo([xMin, y], poly) || !isPointInPolygonMemo([xMax, y], poly)) {
            return false
        }
    }

    return true
}

function getRectangles(poly: Poly): Rectangle[] {
    return poly.points.flatMap((c1, i) => poly.points
        .filter((_, j) => j > i)
        .map(c2 => ({
            c1,
            c2,
            originalArea: area(c1.original, c2.original)
        }))
    ).sort((a, b) => b.originalArea - a.originalArea)
}

function getLargestRectInPoly(poly: Poly): Rectangle | undefined {
    return getRectangles(poly)
        .find((rect) => isRectInPolygon(rect, poly))
}

export default async function () {
    await readFile('09.txt', 'utf-8')
        .then(getPoly)
        .then(getRectangles)
        .then(r => console.log(r[0].originalArea))

    await readFile('09.txt', 'utf-8')
        .then(getPoly)
        .then(getLargestRectInPoly)
        .then(r => console.log(r!.originalArea))
}