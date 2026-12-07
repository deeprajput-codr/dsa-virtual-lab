-- Phase 9: simple question-and-answer Java examples for all 17 experiments.
-- Run after 0005. Re-running updates the source of each default example.

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Array Operations: you enter the array, then choose where to insert, delete and search.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Array Operations ===");

        System.out.println("How many elements? (default 4):");
        int n = sc.hasNextInt() ? sc.nextInt() : 4;
        int[] arr = new int[n + 5];
        int size = 0;
        for (int i = 0; i < n; i++) {
            System.out.println("Enter element " + (i + 1) + ":");
            arr[size] = sc.hasNextInt() ? sc.nextInt() : (i + 1) * 10;
            size++;
        }
        System.out.println("Array: " + Arrays.toString(Arrays.copyOf(arr, size)));

        System.out.println("Insert at which index? (default 1):");
        int index = sc.hasNextInt() ? sc.nextInt() : 1;
        System.out.println("Value to insert? (default 99):");
        int value = sc.hasNextInt() ? sc.nextInt() : 99;
        if (index < 0 || index > size) {
            System.out.println("Index " + index + " is not valid, nothing inserted.");
        } else {
            // Move every element from index onward one place to the right.
            for (int i = size; i > index; i--) arr[i] = arr[i - 1];
            arr[index] = value;
            size++;
            System.out.println("After inserting " + value + " at " + index + ": " + Arrays.toString(Arrays.copyOf(arr, size)));
        }

        System.out.println("Delete the element at which index? (default 0):");
        int del = sc.hasNextInt() ? sc.nextInt() : 0;
        if (del < 0 || del >= size) {
            System.out.println("Index " + del + " is not valid, nothing deleted.");
        } else {
            // Move every element after the deleted one one place to the left.
            for (int i = del; i < size - 1; i++) arr[i] = arr[i + 1];
            size--;
            System.out.println("After deleting index " + del + ": " + Arrays.toString(Arrays.copyOf(arr, size)));
        }

        System.out.println("Value to search for? (default 30):");
        int target = sc.hasNextInt() ? sc.nextInt() : 30;
        int found = -1;
        for (int i = 0; i < size; i++) {
            if (arr[i] == target) { found = i; break; }
        }
        System.out.println(found >= 0 ? target + " found at index " + found : target + " is not in the array");
    }
}
$java$, true from public.experiments where slug = 'array-operations'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Stack: last in, first out. You push values, then pop some and look at the top.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        final int MAX = 5;
        int[] stack = new int[MAX];
        int top = -1;
        System.out.println("=== Stack (maximum " + MAX + " elements) ===");

        System.out.println("How many values to push? (default 4):");
        int count = sc.hasNextInt() ? sc.nextInt() : 4;
        for (int i = 1; i <= count; i++) {
            System.out.println("Value " + i + " to push:");
            int v = sc.hasNextInt() ? sc.nextInt() : i * 10;
            if (top == MAX - 1) {
                System.out.println("Overflow! The stack is full, " + v + " was not pushed.");
            } else {
                stack[++top] = v;
                System.out.println("Pushed " + v + ". Top is now " + stack[top]);
            }
        }

        System.out.println("How many values to pop? (default 2):");
        int pops = sc.hasNextInt() ? sc.nextInt() : 2;
        for (int i = 0; i < pops; i++) {
            if (top == -1) {
                System.out.println("Underflow! The stack is empty.");
                break;
            }
            System.out.println("Popped " + stack[top--]);
        }

        if (top == -1) System.out.println("The stack is empty now.");
        else System.out.println("Top element is " + stack[top] + " (" + (top + 1) + " elements left)");
    }
}
$java$, true from public.experiments where slug = 'stack'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Queue: first in, first out. Values join at the rear and leave from the front.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        final int MAX = 5;
        int[] queue = new int[MAX];
        int front = 0, rear = -1;
        System.out.println("=== Queue (maximum " + MAX + " elements) ===");

        System.out.println("How many values to add? (default 3):");
        int count = sc.hasNextInt() ? sc.nextInt() : 3;
        for (int i = 1; i <= count; i++) {
            System.out.println("Value " + i + " to add at the rear:");
            int v = sc.hasNextInt() ? sc.nextInt() : i * 5;
            if (rear == MAX - 1) {
                System.out.println("Overflow! No space at the rear, " + v + " was not added.");
            } else {
                queue[++rear] = v;
                System.out.println("Added " + v);
            }
        }
        System.out.println(front > rear ? "Queue is empty" : "Front is " + queue[front] + ", rear is " + queue[rear]);

        System.out.println("How many values to remove from the front? (default 1):");
        int removes = sc.hasNextInt() ? sc.nextInt() : 1;
        for (int i = 0; i < removes; i++) {
            if (front > rear) {
                System.out.println("Underflow! The queue is empty.");
                break;
            }
            System.out.println("Removed " + queue[front++]);
        }

        System.out.println(front > rear ? "Queue is empty now." : "Remaining: front is " + queue[front] + ", rear is " + queue[rear]);
    }
}
$java$, true from public.experiments where slug = 'queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Circular Queue: the rear wraps around to the start when there is free space there.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        final int MAX = 5;
        int[] queue = new int[MAX];
        int front = 0, rear = -1, count = 0;
        System.out.println("=== Circular Queue (" + MAX + " slots) ===");

        System.out.println("How many values to add? (default 5):");
        int adds = sc.hasNextInt() ? sc.nextInt() : 5;
        for (int i = 1; i <= adds; i++) {
            System.out.println("Value " + i + " to add:");
            int v = sc.hasNextInt() ? sc.nextInt() : i * 10;
            if (count == MAX) {
                System.out.println("Full! " + v + " was not added.");
            } else {
                rear = (rear + 1) % MAX;
                queue[rear] = v;
                count++;
                System.out.println("Added " + v + " at index " + rear);
            }
        }

        System.out.println("How many values to remove? (default 2):");
        int removes = sc.hasNextInt() ? sc.nextInt() : 2;
        for (int i = 0; i < removes; i++) {
            if (count == 0) {
                System.out.println("Empty! Nothing to remove.");
                break;
            }
            System.out.println("Removed " + queue[front] + " from index " + front);
            front = (front + 1) % MAX;
            count--;
        }

        System.out.println("One more value to add? (default 60):");
        int last = sc.hasNextInt() ? sc.nextInt() : 60;
        if (count == MAX) {
            System.out.println("Full! " + last + " was not added.");
        } else {
            rear = (rear + 1) % MAX;
            queue[rear] = last;
            count++;
            System.out.println("Added " + last + " at index " + rear + " (wrapped around if needed)");
        }
        System.out.println("Front index " + front + ", rear index " + rear + ", values in use: " + count + " of " + MAX);
    }
}
$java$, true from public.experiments where slug = 'circular-queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Singly Linked List: each node points only to the next node.
public class Main {
    static class Node {
        int data;
        Node next;
        Node(int data) { this.data = data; }
    }

