import { readFile } from 'node:fs/promises'

type Graph = Map<string, string[]>

function getGraph(input: string) {
    const racks = input.split('\n')
    return new Map(
        racks.map((l) => {
            const rackName = l.split(':')[0]
            const outputs = l.split(":")[1].split(' ').filter(o => !!o.trim())
            return [rackName, outputs]
        })
    )
}

function countPaths(
    start: string,
    end: string,
    graph: Graph,
    cache: Map<string, number> = new Map()
): number {
    if (start === end) return 1;

    const cacheKey = `${start}-${end}`
    if (cache.has(cacheKey))
        return cache.get(cacheKey)!

    const outputs = graph.get(start) ?? []
    const paths = outputs.reduce(
        (pathCount, output) => pathCount + countPaths(output, end, graph, cache),
        0
    )

    cache.set(cacheKey, paths)
    return paths
}

function countPathsThroughFftDac(
    start: string,
    end: string,
    graph: Graph,
) {
    const graphWithoutFft = new Map(graph)
    graphWithoutFft.delete('fft')

    const graphWithoutDac = new Map(graph)
    graphWithoutDac.delete('dac')

    const pathsStartToDac = countPaths(start, 'dac', graphWithoutFft)
    const pathsStartToFft = countPaths(start, 'fft', graphWithoutDac)
    const pathsDacToFft = countPaths('dac', 'fft', graph)
    const pathsFftToDac = countPaths('fft', 'dac', graph)
    const pathsDacToEnd = countPaths('dac', end, graphWithoutFft)
    const pathsFftToEnd = countPaths('fft', end, graphWithoutDac)

    return pathsStartToDac * pathsDacToFft * pathsFftToEnd +
        pathsStartToFft * pathsFftToDac * pathsDacToEnd
}

export default async function () {
    await readFile('11.txt', 'utf-8')
        .then(getGraph)
        .then(g => countPaths('you', 'out', g))
        .then(console.log)

    await readFile('11.txt', 'utf-8')
        .then(getGraph)
        .then(g => countPathsThroughFftDac('svr', 'out', g))
        .then(console.log)
}