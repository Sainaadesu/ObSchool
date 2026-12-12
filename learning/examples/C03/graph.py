from collections import deque
from graphlib import TopologicalSorter
from timeit import repeat
from structures import duplicate_pairwise, duplicate_set


def bfs(graph: dict[str, tuple[str, ...]], start: str) -> tuple[str, ...]:
    if start not in graph:
        raise ValueError("unknown start")
    queue = deque([start])
    seen = {start}
    order = ()
    while queue:
        node = queue.popleft()
        order = (*order, node)
        for child in graph[node]:
            if child not in graph:
                raise ValueError("edge points to an unknown node")
            if child not in seen:
                seen = seen | {child}
                queue.append(child)
    return order


def dfs(graph: dict[str, tuple[str, ...]], node: str, seen=frozenset()) -> frozenset[str]:
    if node in seen:
        return seen
    if node not in graph:
        raise ValueError("unknown node")
    visited = seen | {node}
    for child in graph[node]:
        visited = dfs(graph, child, visited)
    return visited


if __name__ == "__main__":
    graph = {"A": ("B", "C"), "B": ("D",), "C": ("D",), "D": ()}
    print(f"BFS={bfs(graph, 'A')}")
    print(f"DFS reachable={sorted(dfs(graph, 'A'))}")
    prerequisites = {"read": (), "clean": ("read",), "report": ("clean",)}
    print(f"tasks={tuple(TopologicalSorter(prerequisites).static_order())}")
    values = [str(n) for n in range(300)]
    assert duplicate_pairwise(values) == duplicate_set(values) is False
    for method in (duplicate_pairwise, duplicate_set):
        seconds = min(repeat(lambda: method(values), number=10, repeat=3))
        print(f"{method.__name__}: {seconds:.6f}s per 10 runs (machine dependent)")
