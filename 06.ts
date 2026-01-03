import { readFile } from 'node:fs/promises'

interface Problem {
    operator: '*' | '+'
    numbers: number[],
}

function getProblemsPt1(input: string): Problem[] {
    const lines = input.split('\n')
    const operators = lines.at(-1)?.split(/\s+/)
        .filter(operator => operator === '+' || operator === '*') || []
    const problems: Problem[] = operators.map((operator) => ({ operator, numbers: [] }))

    for (const line of lines.slice(0, -1)) {
        const numbers = line.split(/\s+/).filter(l => !!l.trim())
        for (let i = 0; i < numbers.length; i++) {
            problems[i].numbers.push(Number.parseInt(numbers[i], 10))
        }
    }

    return problems
}

function getProblemsPt2(input: string): Problem[] {
    const lines = input.split('\n')
    const problems: Problem[] = []
    const maxLineLength = Math.max(...lines.map(l => l.length))

    let numbers: number[] = []
    let operator: "+" | "*" = '+'
    for (let col = 0; col < maxLineLength; col++) {
        let columnContent = lines.slice(0, -1).map(line => line.at(col) ?? '').join('')

        if (!columnContent.trim()) {
            problems.push({ numbers, operator })
            numbers = []
            continue;
        }

        const lastLineCharacter = lines.at(-1)?.at(col)
        if (lastLineCharacter === '+' || lastLineCharacter === '*') {
            operator = lastLineCharacter
        }

        const number = Number.parseInt(columnContent, 10)
        numbers.push(number)
    }

    problems.push({ numbers, operator })
    return problems
}

function sum(numbers: number[]) {
    return numbers.reduce((sum, next) => sum + next, 0);
}

function multiply(numbers: number[]) {
    return numbers.reduce((sum, next) => sum * next, 1);
}

function solveProblem({ operator, numbers }: Problem) {
    return operator === '*' ? multiply(numbers) : sum(numbers);
}

export default async function () {
    await readFile('06.txt', 'utf-8')
        .then(getProblemsPt1)
        .then(problems => problems.map(solveProblem))
        .then(sum)
        .then(console.log)

    await readFile('06.txt', 'utf-8')
        .then(getProblemsPt2)
        .then(problems => problems.map(solveProblem))
        .then(sum)
        .then(console.log)
}