    static Node head = null;

    static void printList() {
        StringBuilder sb = new StringBuilder("List: ");
        for (Node cur = head; cur != null; cur = cur.next) sb.append(cur.data).append(" -> ");
        System.out.println(sb.append("NULL"));
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Singly Linked List ===");

        System.out.println("How many nodes to add at the end? (default 3):");
        int count = sc.hasNextInt() ? sc.nextInt() : 3;
        for (int i = 1; i <= count; i++) {
            System.out.println("Value for node " + i + ":");
            int v = sc.hasNextInt() ? sc.nextInt() : i * 10;
            Node n = new Node(v);
            if (head == null) head = n;
            else {
                Node cur = head;
                while (cur.next != null) cur = cur.next;
                cur.next = n;
            }
            System.out.println("Added " + v + " at the end");
        }
        printList();

        System.out.println("Value to insert at the head? (default 5):");
        int h = sc.hasNextInt() ? sc.nextInt() : 5;
        Node newHead = new Node(h);
        newHead.next = head;
        head = newHead;
        System.out.println("Inserted " + h + " at the head");
        printList();

        System.out.println("Value to delete? (default 20):");
        int d = sc.hasNextInt() ? sc.nextInt() : 20;
        if (head != null && head.data == d) {
            head = head.next;
            System.out.println("Deleted " + d);
        } else {
            Node prev = head;
            while (prev != null && prev.next != null && prev.next.data != d) prev = prev.next;
            if (prev != null && prev.next != null) {
                prev.next = prev.next.next;
                System.out.println("Deleted " + d);
            } else {
                System.out.println(d + " is not in the list");
            }
        }
        printList();

        System.out.println("Value to search for? (default 30):");
        int s = sc.hasNextInt() ? sc.nextInt() : 30;
        boolean found = false;
        for (Node cur = head; cur != null; cur = cur.next) {
            if (cur.data == s) { found = true; break; }
        }
        System.out.println(found ? s + " is in the list" : s + " is not in the list");
    }
}
$java$, true from public.experiments where slug = 'singly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Doubly Linked List: each node points to the next node and the previous node,
// so you can walk the list forward and backward.
public class Main {
    static class Node {
        int data;
        Node prev, next;
        Node(int data) { this.data = data; }
    }

