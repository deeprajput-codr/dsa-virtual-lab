-- Phase 8: command-driven Java examples. Re-running updates the source of each default example.
-- Run after 0002_seed_catalog.sql.

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line):
//   insert <index> <value>   delete <index>   update <index> <value>
//   search <value>           traverse
// Empty input runs the demo commands.
public class Main {
    static int[] arr = new int[10];
    static int size = 0;
    static final List<String> DEMO = List.of("insert 0 10", "insert 1 20", "insert 1 15", "insert 3 40",
            "traverse", "delete 2", "traverse", "update 0 5", "traverse", "search 40", "search 99");

    static void insert(int index, int value) {
        if (size == arr.length) { System.out.println("Overflow: array is full"); return; }
        if (index < 0 || index > size) { System.out.println("Invalid index " + index); return; }
        for (int i = size; i > index; i--) arr[i] = arr[i - 1];
        arr[index] = value;
        size++;
        System.out.println("Inserted " + value + " at " + index);
    }

    static void delete(int index) {
        if (index < 0 || index >= size) { System.out.println("Invalid index " + index); return; }
        System.out.println("Deleted " + arr[index] + " from " + index);
        for (int i = index; i < size - 1; i++) arr[i] = arr[i + 1];
        size--;
    }

    static void update(int index, int value) {
        if (index < 0 || index >= size) { System.out.println("Invalid index " + index); return; }
        arr[index] = value;
        System.out.println("Updated index " + index + " to " + value);
    }

    static int search(int value) {
        for (int i = 0; i < size; i++) if (arr[i] == value) return i;
        return -1;
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insert" -> insert(Integer.parseInt(p[1]), Integer.parseInt(p[2]));
            case "delete" -> delete(Integer.parseInt(p[1]));
            case "update" -> update(Integer.parseInt(p[1]), Integer.parseInt(p[2]));
            case "search" -> System.out.println("Index of " + p[1] + ": " + search(Integer.parseInt(p[1])));
            case "traverse" -> System.out.println("Array: " + Arrays.toString(Arrays.copyOf(arr, size)));
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the numbers"); }
        }
    }
}
$java$, true from public.experiments where slug = 'array-operations'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): push <value>   pop   peek
// Empty input runs the demo commands.
public class Main {
    static final int MAX = 5;
    static int[] stack = new int[MAX];
    static int top = -1;
    static final List<String> DEMO = List.of("push 10", "push 20", "push 30", "push 40", "push 50", "push 60",
            "peek", "pop", "pop", "peek", "pop", "pop", "pop", "pop");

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
        if (top == -1) System.out.println("Stack is empty");
        else System.out.println("Top is " + stack[top]);
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "push" -> push(Integer.parseInt(p[1]));
            case "pop" -> pop();
            case "peek" -> peek();
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'stack'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): enqueue <value>   dequeue   front   rear
// Empty input runs the demo commands.
public class Main {
    static final int MAX = 5;
    static int[] queue = new int[MAX];
    static int front = 0, rear = -1;
    static final List<String> DEMO = List.of("enqueue 5", "enqueue 10", "enqueue 15", "front", "rear",
            "dequeue", "dequeue", "front", "enqueue 20", "enqueue 25", "enqueue 30", "enqueue 35");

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

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "enqueue" -> enqueue(Integer.parseInt(p[1]));
            case "dequeue" -> dequeue();
            case "front" -> printFront();
            case "rear" -> printRear();
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): enqueue <value>   dequeue   status
// Empty input runs the demo commands.
public class Main {
    static final int MAX = 5;
    static int[] queue = new int[MAX];
    static int front = 0, rear = -1, count = 0;
    static final List<String> DEMO = List.of("enqueue 10", "enqueue 20", "enqueue 30", "enqueue 40", "enqueue 50",
            "enqueue 60", "dequeue", "dequeue", "enqueue 60", "enqueue 70", "dequeue", "status");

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

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "enqueue" -> enqueue(Integer.parseInt(p[1]));
            case "dequeue" -> dequeue();
            case "status" -> System.out.println("Front index " + front + ", rear index " + rear + ", count " + count);
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'circular-queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): insertHead <value>   insertTail <value>   delete <value>   search <value>   print
// Empty input runs the demo commands.
public class Main {
    static class Node {
        int data;
        Node next;
        Node(int data) { this.data = data; }
    }

