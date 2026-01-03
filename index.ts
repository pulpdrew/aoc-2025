import Day01 from './01'
import Day02 from './02'
import Day03 from './03'
import Day04 from './04'
import Day05 from './05'
import Day06 from './06'
import Day07 from './07'
import Day08 from './08'
import Day09 from './09'
import Day10 from './10'
import Day11 from './11'
import Day12 from './12'

const SOLUTIONS = [
    Day01,
    Day02,
    Day03,
    Day04,
    Day05,
    Day06,
    Day07,
    Day08,
    Day09,
    Day10,
    Day11,
    Day12,
]

async function runSolutions() {
    for (let day = 1; day <= SOLUTIONS.length; day++) {
        console.log(`===========Day ${day}===========`)
        await SOLUTIONS[day - 1]()
    }
}

runSolutions()