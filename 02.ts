import { readFile } from 'node:fs/promises'

type Range = [number, number]

function getRanges(input: string) {
    return input.split(',').map((line) => [
        Number.parseInt(line.substring(0, line.indexOf('-'))),
        Number.parseInt(line.substring(line.indexOf('-') + 1)),
    ] satisfies Range)
}

function getInvalidIdsPart1([lower, upper]: Range) {
    const minDigits = Math.floor(Math.log10(lower)) + 1
    const maxDigits = Math.floor(Math.log10(upper)) + 1

    let invalids = new Set<number>()
    for (let totalDigits = minDigits; totalDigits <= maxDigits; totalDigits++) {
        if (totalDigits % 2 > 0) continue;

        const prefixDigits = totalDigits / 2
        const minPrefix = Math.pow(10, prefixDigits - 1)
        const maxPrefix = minPrefix * 10 - 1

        for (let prefix = minPrefix; prefix <= maxPrefix; prefix++) {
            const id = prefix + prefix * Math.pow(10, prefixDigits)
            if (id >= lower && id <= upper) {
                invalids.add(id)
            }
        }
    }

    return [...invalids]
}

function getInvalidIdsPart2([lower, upper]: Range) {
    const minDigits = Math.floor(Math.log10(lower)) + 1
    const maxDigits = Math.floor(Math.log10(upper)) + 1

    let invalids = new Set<number>()
    for (let totalDigits = minDigits; totalDigits <= maxDigits; totalDigits++) {
        for (let prefixDigits = 1; prefixDigits <= totalDigits / 2; prefixDigits++) {
            if (totalDigits % prefixDigits != 0) continue;

            const repetitions = totalDigits / prefixDigits;
            const minPrefix = Math.pow(10, prefixDigits - 1)
            const maxPrefix = minPrefix * 10 - 1

            for (let prefix = minPrefix; prefix <= maxPrefix; prefix++) {
                let id = prefix
                for (let r = 1; r < repetitions; r++) {
                    id = id * Math.pow(10, prefixDigits) + prefix
                }

                if (id >= lower && id <= upper) {
                    invalids.add(id)
                }
            }
        }
    }

    return [...invalids]
}

function sumInvalids(invalids: number[][]) {
    return invalids.flat().reduce((sum, next) => sum + next, 0)
}

export default async function () {
    await readFile('02.txt', 'utf-8')
        .then(getRanges)
        .then(ranges => ranges.map(getInvalidIdsPart1))
        .then(sumInvalids)
        .then(console.log)

    await readFile('02.txt', 'utf-8')
        .then(getRanges)
        .then(ranges => ranges.map(getInvalidIdsPart2))
        .then(sumInvalids)
        .then(console.log)
}