    static Node head = null;
    static final List<String> DEMO = List.of("insertTail 20", "insertTail 30", "insertHead 10", "insertTail 40",
            "print", "delete 20", "print", "search 30", "search 99", "delete 99");

    static void insertHead(int data) {
        Node n = new Node(data);
        n.next = head;
        head = n;
        System.out.println("Inserted " + data + " at head");
    }

    static void insertTail(int data) {
        Node n = new Node(data);
        if (head == null) { head = n; return; }
        Node cur = head;
        while (cur.next != null) cur = cur.next;
        cur.next = n;
        System.out.println("Inserted " + data + " at tail");
    }

    static void deleteValue(int data) {
        if (head == null) { System.out.println("List is empty"); return; }
        if (head.data == data) { head = head.next; System.out.println("Deleted " + data); return; }
        Node prev = head;
        while (prev.next != null && prev.next.data != data) prev = prev.next;
        if (prev.next == null) { System.out.println(data + " not found"); return; }
        prev.next = prev.next.next;
        System.out.println("Deleted " + data);
    }

    static void search(int data) {
        for (Node cur = head; cur != null; cur = cur.next) {
            if (cur.data == data) { System.out.println(data + " found"); return; }
        }
        System.out.println(data + " not found");
    }

    static void print() {
        StringBuilder sb = new StringBuilder();
        for (Node cur = head; cur != null; cur = cur.next) sb.append(cur.data).append(" -> ");
        System.out.println(sb.append("NULL"));
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insertHead" -> insertHead(Integer.parseInt(p[1]));
            case "insertTail" -> insertTail(Integer.parseInt(p[1]));
            case "delete" -> deleteValue(Integer.parseInt(p[1]));
            case "search" -> search(Integer.parseInt(p[1]));
            case "print" -> print();
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'singly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): insertHead <value>   insertTail <value>   delete <value>   forward   backward
// Empty input runs the demo commands.
public class Main {
    static class Node {
        int data;
        Node prev, next;
        Node(int data) { this.data = data; }
    }

    static Node head = null, tail = null;
    static final List<String> DEMO = List.of("insertTail 20", "insertTail 30", "insertHead 10", "insertTail 40",
            "forward", "backward", "delete 30", "forward", "backward");

    static void insertTail(int data) {
        Node n = new Node(data);
        if (head == null) { head = tail = n; return; }
        tail.next = n;
        n.prev = tail;
        tail = n;
        System.out.println("Inserted " + data + " at tail");
    }

    static void insertHead(int data) {
        Node n = new Node(data);
        if (head == null) { head = tail = n; return; }
        n.next = head;
        head.prev = n;
        head = n;
        System.out.println("Inserted " + data + " at head");
    }

    static void deleteValue(int data) {
        Node cur = head;
        while (cur != null && cur.data != data) cur = cur.next;
        if (cur == null) { System.out.println(data + " not found"); return; }
        if (cur.prev != null) cur.prev.next = cur.next; else head = cur.next;
        if (cur.next != null) cur.next.prev = cur.prev; else tail = cur.prev;
        System.out.println("Deleted " + data);
    }

    static void forward() {
        System.out.print("Forward:  ");
        for (Node cur = head; cur != null; cur = cur.next) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    static void backward() {
        System.out.print("Backward: ");
        for (Node cur = tail; cur != null; cur = cur.prev) System.out.print(cur.data + " <-> ");
        System.out.println("NULL");
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insertHead" -> insertHead(Integer.parseInt(p[1]));
            case "insertTail" -> insertTail(Integer.parseInt(p[1]));
            case "delete" -> deleteValue(Integer.parseInt(p[1]));
            case "forward" -> forward();
            case "backward" -> backward();
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'doubly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): insert <value>   delete <value>   search <value>   inorder
// Empty input runs the demo commands.
public class Main {
    static class Node {
        int key;
        Node left, right;
        Node(int key) { this.key = key; }
    }

    static Node root = null;
    static final List<String> DEMO = List.of("insert 50", "insert 30", "insert 70", "insert 20", "insert 40",
            "insert 60", "insert 80", "inorder", "search 40", "search 45", "delete 30", "inorder");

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

    static Node minNode(Node node) {
        while (node.left != null) node = node.left;
        return node;
    }

    static Node delete(Node node, int key) {
        if (node == null) return null;
        if (key < node.key) node.left = delete(node.left, key);
        else if (key > node.key) node.right = delete(node.right, key);
        else {
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;
            Node succ = minNode(node.right);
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

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insert" -> root = insert(root, Integer.parseInt(p[1]));
            case "delete" -> root = delete(root, Integer.parseInt(p[1]));
            case "search" -> System.out.println("Search " + p[1] + ": " + search(root, Integer.parseInt(p[1])));
            case "inorder" -> { System.out.print("Inorder: "); inorder(root); System.out.println(); }
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'binary-search-tree'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): insert <value>   inorder   preorder   postorder   llrotate
// llrotate shows a right rotation that fixes a left-left imbalance (used by AVL trees).
// Empty input runs the demo commands.
public class Main {
    static class Node {
        int data;
        Node left, right;
        Node(int data) { this.data = data; }
    }

    static Node root = null;
    static final List<String> DEMO = List.of("insert 4", "insert 2", "insert 5", "insert 1", "insert 3", "insert 6",
            "inorder", "preorder", "postorder", "llrotate");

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

    // Right rotation: returns the new subtree root.
    static Node rotateRight(Node y) {
        Node x = y.left;
        y.left = x.right;
        x.right = y;
        return x;
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insert" -> root = insert(root, Integer.parseInt(p[1]));
            case "inorder" -> { System.out.print("Inorder:   "); inorder(root); System.out.println(); }
            case "preorder" -> { System.out.print("Preorder:  "); preorder(root); System.out.println(); }
            case "postorder" -> { System.out.print("Postorder: "); postorder(root); System.out.println(); }
            case "llrotate" -> {
                Node chain = new Node(30);
                chain.left = new Node(20);
                chain.left.left = new Node(10);
                Node fixed = rotateRight(chain);
                System.out.print("After LL rotation, root is " + fixed.data + ". Preorder: ");
                preorder(fixed);
                System.out.println();
            }
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'tree-traversal'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one line of numbers separated by spaces or commas, for example: 64 34 25 12
// Empty input sorts the demo array.
public class Main {
    static void bubbleSort(int[] a) {
        int n = a.length;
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
    }

    static int[] readNumbers(int[] fallback) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) return Arrays.stream(l.split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        }
        return fallback;
    }

    public static void main(String[] args) {
        int[] data = readNumbers(new int[]{64, 34, 25, 12, 22, 11, 90});
        System.out.println("Original: " + Arrays.toString(data));
        bubbleSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'bubble-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one line of numbers separated by spaces or commas, for example: 64 34 25 12
// Empty input sorts the demo array.
public class Main {
    static void selectionSort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
            if (min != i) { int tmp = a[i]; a[i] = a[min]; a[min] = tmp; }
            System.out.println("After pass " + (i + 1) + ": " + Arrays.toString(a));
        }
    }

    static int[] readNumbers(int[] fallback) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) return Arrays.stream(l.split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        }
        return fallback;
    }

    public static void main(String[] args) {
        int[] data = readNumbers(new int[]{64, 34, 25, 12, 22, 11, 90});
        System.out.println("Original: " + Arrays.toString(data));
        selectionSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'selection-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one line of numbers separated by spaces or commas, for example: 64 34 25 12
// Empty input sorts the demo array.
public class Main {
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i];
            int j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
            a[j + 1] = key;
            System.out.println("After inserting " + key + ": " + Arrays.toString(a));
        }
    }

    static int[] readNumbers(int[] fallback) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) return Arrays.stream(l.split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        }
        return fallback;
    }

    public static void main(String[] args) {
        int[] data = readNumbers(new int[]{64, 34, 25, 12, 22, 11, 90});
        System.out.println("Original: " + Arrays.toString(data));
        insertionSort(data);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'insertion-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one line of numbers separated by spaces or commas, for example: 64 34 25 12
// Empty input sorts the demo array.
public class Main {
    static void mergeSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int mid = (lo + hi) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        merge(a, lo, mid, hi);
        System.out.println("Merged " + lo + ".." + hi + ": " + Arrays.toString(a));
    }

    static void merge(int[] a, int lo, int mid, int hi) {
        int[] left = Arrays.copyOfRange(a, lo, mid + 1);
        int[] right = Arrays.copyOfRange(a, mid + 1, hi + 1);
        int i = 0, j = 0, k = lo;
        while (i < left.length && j < right.length) a[k++] = left[i] <= right[j] ? left[i++] : right[j++];
        while (i < left.length) a[k++] = left[i++];
        while (j < right.length) a[k++] = right[j++];
    }

    static int[] readNumbers(int[] fallback) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) return Arrays.stream(l.split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        }
        return fallback;
    }

    public static void main(String[] args) {
        int[] data = readNumbers(new int[]{64, 34, 25, 12, 22, 11, 90});
        System.out.println("Original: " + Arrays.toString(data));
        mergeSort(data, 0, data.length - 1);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'merge-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one line of numbers separated by spaces or commas, for example: 64 34 25 12
// Empty input sorts the demo array.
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
            if (a[j] <= pivot) { i++; swap(a, i, j); }
        }
        swap(a, i + 1, hi);
        System.out.println("Pivot " + pivot + " placed at index " + (i + 1) + ": " + Arrays.toString(a));
        return i + 1;
    }

    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    static int[] readNumbers(int[] fallback) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) return Arrays.stream(l.split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        }
        return fallback;
    }

    public static void main(String[] args) {
        int[] data = readNumbers(new int[]{64, 34, 25, 12, 22, 11, 90});
        System.out.println("Original: " + Arrays.toString(data));
        quickSort(data, 0, data.length - 1);
        System.out.println("Sorted:   " + Arrays.toString(data));
    }
}
$java$, true from public.experiments where slug = 'quick-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: first line is the array (numbers separated by spaces or commas).
// Each following line is a value to search for. Empty input uses the demo values.
public class Main {
    static int linearSearch(int[] a, int target) {
        for (int i = 0; i < a.length; i++) {
            System.out.println("Checking index " + i + ": " + a[i]);
            if (a[i] == target) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        List<String> lines = new ArrayList<>();
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        if (lines.isEmpty()) lines = List.of("5 12 18 23 31 42 57 66", "31", "100");

        int[] data = Arrays.stream(lines.get(0).split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        System.out.println("Array: " + Arrays.toString(data));
        for (String t : lines.subList(1, lines.size())) {
            int target = Integer.parseInt(t.trim());
            int found = linearSearch(data, target);
            System.out.println(found >= 0 ? target + " found at index " + found : target + " not found");
        }
    }
}
$java$, true from public.experiments where slug = 'linear-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: first line is the array (numbers separated by spaces or commas). The array is sorted automatically.
// Each following line is a value to search for. Empty input uses the demo values.
public class Main {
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
        List<String> lines = new ArrayList<>();
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        if (lines.isEmpty()) lines = List.of("5 12 18 23 31 42 57 66", "31", "100");

        int[] data = Arrays.stream(lines.get(0).split("[\\s,]+")).mapToInt(Integer::parseInt).toArray();
        Arrays.sort(data);
        System.out.println("Sorted array: " + Arrays.toString(data));
        for (String t : lines.subList(1, lines.size())) {
            int target = Integer.parseInt(t.trim());
            int found = binarySearch(data, target);
            System.out.println(found >= 0 ? target + " found at index " + found : target + " not found");
        }
    }
}
$java$, true from public.experiments where slug = 'binary-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input: one edge per line as two node numbers, for example "0 1" (undirected).
// A line "start <node>" chooses the starting node. Empty input uses the demo graph.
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
                if (!visited[v]) { visited[v] = true; queue.add(v); }
            }
        }
        System.out.println();
    }

    static void dfs(int u, boolean[] visited) {
        visited[u] = true;
        System.out.print(u + " ");
        for (int v : adj.get(u)) if (!visited[v]) dfs(v, visited);
    }

    public static void main(String[] args) {
        List<String> lines = new ArrayList<>();
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        if (lines.isEmpty()) lines = List.of("0 1", "0 2", "1 3", "2 3", "3 4", "start 0");

        int start = 0;
        List<int[]> edges = new ArrayList<>();
        int maxNode = 0;
        for (String l : lines) {
            if (l.startsWith("start")) { start = Integer.parseInt(l.split("\\s+")[1]); continue; }
            String[] p = l.split("\\s+");
            int u = Integer.parseInt(p[0]), v = Integer.parseInt(p[1]);
            edges.add(new int[]{u, v});
            maxNode = Math.max(maxNode, Math.max(u, v));
        }
        for (int i = 0; i <= maxNode; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) addEdge(e[0], e[1]);
        System.out.println("Nodes: 0 to " + maxNode + ", edges: " + edges.size() + ", start: " + start);

        bfs(start);
        System.out.print("DFS: ");
        dfs(start, new boolean[adj.size()]);
        System.out.println();
    }
}
$java$, true from public.experiments where slug = 'bfs-and-dfs'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.*;

