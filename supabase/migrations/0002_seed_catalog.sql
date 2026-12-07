-- DSA Virtual Lab: seed catalog (8 categories, 17 experiments, simulations, Java examples).
-- Generated from the frontend catalog. Safe to re-run: rows are updated by slug.
-- Run 0001_schema.sql first.

insert into public.categories (slug, name, description, sort_order, is_published) values
  ('arrays', 'Arrays', 'Index-based storage and core array operations.', 1, true),
  ('stack', 'Stack', 'Last-in, first-out structures and their applications.', 2, true),
  ('queue', 'Queue', 'First-in, first-out structures, including circular queues.', 3, true),
  ('linked-lists', 'Linked Lists', 'Node-based lists with singly and doubly linked pointers.', 4, true),
  ('trees', 'Trees', 'Binary search trees, traversals and balancing.', 5, true),
  ('sorting', 'Sorting', 'Comparison-based sorting algorithms.', 6, true),
  ('searching-and-graphs', 'Searching and Graphs', 'Search strategies and graph traversal.', 7, true),
  ('hashing', 'Hashing', 'Hash functions and collision resolution.', 8, true)
on conflict (slug) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order, is_published = excluded.is_published;

insert into public.experiments (number, slug, category_id, title, aim, time_complexity, space_complexity, is_published)
select v.number, v.slug, c.id, v.title, v.aim, v.time_complexity, v.space_complexity, true
from (values
  (1, 'array-operations', 'arrays', 'Array Operations', 'Perform insert, delete, update and traversal on an array.', 'O(n) insert/delete, O(1) access', 'O(n)'),
  (2, 'stack', 'stack', 'Stack', 'Implement push, pop, peek with overflow and underflow handling.', 'O(1) per operation', 'O(n)'),
  (3, 'queue', 'queue', 'Queue', 'Implement enqueue, dequeue, front and rear.', 'O(1) per operation', 'O(n)'),
  (4, 'circular-queue', 'queue', 'Circular Queue', 'Implement a circular queue with full and empty conditions.', 'O(1) per operation', 'O(n)'),
  (5, 'singly-linked-list', 'linked-lists', 'Singly Linked List', 'Insert, delete and search nodes while updating pointers.', 'O(n) search, O(1) head insert', 'O(n)'),
  (6, 'doubly-linked-list', 'linked-lists', 'Doubly Linked List', 'Traverse forward and backward and maintain both pointers.', 'O(n) search, O(1) insert at known node', 'O(n)'),
  (7, 'binary-search-tree', 'trees', 'Binary Search Tree', 'Insert, delete and search nodes in a BST.', 'O(log n) average, O(n) worst', 'O(n)'),
  (8, 'tree-traversal', 'trees', 'Tree Traversal', 'Perform inorder, preorder and postorder traversals, plus AVL rotations.', 'O(n)', 'O(h) recursion depth'),
  (9, 'bubble-sort', 'sorting', 'Bubble Sort', 'Sort an array by repeatedly swapping adjacent out-of-order elements.', 'O(n²) worst, O(n) best', 'O(1)'),
  (10, 'selection-sort', 'sorting', 'Selection Sort', 'Sort by repeatedly selecting the minimum from the unsorted part.', 'O(n²)', 'O(1)'),
  (11, 'insertion-sort', 'sorting', 'Insertion Sort', 'Sort by inserting each element into its place in a sorted prefix.', 'O(n²) worst, O(n) best', 'O(1)'),
  (12, 'merge-sort', 'sorting', 'Merge Sort', 'Sort using divide-and-conquer with a merge step.', 'O(n log n)', 'O(n)'),
  (13, 'quick-sort', 'sorting', 'Quick Sort', 'Sort by partitioning around a pivot and recursing.', 'O(n log n) average, O(n²) worst', 'O(log n) average'),
  (14, 'linear-search', 'searching-and-graphs', 'Linear Search', 'Locate an element by scanning each position in turn.', 'O(n)', 'O(1)'),
  (15, 'binary-search', 'searching-and-graphs', 'Binary Search', 'Locate an element in a sorted array by halving the range.', 'O(log n)', 'O(1)'),
  (16, 'bfs-and-dfs', 'searching-and-graphs', 'BFS and DFS', 'Traverse a graph breadth-first and depth-first.', 'O(V + E)', 'O(V)'),
  (17, 'hashing', 'hashing', 'Hashing', 'Store keys with hash functions and resolve collisions by probing or chaining.', 'O(1) average, O(n) worst', 'O(n)')
) as v(number, slug, category_slug, title, aim, time_complexity, space_complexity)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do update set category_id = excluded.category_id, title = excluded.title, aim = excluded.aim,
  time_complexity = excluded.time_complexity, space_complexity = excluded.space_complexity, number = excluded.number, is_published = excluded.is_published;