    static Node head = null, tail = null;

    static void addAtTail(int v) {
        Node n = new Node(v);
        if (head == null) { head = tail = n; return; }
        tail.next = n;
        n.prev = tail;
        tail = n;
    }

    static void printForward() {
        System.out.print("Forward:  ");
        for (Node cur = head; cur != null; cur = cur.next) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    static void printBackward() {
        System.out.println("Backward:");
        for (Node cur = tail; cur != null; cur = cur.prev) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Doubly Linked List ===");

        System.out.println("How many nodes to add at the end? (default 4):");
        int count = sc.hasNextInt() ? sc.nextInt() : 4;
        for (int i = 1; i <= count; i++) {
            System.out.println("Value for node " + i + ":");
            int v = sc.hasNextInt() ? sc.nextInt() : i * 10;
            addAtTail(v);
            System.out.println("Added " + v);
        }
        printForward();
        printBackward();

        System.out.println("Value to delete? (default 30):");
        int d = sc.hasNextInt() ? sc.nextInt() : 30;
        Node cur = head;
        while (cur != null && cur.data != d) cur = cur.next;
        if (cur == null) {
            System.out.println(d + " is not in the list");
        } else {
            // Fix the pointers of the neighbours on both sides.
            if (cur.prev != null) cur.prev.next = cur.next; else head = cur.next;
            if (cur.next != null) cur.next.prev = cur.prev; else tail = cur.prev;
            System.out.println("Deleted " + d);
            printForward();
            printBackward();
        }
    }
}
$java$, true from public.experiments where slug = 'doubly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Binary Search Tree: smaller values go left, bigger values go right.
public class Main {
    static class Node {
        int key;
        Node left, right;
        Node(int key) { this.key = key; }
    }

    static Node insert(Node node, int key) {
        if (node == null) return new Node(key);
        if (key < node.key) node.left = insert(node.left, key);
        else if (key > node.key) node.right = insert(node.right, key);
        return node;
    }

    static boolean search(Node node, int key) {
        if (node == null) return false;
        if (key == node.key) return true;
        return key < node.key ? search(node.left, key) : search(node.right, key);
    }

    static Node delete(Node node, int key) {
        if (node == null) return null;
        if (key < node.key) node.left = delete(node.left, key);
        else if (key > node.key) node.right = delete(node.right, key);
        else {
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;
            // Two children: replace with the smallest value in the right side.
            Node succ = node.right;
            while (succ.left != null) succ = succ.left;
            node.key = succ.key;
            node.right = delete(node.right, succ.key);
        }
        return node;
    }

    static void inorder(Node node) {
        if (node == null) return;
        inorder(node.left);
        System.out.print(node.key + " ");
        inorder(node.right);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Binary Search Tree ===");
        int[] defaults = {50, 30, 70, 20, 40};

        System.out.println("How many values to insert? (default 5):");
        int count = sc.hasNextInt() ? sc.nextInt() : 5;
        Node root = null;
        for (int i = 0; i < count; i++) {
            System.out.println("Value " + (i + 1) + " to insert:");
            int v = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : 60 + i);
            root = insert(root, v);
        }
        System.out.println("Inorder (sorted) output:");
        inorder(root);
        System.out.println();