// Input commands (one per line): insert <key>   search <key>   print
// Keys are stored in a table of 7 slots (hash = key mod 7) using linear probing,
// and in 7 buckets using chaining. Empty input runs the demo commands.
public class Main {
    static final int SIZE = 7;
    static int[] table = new int[SIZE];
    static List<List<Integer>> buckets = new ArrayList<>();
    static final List<String> DEMO = List.of("insert 10", "insert 17", "insert 24", "insert 3", "insert 31",
            "search 24", "search 99", "print");

    static int hash(int key) { return key % SIZE; }

    static void insert(int key) {
        int h = hash(key);
        buckets.get(h).add(key);
        for (int i = 0; i < SIZE; i++) {
            int idx = (h + i) % SIZE;
            if (table[idx] == -1) {
                table[idx] = key;
                System.out.println(key + " -> slot " + idx + " (hash " + h + ")");
                return;
            }
            System.out.println("Collision at slot " + idx + " for " + key);
        }
        System.out.println("Table full, cannot insert " + key);
    }

    static void search(int key) {
        int h = hash(key);
        for (int i = 0; i < SIZE; i++) {
            int idx = (h + i) % SIZE;
            if (table[idx] == -1) break;
            if (table[idx] == key) { System.out.println(key + " found at slot " + idx); return; }
        }
        System.out.println(key + " not found");
    }