insert into public.simulations (experiment_id, simulator_key)
select e.id, e.slug from public.experiments e
on conflict (experiment_id) do update set simulator_key = excluded.simulator_key;

-- Java examples: one default example per experiment. Re-running updates the source.
insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static int[] arr = new int[10];
    static int size = 0;

    static void insert(int index, int value) {
        if (size == arr.length) { System.out.println("Overflow: array is full"); return; }
        if (index < 0 || index > size) { System.out.println("Invalid index " + index); return; }
        for (int i = size; i > index; i--) arr[i] = arr[i - 1];
        arr[index] = value;
        size++;
    }

    static void delete(int index) {
        if (index < 0 || index >= size) { System.out.println("Invalid index " + index); return; }
        for (int i = index; i < size - 1; i++) arr[i] = arr[i + 1];
        size--;
    }

    static void update(int index, int value) {
        if (index < 0 || index >= size) { System.out.println("Invalid index " + index); return; }
        arr[index] = value;
    }

    static int search(int value) {
        for (int i = 0; i < size; i++) if (arr[i] == value) return i;
        return -1;
    }

    static void traverse() {
        System.out.println("Array: " + Arrays.toString(Arrays.copyOf(arr, size)));
    }

    public static void main(String[] args) {
        insert(0, 10); insert(1, 20); insert(1, 15); insert(3, 40);
        traverse();
        delete(2);
        traverse();
        update(0, 5);
        traverse();
        System.out.println("Index of 40: " + search(40));
        System.out.println("Index of 99: " + search(99));
    }
}
$java$, true from public.experiments where slug = 'array-operations'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static final int MAX = 5;
    static int[] stack = new int[MAX];
    static int top = -1;

    static void push(int value) {
        if (top == MAX - 1) { System.out.println("Overflow: cannot push " + value); return; }
        stack[++top] = value;
        System.out.println("Pushed " + value);
    }

    static void pop() {
        if (top == -1) { System.out.println("Underflow: stack is empty"); return; }
        System.out.println("Popped " + stack[top--]);
    }

    static void peek() {
        if (top == -1) { System.out.println("Stack is empty"); return; }
        System.out.println("Top is " + stack[top]);
    }

    public static void main(String[] args) {
        for (int v = 1; v <= 6; v++) push(v * 10);
        peek();
        pop();
        pop();
        peek();
        for (int i = 0; i < 4; i++) pop();
    }
}
$java$, true from public.experiments where slug = 'stack'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static final int MAX = 5;
    static int[] queue = new int[MAX];
    static int front = 0, rear = -1;

    static void enqueue(int value) {
        if (rear == MAX - 1) { System.out.println("Overflow: queue is full at the rear"); return; }
        queue[++rear] = value;
        System.out.println("Enqueued " + value);
    }

    static void dequeue() {
        if (front > rear) { System.out.println("Underflow: queue is empty"); return; }
        System.out.println("Dequeued " + queue[front++]);
    }

    static void printFront() {
        if (front > rear) System.out.println("Queue is empty");
        else System.out.println("Front is " + queue[front]);
    }

    static void printRear() {
        if (front > rear) System.out.println("Queue is empty");
        else System.out.println("Rear is " + queue[rear]);
    }

    public static void main(String[] args) {
        enqueue(5);
        enqueue(10);
        enqueue(15);
        printFront();
        printRear();
        dequeue();
        dequeue();
        printFront();
        enqueue(20);
        enqueue(25);
        enqueue(30);
        enqueue(35);
    }
}
$java$, true from public.experiments where slug = 'queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static final int MAX = 5;
    static int[] queue = new int[MAX];
    static int front = 0, rear = -1, count = 0;

    static void enqueue(int value) {
        if (count == MAX) { System.out.println("Full: cannot enqueue " + value); return; }
        rear = (rear + 1) % MAX;
        queue[rear] = value;
        count++;
        System.out.println("Enqueued " + value + " at index " + rear);
    }

    static void dequeue() {
        if (count == 0) { System.out.println("Empty: nothing to dequeue"); return; }
        System.out.println("Dequeued " + queue[front] + " from index " + front);
        front = (front + 1) % MAX;
        count--;
    }

    public static void main(String[] args) {
        for (int v = 1; v <= 5; v++) enqueue(v * 10);
        enqueue(60);
        dequeue();
        dequeue();
        enqueue(60);
        enqueue(70);
        dequeue();
        System.out.println("Front index " + front + ", rear index " + rear + ", count " + count);
    }
}
$java$, true from public.experiments where slug = 'circular-queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static class Node {
        int data;
        Node next;
        Node(int data) { this.data = data; }
    }

    static Node head = null;

    static void insertHead(int data) {
        Node n = new Node(data);
        n.next = head;
        head = n;
    }

    static void insertTail(int data) {
        Node n = new Node(data);
        if (head == null) { head = n; return; }
        Node cur = head;
        while (cur.next != null) cur = cur.next;
        cur.next = n;
    }

    static void deleteValue(int data) {
        if (head == null) { System.out.println("List is empty"); return; }
        if (head.data == data) { head = head.next; return; }
        Node prev = head;
        while (prev.next != null && prev.next.data != data) prev = prev.next;
        if (prev.next == null) { System.out.println(data + " not found"); return; }
        prev.next = prev.next.next;
    }

    static boolean search(int data) {
        for (Node cur = head; cur != null; cur = cur.next) if (cur.data == data) return true;
        return false;
    }

    static void print() {
        StringBuilder sb = new StringBuilder();
        for (Node cur = head; cur != null; cur = cur.next) sb.append(cur.data).append(" -> ");
        System.out.println(sb.append("NULL"));
    }

    public static void main(String[] args) {
        insertTail(20);
        insertTail(30);
        insertHead(10);
        insertTail(40);
        print();
        deleteValue(20);
        print();
        System.out.println("Search 30: " + search(30));
        System.out.println("Search 99: " + search(99));
        deleteValue(99);
    }
}
$java$, true from public.experiments where slug = 'singly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static class Node {
        int data;
        Node prev, next;
        Node(int data) { this.data = data; }
    }

    static Node head = null, tail = null;

    static void insertTail(int data) {
        Node n = new Node(data);
        if (head == null) { head = tail = n; return; }
        tail.next = n;
        n.prev = tail;
        tail = n;
    }

    static void insertHead(int data) {
        Node n = new Node(data);
        if (head == null) { head = tail = n; return; }
        n.next = head;
        head.prev = n;
        head = n;
    }

    static void deleteValue(int data) {
        Node cur = head;
        while (cur != null && cur.data != data) cur = cur.next;
        if (cur == null) { System.out.println(data + " not found"); return; }
        if (cur.prev != null) cur.prev.next = cur.next; else head = cur.next;
        if (cur.next != null) cur.next.prev = cur.prev; else tail = cur.prev;
    }

    static void printForward() {
        System.out.print("Forward:  ");
        for (Node cur = head; cur != null; cur = cur.next) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    static void printBackward() {
        System.out.print("Backward: ");
        for (Node cur = tail; cur != null; cur = cur.prev) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    public static void main(String[] args) {
        insertTail(20);
        insertTail(30);
        insertHead(10);
        insertTail(40);
        printForward();
        printBackward();
        deleteValue(30);
        printForward();
        printBackward();
    }
}
$java$, true from public.experiments where slug = 'doubly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static class Node {
        int key;
        Node left, right;
        Node(int key) { this.key = key; }
    }

    static Node insert(Node root, int key) {
        if (root == null) return new Node(key);
        if (key < root.key) root.left = insert(root.left, key);
        else if (key > root.key) root.right = insert(root.right, key);
        return root;
    }

    static boolean search(Node root, int key) {
        if (root == null) return false;
        if (key == root.key) return true;
        return key < root.key ? search(root.left, key) : search(root.right, key);
    }

    static Node minNode(Node node) {
        while (node.left != null) node = node.left;
        return node;
    }

    static Node delete(Node root, int key) {
        if (root == null) return null;
        if (key < root.key) root.left = delete(root.left, key);
        else if (key > root.key) root.right = delete(root.right, key);
        else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;
            Node succ = minNode(root.right);
            root.key = succ.key;
            root.right = delete(root.right, succ.key);
        }
        return root;
    }

    static void inorder(Node root) {
        if (root == null) return;
        inorder(root.left);
        System.out.print(root.key + " ");
        inorder(root.right);
    }

    public static void main(String[] args) {
        Node root = null;
        for (int k : new int[]{50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
        System.out.print("Inorder: ");
        inorder(root);
        System.out.println();
        System.out.println("Search 40: " + search(root, 40));
        System.out.println("Search 45: " + search(root, 45));
        root = delete(root, 30);
        System.out.print("After deleting 30: ");
        inorder(root);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'binary-search-tree'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int data) { this.data = data; }
    }

    static Node build() {
        Node root = new Node(1);
        root.left = new Node(2);
        root.right = new Node(3);
        root.left.left = new Node(4);
        root.left.right = new Node(5);
        root.right.right = new Node(6);
        return root;
    }

    static void inorder(Node n) {
        if (n == null) return;
        inorder(n.left);
        System.out.print(n.data + " ");
        inorder(n.right);
    }

    static void preorder(Node n) {
        if (n == null) return;
        System.out.print(n.data + " ");
        preorder(n.left);
        preorder(n.right);
    }

    static void postorder(Node n) {
        if (n == null) return;
        postorder(n.left);
        postorder(n.right);
        System.out.print(n.data + " ");
    }

    // Right rotation fixes a left-left imbalance. Returns the new subtree root.
    static Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;
        x.right = y;
        return x;
    }

    public static void main(String[] args) {
        Node root = build();
        System.out.print("Inorder:   ");
        inorder(root);
        System.out.println();
        System.out.print("Preorder:  ");
        preorder(root);
        System.out.println();
        System.out.print("Postorder: ");
        postorder(root);
        System.out.println();

        Node chain = new Node(30);
        chain.left = new Node(20);
        chain.left.left = new Node(10);
        Node fixed = rotateRight(chain);
        System.out.print("After LL rotation, root is " + fixed.data + ". Preorder: ");
        preorder(fixed);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'tree-traversal'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static void bubbleSort(int[] a) {
        int n = a.length;
        for (int pass = 0; pass < n - 1; pass++) {
            boolean swapped = false;
            for (int j = 0; j < n - pass - 1; j++) {
                if (a[j] > a[j + 1]) {
                    int tmp = a[j];
                    a[j] = a[j + 1];
                    a[j + 1] = tmp;
                    swapped = true;
                }
            }
            System.out.println("After pass " + (pass + 1) + ": " + Arrays.toString(a));
            if (!swapped) break;
        }
    }

    public static void main(String[] args) {
        int[] data = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Original: " + Arrays.toString(data));
        bubbleSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'bubble-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static void selectionSort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[min]) min = j;
            }
            if (min != i) {
                int tmp = a[i];
                a[i] = a[min];
                a[min] = tmp;
            }
            System.out.println("After pass " + (i + 1) + ": " + Arrays.toString(a));
        }
    }

    public static void main(String[] args) {
        int[] data = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Original: " + Arrays.toString(data));
        selectionSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'selection-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
            System.out.println("After inserting " + key + ": " + Arrays.toString(a));
        }
    }

    public static void main(String[] args) {
        int[] data = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Original: " + Arrays.toString(data));
        insertionSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'insertion-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static void mergeSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        merge(a, lo, mid, hi);
    }

    static void merge(int[] a, int lo, int mid, int hi) {
        int[] left = Arrays.copyOfRange(a, lo, mid + 1);
        int[] right = Arrays.copyOfRange(a, mid + 1, hi + 1);
        int i = 0, j = 0, k = lo;
        while (i < left.length && j < right.length) {
            a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
        }
        while (i < left.length) a[k++] = left[i++];
        while (j < right.length) a[k++] = right[j++];
    }

    public static void main(String[] args) {
        int[] data = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Original: " + Arrays.toString(data));
        mergeSort(data, 0, data.length - 1);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'merge-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Arrays;

public class Main {
    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }

    // Lomuto partition: the last element is the pivot.
    static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi];
        int i = lo - 1;
        for (int j = lo; j < hi; j++) {
            if (a[j] <= pivot) {
                i++;
                swap(a, i, j);
            }
        }
        swap(a, i + 1, hi);
        System.out.println("Pivot " + pivot + " placed at index " + (i + 1) + ": " + Arrays.toString(a));
        return i + 1;
    }

    static void swap(int[] a, int i, int j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
    }

    public static void main(String[] args) {
        int[] data = {64, 34, 25, 12, 22, 11, 90};
        System.out.println("Original: " + Arrays.toString(data));
        quickSort(data, 0, data.length - 1);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'quick-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    static int linearSearch(int[] a, int target) {
        for (int i = 0; i < a.length; i++) {
            System.out.println("Checking index " + i + ": " + a[i]);
            if (a[i] == target) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] data = {5, 12, 18, 23, 31, 42, 57, 66};
        int found = linearSearch(data, 31);
        System.out.println(found >= 0 ? "Found at index " + found : "Not found");
        found = linearSearch(data, 100);
        System.out.println(found >= 0 ? "Found at index " + found : "Not found");
    }
}
$java$, true from public.experiments where slug = 'linear-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$public class Main {
    // The array must be sorted.
    static int binarySearch(int[] a, int target) {
        int low = 0, high = a.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            System.out.println("low=" + low + " mid=" + mid + " high=" + high + " value=" + a[mid]);
            if (a[mid] == target) return mid;
            if (target < a[mid]) high = mid - 1;
            else low = mid + 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] data = {5, 12, 18, 23, 31, 42, 57, 66};
        int found = binarySearch(data, 31);
        System.out.println(found >= 0 ? "Found at index " + found : "Not found");
        found = binarySearch(data, 100);
        System.out.println(found >= 0 ? "Found at index " + found : "Not found");
    }
}
$java$, true from public.experiments where slug = 'binary-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

