
import { readFile } from 'node:fs/promises'

interface Ingredients {
    freshRanges: [number, number][],
    available: number[]
}

function getIngredients(input: string): Ingredients {
    const lines = input.split('\n')
    const emptyLineIndex = lines.findIndex(line => !line.trim())

    const rangeLines = lines.slice(0, emptyLineIndex)
    const freshRanges = rangeLines.map(line => line.split('-').map((l) => Number.parseInt(l, 10)) as [number, number])

    const availableLines = lines.slice(emptyLineIndex + 1)
    const available = availableLines.map((l) => Number.parseInt(l, 10))

    return { freshRanges, available }
}

function isInRange([lower, upper]: [number, number], n: number) {
    return n >= lower && n <= upper
}

function rangesOverlap([l1, u1]: [number, number], [l2, u2]: [number, number]) {
    return (l1 >= l2 && l1 <= u2) || (u1 >= l2 && u1 <= u2) || (l2 >= l1 && l2 <= u1) || (u2 >= l1 && u2 <= u1)
}

function countFreshIngredients({ freshRanges, available }: Ingredients) {
    return available
        .filter((n) => freshRanges.some((range) => isInRange(range, n)))
        .length
}

function combineRanges({ freshRanges }: Ingredients) {
    let combinedRanges: [number, number][] = []
    for (const nextRange of freshRanges) {
        const combinedRange = combinedRanges
            .filter((cr) => rangesOverlap(cr, nextRange))
            .reduce(([combinedLower, combinedUpper], [nextLower, nextUpper]) => [
                Math.min(combinedLower, nextLower),
                Math.max(combinedUpper, nextUpper),
            ], nextRange)
        const nonOverlappingRanges = combinedRanges
            .filter((cr) => !rangesOverlap(cr, nextRange))
        combinedRanges = [combinedRange, ...nonOverlappingRanges]
    }

    return combinedRanges
}

function sumRangeSizes(ranges: [number, number][]) {
    return ranges.reduce((sum, [lower, upper]) => sum + (upper - lower + 1), 0);
}

export default async function () {
    await readFile('05.txt', 'utf-8')
        .then(getIngredients)
        .then(countFreshIngredients)
        .then(console.log)

    await readFile('05.txt', 'utf-8')
        .then(getIngredients)
        .then(combineRanges)
        .then(sumRangeSizes)
        .then(console.log)
}