        System.out.println("Value to search for? (default 40):");
        int s = sc.hasNextInt() ? sc.nextInt() : 40;
        System.out.println(search(root, s) ? s + " is in the tree" : s + " is not in the tree");

        System.out.println("Value to delete? (default 30):");
        int d = sc.hasNextInt() ? sc.nextInt() : 30;
        root = delete(root, d);
        System.out.println("After deleting " + d + ", inorder:");
        inorder(root);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'binary-search-tree'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Tree Traversal: visit every node in three different orders.
public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int data) { this.data = data; }
    }

    static Node insert(Node n, int v) {
        if (n == null) return new Node(v);
        if (v < n.data) n.left = insert(n.left, v);
        else if (v > n.data) n.right = insert(n.right, v);
        return n;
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

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Tree Traversal ===");
        int[] defaults = {4, 2, 5, 1, 3};

        System.out.println("How many values to insert into the tree? (default 5):");
        int count = sc.hasNextInt() ? sc.nextInt() : 5;
        Node root = null;
        for (int i = 0; i < count; i++) {
            System.out.println("Value " + (i + 1) + ":");
            int v = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : 6 + i);
            root = insert(root, v);
        }

        System.out.println("Inorder   (left, root, right):");
        inorder(root);
        System.out.println();
        System.out.println("Preorder  (root, left, right):");
        preorder(root);
        System.out.println();
        System.out.println("Postorder (left, right, root):");
        postorder(root);
        System.out.println();
        System.out.println("Root is " + (root == null ? "empty" : String.valueOf(root.data)));
    }
}
$java$, true from public.experiments where slug = 'tree-traversal'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Bubble Sort: compare neighbours and swap them if they are in the wrong order.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Bubble Sort ===");
        int[] defaults = {64, 34, 25, 12, 22, 11, 90};

        System.out.println("How many numbers? (default 7):");
        int n = sc.hasNextInt() ? sc.nextInt() : 7;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Number " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Original: " + Arrays.toString(a));

        for (int pass = 0; pass < n - 1; pass++) {
            boolean swapped = false;
            for (int j = 0; j < n - pass - 1; j++) {
                if (a[j] > a[j + 1]) {
                    int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;
                    swapped = true;
                }
            }
            System.out.println("After pass " + (pass + 1) + ": " + Arrays.toString(a));
            if (!swapped) break;
        }
        System.out.println("Sorted:   " + Arrays.toString(a));
    }
}
$java$, true from public.experiments where slug = 'bubble-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Selection Sort: find the smallest value in the unsorted part and move it to the front.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Selection Sort ===");
        int[] defaults = {64, 34, 25, 12, 22, 11, 90};

        System.out.println("How many numbers? (default 7):");
        int n = sc.hasNextInt() ? sc.nextInt() : 7;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Number " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Original: " + Arrays.toString(a));

        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[min]) min = j;
            }
            int tmp = a[i]; a[i] = a[min]; a[min] = tmp;
            System.out.println("After pass " + (i + 1) + " (smallest moved to index " + i + "): " + Arrays.toString(a));
        }
        System.out.println("Sorted:   " + Arrays.toString(a));
    }
}
$java$, true from public.experiments where slug = 'selection-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Insertion Sort: take one value at a time and insert it into the sorted part on its left.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Insertion Sort ===");
        int[] defaults = {64, 34, 25, 12, 22, 11, 90};

        System.out.println("How many numbers? (default 7):");
        int n = sc.hasNextInt() ? sc.nextInt() : 7;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Number " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Original: " + Arrays.toString(a));

        for (int i = 1; i < n; i++) {
            int key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) {
                a[j + 1] = a[j];
                j--;
            }
            a[j + 1] = key;
            System.out.println("Inserted " + key + ": " + Arrays.toString(a));
        }
        System.out.println("Sorted:   " + Arrays.toString(a));
    }
}
$java$, true from public.experiments where slug = 'insertion-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Merge Sort: split the list in halves, sort each half, then merge the two sorted halves.
public class Main {
    static void mergeSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        merge(a, lo, mid, hi);
        System.out.println("Merged positions " + lo + " to " + hi + ": " + Arrays.toString(a));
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
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Merge Sort ===");
        int[] defaults = {64, 34, 25, 12, 22, 11, 90};