public class Main {
    static List<List<Integer>> adj = new ArrayList<>();

    static void addEdge(int u, int v) {
        adj.get(u).add(v);
        adj.get(v).add(u);
    }

    static void bfs(int start) {
        boolean[] visited = new boolean[adj.size()];
        Queue<Integer> queue = new LinkedList<>();
        visited[start] = true;
        queue.add(start);
        System.out.print("BFS: ");
        while (!queue.isEmpty()) {
            int u = queue.poll();
            System.out.print(u + " ");
            for (int v : adj.get(u)) {
                if (!visited[v]) {
                    visited[v] = true;
                    queue.add(v);
                }
            }
        }
        System.out.println();
    }

    static void dfs(int u, boolean[] visited) {
        visited[u] = true;
        System.out.print(u + " ");
        for (int v : adj.get(u)) {
            if (!visited[v]) dfs(v, visited);
        }
    }

    public static void main(String[] args) {
        int n = 6;
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        addEdge(0, 1);
        addEdge(0, 2);
        addEdge(1, 3);
        addEdge(2, 3);
        addEdge(3, 4);
        bfs(0);
        System.out.print("DFS: ");
        dfs(0, new boolean[n]);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'bfs-and-dfs'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

public class Main {
    static final int SIZE = 7;

    static int hash(int key) {
        return key % SIZE;
    }

    // Linear probing: -1 marks an empty slot.
    static int[] table = new int[SIZE];

    static void insertLinear(int key) {
        int h = hash(key);
        for (int i = 0; i < SIZE; i++) {
            int idx = (h + i) % SIZE;
            if (table[idx] == -1) {
                table[idx] = key;
                System.out.println(key + " -> slot " + idx);
                return;
            }
            System.out.println("Collision at slot " + idx + " for " + key);
        }
        System.out.println("Table full, cannot insert " + key);
    }

    static int searchLinear(int key) {
        int h = hash(key);
        for (int i = 0; i < SIZE; i++) {
            int idx = (h + i) % SIZE;
            if (table[idx] == -1) return -1;
            if (table[idx] == key) return idx;
        }
        return -1;
    }

    // Chaining: each bucket holds a list of keys.
    static List<List<Integer>> buckets = new ArrayList<>();

    static void insertChain(int key) {
        buckets.get(hash(key)).add(key);
        System.out.println(key + " added to bucket " + hash(key));
    }

    public static void main(String[] args) {
        Arrays.fill(table, -1);
        int[] keys = {10, 17, 24, 3, 31};

        System.out.println("-- Linear probing --");
        for (int k : keys) insertLinear(k);
        System.out.println("Search 24 at slot: " + searchLinear(24));

        System.out.println("-- Chaining --");
        for (int i = 0; i < SIZE; i++) buckets.add(new ArrayList<>());
        for (int k : keys) insertChain(k);
        System.out.println("Bucket 3 holds " + buckets.get(3));
    }
}
$java$, true from public.experiments where slug = 'hashing'
on conflict (experiment_id) where is_default do update set source = excluded.source;

