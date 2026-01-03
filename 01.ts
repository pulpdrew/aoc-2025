import { readFile } from 'node:fs/promises'

interface Instruction {
    direction: 'L' | 'R',
    count: number
}

function getInstructions(input: string) {
    return input.split('\n').map((line) => ({
        direction: line.at(0) === 'L' ? 'L' as const : 'R' as const,
        count: Number.parseInt(line.substring(1)),
    }))
}

function countZeros(instructions: Instruction[]) {
    return instructions.reduce(({ current, landedOnZeroCount, crossedZeroCount }, inst) => {
        const next = (inst.direction === 'L' ? current - inst.count : current + inst.count)
        const nextMod = (next % 100 < 0) ? (next % 100 + 100) : (next % 100)

        const isCurrentlyOnZero = current === 0
        const isNextZero = nextMod === 0
        const timesCrossedZeroDueToCount = Math.abs(Math.trunc(next / 100))
        const isCrossingZeroDueToDirection = !isCurrentlyOnZero && Math.sign(next / current) < 1

        const timesCrossed0 = timesCrossedZeroDueToCount + (isCrossingZeroDueToDirection ? 1 : 0)

        return {
            current: nextMod,
            landedOnZeroCount: landedOnZeroCount + (isNextZero ? 1 : 0),
            crossedZeroCount: crossedZeroCount + timesCrossed0,
        }
    }, { current: 50, landedOnZeroCount: 0, crossedZeroCount: 0 })
}

export default async function () {
    await readFile('01.txt', 'utf-8')
        .then(getInstructions)
        .then(countZeros)
        .then(console.log)
}