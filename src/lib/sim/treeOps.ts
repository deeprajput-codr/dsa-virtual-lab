import type { Step } from "./types";

export interface TNode {
  value: number;
  left: TNode | null;
  right: TNode | null;
  height: number;
}

export interface TreeState {
  root: TNode | null;
  visited: number[];
}

export type TreeOp =
  | { kind: "insert"; value: number; avl: boolean }
  | { kind: "delete"; value: number }
  | { kind: "search"; value: number }
  | { kind: "inorder" }
  | { kind: "preorder" }
  | { kind: "postorder" };

export const MAX_TREE_NODES = 15;

export const height = (n: TNode | null): number => (n ? n.height : 0);
export const balanceFactor = (n: TNode): number => height(n.left) - height(n.right);
const update = (n: TNode) => {
  n.height = 1 + Math.max(height(n.left), height(n.right));
};
const leaf = (v: number): TNode => ({ value: v, left: null, right: null, height: 1 });

export function cloneTree(n: TNode | null): TNode | null {
  return n ? { value: n.value, left: cloneTree(n.left), right: cloneTree(n.right), height: n.height } : null;
}

export function countNodes(n: TNode | null): number {
  return n ? 1 + countNodes(n.left) + countNodes(n.right) : 0;
}

// Builds a starting tree with plain BST insertion, no steps recorded.
export function treeFromValues(values: number[]): TNode | null {
  const plain = (node: TNode | null, v: number): TNode => {
    if (!node) return leaf(v);
    if (v < node.value) node.left = plain(node.left, v);
    else if (v > node.value) node.right = plain(node.right, v);
    update(node);
    return node;
  };
  let root: TNode | null = null;
  for (const v of values) root = plain(root, v);
  return root;
}

// Functional rotations: they return a new subtree root and never mutate the old nodes,
// so every recorded snapshot stays correct.
function rotateRight(y: TNode): TNode {
  const x = y.left!;
  const newY: TNode = { value: y.value, left: x.right, right: y.right, height: 0 };
  update(newY);
  const newX: TNode = { value: x.value, left: x.left, right: newY, height: 0 };
  update(newX);
  return newX;
}

function rotateLeft(x: TNode): TNode {
  const y = x.right!;
  const newX: TNode = { value: x.value, left: x.left, right: y.left, height: 0 };
  update(newX);
  const newY: TNode = { value: y.value, left: newX, right: y.right, height: 0 };
  update(newY);
  return newY;
}

function caseName(n: TNode, f: number): string {
  if (f > 1) return balanceFactor(n.left!) >= 0 ? "LL" : "LR";
  return balanceFactor(n.right!) <= 0 ? "RR" : "RL";
}

function fixNode(n: TNode, f: number): TNode {
  if (f > 1 && balanceFactor(n.left!) >= 0) return rotateRight(n);
  if (f > 1) {
    n.left = rotateLeft(n.left!);
    return rotateRight(n);
  }
  if (balanceFactor(n.right!) <= 0) return rotateLeft(n);
  n.right = rotateRight(n.right!);
  return rotateLeft(n);
}

