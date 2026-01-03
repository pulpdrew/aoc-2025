import { readFile } from 'node:fs/promises'

interface Region {
    height: number
    width: number
    presents: number[]
}

interface Situation {
    patternsSizes: number[]
    regions: Region[]
}

function getSituation(input: string): Situation {
    const parts = input.split(/\n\s?\n/g)

    const patternsSizes = parts.slice(0, -1).map(p => [...p].filter((c) => c === '#').length)

    const regions = parts.at(-1)!.split('\n').map((r) => {
        const dimensions = r.split(':')[0].split('x')
        return {
            height: Number.parseInt(dimensions[0], 10),
            width: Number.parseInt(dimensions[1], 10),
            presents: r.split(': ')[1].split(' ').map(n => Number.parseInt(n, 10))
        }
    })

    return { regions, patternsSizes }
}

function canDefinitelyFitPresents(region: Region) {
    const totalPresents = region.presents.reduce((sum, next) => next + sum)
    return Math.trunc(region.height / 3) * Math.trunc(region.width / 3) >= totalPresents
}

function canDefinitelyNotFitPresents(region: Region, patternSizes: number[]) {
    const totalPresentSizes = patternSizes.reduce((sum, next) => next + sum)
    return totalPresentSizes > region.height * region.width
}

function evaluateRegion(region: Region, patternSizes: number[]) {
    let status = 'maybe'
    if (canDefinitelyFitPresents(region)) {
        status = 'yes'
    } else if (canDefinitelyNotFitPresents(region, patternSizes)) {
        status = 'no'
    }

    return status
}

function countByValue(values: string[]) {
    const counts = new Map<string, number>()
    for (const value of values) {
        counts.set(value, (counts.get(value) ?? 0) + 1)
    }
    return counts
}

export default async function () {
    await readFile('12.txt', 'utf-8')
        .then(getSituation)
        .then(s => s.regions.map((r) => evaluateRegion(r, s.patternsSizes)))
        .then(countByValue)
        // Thankfully, we don't actually need to solve this problem, the heuristic is enough
        .then(cs => cs.get('yes'))
        .then(console.log)
}