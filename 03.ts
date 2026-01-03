import { readFile } from 'node:fs/promises'

function getBanks(input: string) {
    return input.split('\n').map((line) => [...line].map((c) => Number.parseInt(c, 10)))
}

function findMaxJolts(n: number = 2) {
    return (bank: number[]) => {
        let jolts = 0
        let start = 0

        for (let i = 0; i < n; i++) {
            const bankPrefix = bank.slice(start, -(n - i - 1) || undefined)
            const maxDigit = Math.max(...bankPrefix)
            const maxDigitIndex = bankPrefix.indexOf(maxDigit)
            start += maxDigitIndex + 1
            jolts = jolts * 10 + maxDigit
        }

        return jolts
    }
}

function sum(numbers: number[]) {
    return numbers.reduce((sum, next) => sum + next, 0)
}

export default async function () {
    await readFile('03.txt', 'utf-8')
        .then(getBanks)
        .then(banks => banks.map(findMaxJolts(2)))
        .then(sum)
        .then(console.log)

    await readFile('03.txt', 'utf-8')
        .then(getBanks)
        .then(banks => banks.map(findMaxJolts(12)))
        .then(sum)
        .then(console.log)
}