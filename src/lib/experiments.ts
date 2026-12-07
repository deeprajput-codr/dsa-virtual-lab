// Static catalog for Phase 1. In Phase 5 this moves to the `categories` and
// `experiments` tables in Supabase, and admins manage it from the dashboard.

export type CategorySlug =
  | "arrays"
  | "stack"
  | "queue"
  | "linked-lists"
  | "trees"
  | "sorting"
  | "searching-and-graphs"
  | "hashing";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
}

export interface Experiment {
  id: number;
  slug: string;
  title: string;
  category: CategorySlug;
  aim: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export const CATEGORIES: Category[] = [
  { slug: "arrays", name: "Arrays", description: "Index-based storage and core array operations." },
  { slug: "stack", name: "Stack", description: "Last-in, first-out structures and their applications." },
  { slug: "queue", name: "Queue", description: "First-in, first-out structures, including circular queues." },
  { slug: "linked-lists", name: "Linked Lists", description: "Node-based lists with singly and doubly linked pointers." },
  { slug: "trees", name: "Trees", description: "Binary search trees, traversals and balancing." },
  { slug: "sorting", name: "Sorting", description: "Comparison-based sorting algorithms." },
  { slug: "searching-and-graphs", name: "Searching and Graphs", description: "Search strategies and graph traversal." },
  { slug: "hashing", name: "Hashing", description: "Hash functions and collision resolution." },
];

export const EXPERIMENTS: Experiment[] = [
  { id: 1, slug: "array-operations", title: "Array Operations", category: "arrays", aim: "Perform insert, delete, update and traversal on an array.", timeComplexity: "O(n) insert/delete, O(1) access", spaceComplexity: "O(n)" },
  { id: 2, slug: "stack", title: "Stack", category: "stack", aim: "Implement push, pop, peek with overflow and underflow handling.", timeComplexity: "O(1) per operation", spaceComplexity: "O(n)" },
  { id: 3, slug: "queue", title: "Queue", category: "queue", aim: "Implement enqueue, dequeue, front and rear.", timeComplexity: "O(1) per operation", spaceComplexity: "O(n)" },
  { id: 4, slug: "circular-queue", title: "Circular Queue", category: "queue", aim: "Implement a circular queue with full and empty conditions.", timeComplexity: "O(1) per operation", spaceComplexity: "O(n)" },
  { id: 5, slug: "singly-linked-list", title: "Singly Linked List", category: "linked-lists", aim: "Insert, delete and search nodes while updating pointers.", timeComplexity: "O(n) search, O(1) head insert", spaceComplexity: "O(n)" },
  { id: 6, slug: "doubly-linked-list", title: "Doubly Linked List", category: "linked-lists", aim: "Traverse forward and backward and maintain both pointers.", timeComplexity: "O(n) search, O(1) insert at known node", spaceComplexity: "O(n)" },
  { id: 7, slug: "binary-search-tree", title: "Binary Search Tree", category: "trees", aim: "Insert, delete and search nodes in a BST.", timeComplexity: "O(log n) average, O(n) worst", spaceComplexity: "O(n)" },
  { id: 8, slug: "tree-traversal", title: "Tree Traversal", category: "trees", aim: "Perform inorder, preorder and postorder traversals, plus AVL rotations.", timeComplexity: "O(n)", spaceComplexity: "O(h) recursion depth" },
  { id: 9, slug: "bubble-sort", title: "Bubble Sort", category: "sorting", aim: "Sort an array by repeatedly swapping adjacent out-of-order elements.", timeComplexity: "O(n²) worst, O(n) best", spaceComplexity: "O(1)" },
  { id: 10, slug: "selection-sort", title: "Selection Sort", category: "sorting", aim: "Sort by repeatedly selecting the minimum from the unsorted part.", timeComplexity: "O(n²)", spaceComplexity: "O(1)" },
  { id: 11, slug: "insertion-sort", title: "Insertion Sort", category: "sorting", aim: "Sort by inserting each element into its place in a sorted prefix.", timeComplexity: "O(n²) worst, O(n) best", spaceComplexity: "O(1)" },
  { id: 12, slug: "merge-sort", title: "Merge Sort", category: "sorting", aim: "Sort using divide-and-conquer with a merge step.", timeComplexity: "O(n log n)", spaceComplexity: "O(n)" },
  { id: 13, slug: "quick-sort", title: "Quick Sort", category: "sorting", aim: "Sort by partitioning around a pivot and recursing.", timeComplexity: "O(n log n) average, O(n²) worst", spaceComplexity: "O(log n) average" },
  { id: 14, slug: "linear-search", title: "Linear Search", category: "searching-and-graphs", aim: "Locate an element by scanning each position in turn.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
  { id: 15, slug: "binary-search", title: "Binary Search", category: "searching-and-graphs", aim: "Locate an element in a sorted array by halving the range.", timeComplexity: "O(log n)", spaceComplexity: "O(1)" },
  { id: 16, slug: "bfs-and-dfs", title: "BFS and DFS", category: "searching-and-graphs", aim: "Traverse a graph breadth-first and depth-first.", timeComplexity: "O(V + E)", spaceComplexity: "O(V)" },
  { id: 17, slug: "hashing", title: "Hashing", category: "hashing", aim: "Store keys with hash functions and resolve collisions by probing or chaining.", timeComplexity: "O(1) average, O(n) worst", spaceComplexity: "O(n)" },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getExperimentBySlug(slug: string): Experiment | undefined {
  return EXPERIMENTS.find((e) => e.slug === slug);
}

export function experimentsInCategory(slug: CategorySlug): Experiment[] {
  return EXPERIMENTS.filter((e) => e.category === slug);
}
