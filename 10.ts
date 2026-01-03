import { readFile } from 'node:fs/promises'

interface Machine {
    lights: boolean[]
    buttons: Set<number>[]
    joltages: number[]
}

function getMachines(input: string): Machine[] {
    const lines = input.split('\n').filter(l => !!l.trim())

    return lines.map(line => {
        const parts = line.split(' ')
        const lights = [...parts[0].slice(1, -1)].map(l => l === '#')
        const buttons = parts.slice(1, -1).map(wiringDiagram =>
            wiringDiagram.slice(1, -1).split(',').map(n =>
                Number.parseInt(n, 10)
            )
        ).map(ns => new Set([...ns]))
        const joltages = parts.at(-1)!
            .slice(1, -1)
            .split(',')
            .map(n => Number.parseInt(n, 10))

        return { lights, buttons, joltages }
    })
}

function booleanPermutations(n: number) {
    const permutations = []
    for (let p = 0; p < Math.pow(2, n); p++) {
        const digits: number[] = []
        permutations.push(digits)
        for (let digit = 0; digit < n; digit++) {
            if (Math.trunc(p / Math.pow(2, digit)) % 2 === 0) {
                digits.push(digit)
            }
        }
    }
    return permutations
}

function isValidButtonPressCombination(
    desiredLights: boolean[],
    buttons: Set<number>[],
    presses: number[]
) {
    const lights = desiredLights.map((_) => false)
    for (const press of presses) {
        const button = buttons[press]
        for (const light of button) {
            lights[light] = !lights[light]
        }
    }
    return lights.every((s, i) => s === desiredLights[i])
}

function getParity(joltages: number[]) {
    return joltages.map(j => j % 2 === 1)
}

function getButtonPressesToConfigureLights(machine: Machine) {
    const { buttons, lights: desiredLights } = machine
    return booleanPermutations(buttons.length)
        .filter((presses) => isValidButtonPressCombination(desiredLights, machine.buttons, presses))
}

function getMinButtonPressesToConfigureJoltages(machine: Machine, cache: Map<string, number> = new Map()): number {
    if (machine.joltages.every(j => j == 0)) {
        return 0
    }

    const cacheKey = machine.joltages.join(',')
    if (cache.has(cacheKey)) return cache.get(cacheKey)!

    // Find the combinations of buttons we could press to get the desired joltage parity
    const parity = getParity(machine.joltages)
    const buttonCombosToGetParity = getButtonPressesToConfigureLights({
        ...machine,
        lights: parity,
    })
    buttonCombosToGetParity.sort((a, b) => a.length - b.length)

    // There are no ways to achieve the given parity
    if (buttonCombosToGetParity.length === 0) {
        return Infinity
    }

    let minPresses = Infinity
    for (const buttonCombo of buttonCombosToGetParity) {
        // Press the buttons and find the remaining joltage requirements
        const remainingJoltages = [...machine.joltages]
        for (const buttonIndex of buttonCombo) {
            for (const joltageIndex of machine.buttons[buttonIndex]) {
                remainingJoltages[joltageIndex]--
            }
        }

        if (remainingJoltages.some(j => j < 0)) continue;

        // Divide the (all even) remaining joltages in half
        const halfRemainingJoltages = remainingJoltages.map(j => j / 2)
        const minRemaining = getMinButtonPressesToConfigureJoltages({
            ...machine,
            joltages: halfRemainingJoltages
        }, cache)

        // Keep track of the minimum required presses
        const totalPresses = buttonCombo.length + 2 * minRemaining
        if (totalPresses < minPresses) {
            minPresses = totalPresses
        }
    }

    cache.set(cacheKey, minPresses)
    return minPresses
}

function sumMinPressCounts(presses: number[][][]) {
    return presses.map(ps => Math.min(...ps.map(p => p.length)))
        .reduce((sum, next) => sum + next, 0)
}

function sum(presses: number[]) {
    return presses.reduce((sum, next) => sum + next, 0)
}

export default async function () {
    await readFile('10.txt', 'utf-8')
        .then(getMachines)
        .then((ms) => ms.map(getButtonPressesToConfigureLights))
        .then(sumMinPressCounts)
        .then(console.log)

    await readFile('10.txt', 'utf-8')
        .then(getMachines)
        .then((ms) => ms.map((machine) => getMinButtonPressesToConfigureJoltages(machine)))
        .then(sum)
        .then(console.log)
}