    static void print() {
        System.out.println("Linear probing table:");
        for (int i = 0; i < SIZE; i++) System.out.println("  slot " + i + ": " + (table[i] == -1 ? "empty" : table[i]));
        System.out.println("Chaining buckets:");
        for (int i = 0; i < SIZE; i++) System.out.println("  bucket " + i + ": " + buckets.get(i));
    }

    static void run(String line) {
        String[] p = line.split("\\s+");
        switch (p[0]) {
            case "insert" -> insert(Integer.parseInt(p[1]));
            case "search" -> search(Integer.parseInt(p[1]));
            case "print" -> print();
            default -> System.out.println("Unknown command: " + line);
        }
    }

    static List<String> readCommands(List<String> demo) {
        Scanner sc = new Scanner(System.in);
        List<String> lines = new ArrayList<>();
        while (sc.hasNextLine()) {
            String l = sc.nextLine().trim();
            if (!l.isEmpty()) lines.add(l);
        }
        return lines.isEmpty() ? demo : lines;
    }

    public static void main(String[] args) {
        Arrays.fill(table, -1);
        for (int i = 0; i < SIZE; i++) buckets.add(new ArrayList<>());
        for (String c : readCommands(DEMO)) {
            try { run(c); }
            catch (RuntimeException e) { System.out.println("Could not run '" + c + "': check the value"); }
        }
    }
}
$java$, true from public.experiments where slug = 'hashing'
on conflict (experiment_id) where is_default do update set source = excluded.source;

