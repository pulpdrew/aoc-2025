
import { readFile } from 'node:fs/promises'

function getGrid(input: string) {
    return input
        .split('\n')
        .map((line) => [...line].map((c) => c === '@'))
}

function countAdjacentRolls(grid: boolean[][], row: number, col: number) {
    let count = 0;
    for (let i = row - 1; i <= row + 1; i++) {
        for (let j = col - 1; j <= col + 1; j++) {
            if ((i !== row || j !== col) && grid[i]?.[j]) count++
        }
    }

    return count
}

function removeAccessibleRolls(grid: boolean[][]) {
    const newGrid: boolean[][] = []
    let count = 0

    for (let i = 0; i < grid.length; i++) {
        newGrid.push([])
        for (let j = 0; j < grid[i].length; j++) {
            if (grid[i][j] && countAdjacentRolls(grid, i, j) < 4) {
                count++
                newGrid[i].push(false)
            } else {
                newGrid[i].push(grid[i][j])
            }
        }
    }

    return [newGrid, count] as const
}

function countRemovableRolls(grid: boolean[][]) {
    let count = 0

    let currentGrid = grid
    while (true) {
        const [newGrid, removedCount] = removeAccessibleRolls(currentGrid)
        if (removedCount === 0) break
        currentGrid = newGrid
        count += removedCount
    }

    return count
}

export default async function () {
    await readFile('04.txt', 'utf-8')
        .then(getGrid)
        .then((grid) => removeAccessibleRolls(grid)[1])
        .then(console.log)

    await readFile('04.txt', 'utf-8')
        .then(getGrid)
        .then(countRemovableRolls)
        .then(console.log)
}