        System.out.println("How many numbers? (default 7):");
        int n = sc.hasNextInt() ? sc.nextInt() : 7;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Number " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Original: " + Arrays.toString(a));

        mergeSort(a, 0, n - 1);
        System.out.println("Sorted:   " + Arrays.toString(a));
    }
}
$java$, true from public.experiments where slug = 'merge-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Quick Sort: pick a pivot, put smaller values before it and bigger values after it, then repeat.
public class Main {
    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }

    // The last value is the pivot.
    static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi];
        int i = lo - 1;
        for (int j = lo; j < hi; j++) {
            if (a[j] <= pivot) {
                i++;
                int tmp = a[i]; a[i] = a[j]; a[j] = tmp;
            }
        }
        int tmp = a[i + 1]; a[i + 1] = a[hi]; a[hi] = tmp;
        System.out.println("Pivot " + pivot + " is now in its final place: " + Arrays.toString(a));
        return i + 1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Quick Sort ===");
        int[] defaults = {64, 34, 25, 12, 22, 11, 90};

        System.out.println("How many numbers? (default 7):");
        int n = sc.hasNextInt() ? sc.nextInt() : 7;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Number " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Original: " + Arrays.toString(a));

        quickSort(a, 0, n - 1);
        System.out.println("Sorted:   " + Arrays.toString(a));
    }
}
$java$, true from public.experiments where slug = 'quick-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Linear Search: check each value one by one, from the first to the last.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Linear Search ===");
        int[] defaults = {5, 12, 18, 23, 31, 42, 57, 66};

        System.out.println("How many values in the array? (default 8):");
        int n = sc.hasNextInt() ? sc.nextInt() : 8;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Value " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        System.out.println("Array: " + Arrays.toString(a));

        System.out.println("Value to search for? (default 31):");
        int target = sc.hasNextInt() ? sc.nextInt() : 31;

        int found = -1;
        for (int i = 0; i < n; i++) {
            System.out.println("Checking index " + i + ": " + a[i]);
            if (a[i] == target) {
                found = i;
                break;
            }
        }
        if (found >= 0) System.out.println(target + " found at index " + found);
        else System.out.println(target + " is not in the array");
    }
}
$java$, true from public.experiments where slug = 'linear-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Binary Search: look at the middle value and throw away the half that cannot contain the target.
// The array must be sorted, so this program sorts the values you enter first.
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Binary Search ===");
        int[] defaults = {5, 12, 18, 23, 31, 42, 57, 66};

        System.out.println("How many values? (default 8):");
        int n = sc.hasNextInt() ? sc.nextInt() : 8;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) {
            System.out.println("Value " + (i + 1) + ":");
            a[i] = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : i);
        }
        Arrays.sort(a);
        System.out.println("Sorted array: " + Arrays.toString(a));

        System.out.println("Value to search for? (default 31):");
        int target = sc.hasNextInt() ? sc.nextInt() : 31;

        int low = 0, high = n - 1, found = -1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            System.out.println("Low " + low + ", middle " + mid + " (value " + a[mid] + "), high " + high);
            if (a[mid] == target) { found = mid; break; }
            if (target < a[mid]) high = mid - 1;
            else low = mid + 1;
        }
        if (found >= 0) System.out.println(target + " found at index " + found);
        else System.out.println(target + " is not in the array");
    }
}
$java$, true from public.experiments where slug = 'binary-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// BFS and DFS: two ways to visit every node of a graph that is reachable from a start node.
public class Main {
    static List<List<Integer>> adj = new ArrayList<>();