export function buildTreeSteps(initial: TreeState, op: TreeOp): Step<TreeState>[] {
  const steps: Step<TreeState>[] = [];
  let root = cloneTree(initial.root);
  let visited: number[] = [];

  const push = (highlight: number | null, title: string, explanation: string) =>
    steps.push({
      state: { root: cloneTree(root), visited: [...visited] },
      highlight,
      title,
      explanation,
    });

  push(
    null,
    "Initial tree",
    root ? `The tree has ${countNodes(root)} nodes. Root is ${root.value}.` : "The tree is empty.",
  );

  switch (op.kind) {
    case "insert": {
      const v = op.value;
      if (countNodes(root) >= MAX_TREE_NODES) {
        push(null, "Full", `The tree already has ${MAX_TREE_NODES} nodes.`);
        break;
      }

      // Walk down from the root, recording the path of ancestors.
      const path: TNode[] = [];
      let cur = root;
      let duplicate = false;
      while (cur) {
        if (v === cur.value) {
          push(cur.value, "Duplicate", `${v} already exists. Duplicates are not inserted.`);
          duplicate = true;
          break;
        }
        const goLeft = v < cur.value;
        push(cur.value, goLeft ? "Go left" : "Go right", `${v} is ${goLeft ? "less" : "greater"} than ${cur.value}, so move to the ${goLeft ? "left" : "right"} subtree.`);
        path.push(cur);
        cur = goLeft ? cur.left : cur.right;
      }
      if (duplicate) break;

      const parent = path.length ? path[path.length - 1] : null;
      const node = leaf(v);
      if (!parent) root = node;
      else if (v < parent.value) parent.left = node;
      else parent.right = node;
      push(v, "Attach", `${v} is attached as a leaf${parent ? ` under ${parent.value}` : " as the new root"}.`);

      // Update heights bottom-up. For AVL trees, check and fix balance at each ancestor.
      let rotated = false;
      for (let i = path.length - 1; i >= 0; i--) {
        const n = path[i];
        update(n);
        if (!op.avl) continue;
        const f = balanceFactor(n);
        if (f > 1 || f < -1) {
          const name = caseName(n, f);
          push(n.value, "Imbalance", `Node ${n.value} has balance factor ${f}. This is the ${name} case, so a ${name} rotation fixes it.`);
          const newSub = fixNode(n, f);
          const up = i > 0 ? path[i - 1] : null;
          if (!up) root = newSub;
          else if (up.left === n) up.left = newSub;
          else up.right = newSub;
          rotated = true;
          push(newSub.value, "Rotation", `${name} rotation done. ${newSub.value} is now the root of this subtree.`);
        }
      }

      const finalText = op.avl
        ? rotated
          ? `${v} inserted. The tree is balanced again, so every balance factor is -1, 0 or 1.`
          : `${v} inserted. All balance factors are already between -1 and 1, so no rotation was needed.`
        : `${v} inserted as a plain BST node. Balance factors may now be larger than 1, because BST insertion does not rebalance.`;
      push(v, "Insert complete", finalText);
      break;
    }

    case "delete": {
      const v = op.value;
      const path: TNode[] = [];
      let cur = root;
      while (cur) {
        if (v === cur.value) {
          push(cur.value, "Found", `${v} is found. It will be deleted.`);
          break;
        }
        const goLeft = v < cur.value;
        push(cur.value, goLeft ? "Go left" : "Go right", `${v} is ${goLeft ? "less" : "greater"} than ${cur.value}, so move to the ${goLeft ? "left" : "right"} subtree.`);
        path.push(cur);
        cur = goLeft ? cur.left : cur.right;
      }
      if (!cur) {
        push(null, "Not found", `${v} is not in the tree. Nothing is deleted.`);
        break;
      }

      const node = cur;
      const parent = path.length ? path[path.length - 1] : null;

      if (node.left && node.right) {
        // Two children: find the inorder successor (smallest value in the right subtree).
        const chain: TNode[] = [node];
        let succ = node.right;
        while (succ.left) {
          chain.push(succ);
          succ = succ.left;
        }
        push(succ.value, "Find successor", `${v} has two children. Its inorder successor is ${succ.value}, the smallest value in the right subtree.`);
        node.value = succ.value;
        push(node.value, "Copy successor", `Copy ${succ.value} into the node that held ${v}.`);

        const sp = chain[chain.length - 1];
        if (sp === node) node.right = succ.right;
        else sp.left = succ.right;

        const ancestors = [...path, ...chain];
        for (let i = ancestors.length - 1; i >= 0; i--) update(ancestors[i]);
        update(node);
        push(node.value, "Delete complete", `The successor node is removed. The tree is still ordered.`);
      } else {
        // Zero or one child: the child takes the node's place.
        const replacement = node.left ?? node.right;
        if (!parent) root = replacement;
        else if (parent.left === node) parent.left = replacement;
        else parent.right = replacement;
        for (let i = path.length - 1; i >= 0; i--) update(path[i]);
        push(null, "Delete complete", `${v} is removed${replacement ? `, and ${replacement.value} takes its place` : ""}.`);
      }
      break;
    }

    case "search": {
      const v = op.value;
      let cur = root;
      let found = false;
      while (cur) {
        if (v === cur.value) {
          push(cur.value, "Found", `${v} is found at this node.`);
          found = true;
          break;
        }
        const goLeft = v < cur.value;
        push(cur.value, goLeft ? "Go left" : "Go right", `${v} is ${goLeft ? "less" : "greater"} than ${cur.value}, so search the ${goLeft ? "left" : "right"} subtree.`);
        cur = goLeft ? cur.left : cur.right;
      }
      if (!found) push(null, "Not found", `${v} is not in the tree.`);
      break;
    }

    case "inorder":
    case "preorder":
    case "postorder": {
      const kind = op.kind;
      const order = kind === "inorder" ? "left, root, right" : kind === "preorder" ? "root, left, right" : "left, right, root";
      push(null, "Start traversal", `${kind[0].toUpperCase() + kind.slice(1)} traversal visits nodes in the order: ${order}.`);
      const visit = (n: TNode) => {
        visited.push(n.value);
        push(n.value, "Visit", `Visit ${n.value}.`);
      };
      const walk = (n: TNode | null) => {
        if (!n) return;
        if (kind === "preorder") visit(n);
        walk(n.left);
        if (kind === "inorder") visit(n);
        walk(n.right);
        if (kind === "postorder") visit(n);
      };
      walk(root);
      push(null, "Traversal complete", `Visited order: ${visited.length ? visited.join(", ") : "none"}.`);
      break;
    }
  }

  return steps;
}