    static void bfs(int start) {
        boolean[] visited = new boolean[adj.size()];
        Queue<Integer> queue = new LinkedList<>();
        visited[start] = true;
        queue.add(start);
        System.out.println("BFS order:");
        while (!queue.isEmpty()) {
            int u = queue.poll();
            System.out.print(u + " ");
            for (int v : adj.get(u)) {
                if (!visited[v]) { visited[v] = true; queue.add(v); }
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
        Scanner sc = new Scanner(System.in);
        System.out.println("=== BFS and DFS ===");
        int[] defU = {0, 0, 1, 2, 3};
        int[] defV = {1, 2, 3, 3, 4};

        System.out.println("How many nodes? (default 5):");
        int n = sc.hasNextInt() ? sc.nextInt() : 5;
        System.out.println("How many edges? (default 5):");
        int m = sc.hasNextInt() ? sc.nextInt() : 5;
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());

        for (int i = 0; i < m; i++) {
            System.out.println("Edge " + (i + 1) + " from node:");
            int u = sc.hasNextInt() ? sc.nextInt() : (i < defU.length ? defU[i] : 0);
            System.out.println("Edge " + (i + 1) + " to node:");
            int v = sc.hasNextInt() ? sc.nextInt() : (i < defV.length ? defV[i] : 0);
            if (u < 0 || v < 0 || u >= n || v >= n) {
                System.out.println("Edge " + u + " - " + v + " uses a node outside 0 to " + (n - 1) + ", so it is skipped.");
                continue;
            }
            adj.get(u).add(v);
            adj.get(v).add(u);
        }

        System.out.println("Start node? (default 0):");
        int start = sc.hasNextInt() ? sc.nextInt() : 0;
        if (start < 0 || start >= n) {
            System.out.println("Start node " + start + " is not valid, so 0 is used.");
            start = 0;
        }
        bfs(start);
        System.out.println("DFS order:");
        dfs(start, new boolean[n]);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'bfs-and-dfs'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Hashing: the hash of a key is key mod 7, which gives its home slot.
// If the slot is taken, linear probing moves to the next slot. Chaining keeps a list per slot.
public class Main {
    static final int SIZE = 7;

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("=== Hashing (table size " + SIZE + ", hash = key mod " + SIZE + ") ===");
        int[] defaults = {10, 17, 24, 3, 31};

        int[] table = new int[SIZE];
        Arrays.fill(table, -1);
        List<List<Integer>> chains = new ArrayList<>();
        for (int i = 0; i < SIZE; i++) chains.add(new ArrayList<>());

        System.out.println("How many keys to store? (default 5):");
        int n = sc.hasNextInt() ? sc.nextInt() : 5;
        for (int i = 0; i < n; i++) {
            System.out.println("Key " + (i + 1) + ":");
            int key = sc.hasNextInt() ? sc.nextInt() : (i < defaults.length ? defaults[i] : 40 + i);
            int home = key % SIZE;
            chains.get(home).add(key);
            int slot = home;
            int probes = 0;
            while (table[slot] != -1 && probes < SIZE) {
                slot = (slot + 1) % SIZE;
                probes++;
            }
            if (table[slot] == -1) {
                table[slot] = key;
                System.out.println("Key " + key + ": home slot " + home + ", stored in slot " + slot
                        + (probes > 0 ? " after " + probes + " collision(s)" : ""));
            } else {
                System.out.println("Key " + key + ": table is full, not stored");
            }
        }

        System.out.println("Linear probing table:");
        for (int i = 0; i < SIZE; i++) {
            System.out.println("  slot " + i + ": " + (table[i] == -1 ? "empty" : table[i]));
        }
        System.out.println("Chaining (keys with the same home slot share a list):");
        for (int i = 0; i < SIZE; i++) System.out.println("  slot " + i + ": " + chains.get(i));

        System.out.println("Key to search for? (default 24):");
        int target = sc.hasNextInt() ? sc.nextInt() : 24;
        int home = target % SIZE;
        int slot = home;
        boolean found = false;
        for (int probes = 0; probes < SIZE; probes++) {
            if (table[slot] == target) { found = true; break; }
            if (table[slot] == -1) break;
            slot = (slot + 1) % SIZE;
        }
        System.out.println(found ? target + " found in slot " + slot : target + " is not in the table");
    }
}
$java$, true from public.experiments where slug = 'hashing'
on conflict (experiment_id) where is_default do update set source = excluded.source;

