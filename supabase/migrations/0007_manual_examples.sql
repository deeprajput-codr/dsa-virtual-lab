-- The 17 Java programs from the DSA Lab Manual. Run after 0006. Re-running updates each default example.

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n + 1];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Insertion
 System.out.print("\nEnter position for insertion (0 to " + n + "): ");
 int pos = sc.nextInt();
 System.out.print("Enter value to insert: ");
 int value = sc.nextInt();
 if (pos >= 0 && pos <= n) {
 for (int i = n; i > pos; i--) {
 arr[i] = arr[i - 1];
 }
 arr[pos] = value;
 n++;
 System.out.println("Array after insertion:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 } else {
 System.out.println("Invalid insertion position.");
 }
 // Deletion
 System.out.print("\nEnter position for deletion (0 to " + (n - 1) + "): ");
 int deletePos = sc.nextInt();
 if (deletePos >= 0 && deletePos < n) {
 for (int i = deletePos; i < n - 1; i++) {
 arr[i] = arr[i + 1];
 }
 n--;
 System.out.println("Array after deletion:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 } else {
 System.out.println("Invalid deletion position.");
 }
 // Traversal
 System.out.println("\nArray Traversal:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'array-operations'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Create stack
 System.out.print("Enter the size of stack: ");
 int size = sc.nextInt();
 int stack[] = new int[size];
 int top = -1;
 int choice;
 do {
 System.out.println("\n1. Push");
 System.out.println("2. Pop");
 System.out.println("3. Peek");
 System.out.println("4. Display");
 System.out.println("5. Exit");
 System.out.print("Enter your choice: ");
 choice = sc.nextInt();
 // Push operation
 if (choice == 1) {
 if (top == size - 1) {
 System.out.println("Stack is Full.");
 } else {
 System.out.print("Enter element: ");
 int value = sc.nextInt();
 top++;
 stack[top] = value;
 System.out.println("Element pushed successfully.");
 }
 }
 // Pop operation
 else if (choice == 2) {
 if (top == -1) {
 System.out.println("Stack is Empty.");
 } else {
 System.out.println("Popped element: " + stack[top]);
 top--;
 }
 }
 // Peek operation
 else if (choice == 3) {
 if (top == -1) {
 System.out.println("Stack is Empty.");
 } else {
 System.out.println("Top element: " + stack[top]);
 }
 }
 // Display stack
 else if (choice == 4) {
 if (top == -1) {
 System.out.println("Stack is Empty.");
 } else {
 System.out.println("Stack elements:");
 for (int i = top; i >= 0; i--) {
 System.out.println(stack[i]);
 }
 }
 }
 } while (choice != 5);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'stack'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Create queue
 System.out.print("Enter the size of queue: ");
 int size = sc.nextInt();
 int queue[] = new int[size];
 int front = -1, rear = -1;
 int choice;
 do {
 System.out.println("\n1. Enqueue");
 System.out.println("2. Dequeue");
 System.out.println("3. Display");
 System.out.println("4. Exit");
 System.out.print("Enter your choice: ");
 choice = sc.nextInt();
 // Enqueue operation
 if (choice == 1) {
 if (rear == size - 1) {
 System.out.println("Queue is Full.");
 } else {
 System.out.print("Enter element: ");
 int value = sc.nextInt();
 if (front == -1) {
 front = 0;
 }
 rear++;
 queue[rear] = value;
 System.out.println("Element inserted successfully.");
 }
 }
 // Dequeue operation
 else if (choice == 2) {
 if (front == -1 || front > rear) {
 System.out.println("Queue is Empty.");
 } else {
 System.out.println("Deleted element: " + queue[front]);
 front++;
 if (front > rear) {
 front = -1;
 rear = -1;
 }
 }
 }
 // Display queue
 else if (choice == 3) {
 if (front == -1) {
 System.out.println("Queue is Empty.");
 } else {
 System.out.println("Queue elements:");
 for (int i = front; i <= rear; i++) {
 System.out.print(queue[i] + " ");
 }
 System.out.println();
 }
 }
 } while (choice != 4);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Create circular queue
 System.out.print("Enter the size of circular queue: ");
 int size = sc.nextInt();
 int queue[] = new int[size];
 int front = -1, rear = -1;
 int choice;
 do {
 System.out.println("\n1. Enqueue");
 System.out.println("2. Dequeue");
 System.out.println("3. Display");
 System.out.println("4. Exit");
 System.out.print("Enter your choice: ");
 choice = sc.nextInt();
 // Enqueue operation
 if (choice == 1) {
 if ((rear + 1) % size == front) {
 System.out.println("Circular Queue is Full.");
 } else {
 System.out.print("Enter element: ");
 int value = sc.nextInt();
 if (front == -1) {
 front = 0;
 }
 rear = (rear + 1) % size;
 queue[rear] = value;
 System.out.println("Element inserted successfully.");
 }
 }
 // Dequeue operation
 else if (choice == 2) {
 if (front == -1) {
 System.out.println("Circular Queue is Empty.");
 } else {
 System.out.println("Deleted element: " + queue[front]);
 if (front == rear) {
 front = -1;
 rear = -1;
 } else {
 front = (front + 1) % size;
 }
 }
 }
 // Display circular queue
 else if (choice == 3) {
 if (front == -1) {
 System.out.println("Circular Queue is Empty.");
 } else {
 System.out.println("Queue elements:");
 int i = front;
 while (true) {
 System.out.print(queue[i] + " ");
 if (i == rear) {
 break;
 }
 i = (i + 1) % size;
 }
 System.out.println();
 }
 }
 } while (choice != 4);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'circular-queue'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static class Node {
 int data;
 Node next;
 Node(int value) {
 data = value;
 next = null;
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 Node head = null;
 int choice;
 do {
 System.out.println("\n1. Insert");
 System.out.println("2. Delete");
 System.out.println("3. Display");
 System.out.println("4. Exit");
 System.out.print("Enter your choice: ");
 choice = sc.nextInt();
 // Insert at end
 if (choice == 1) {
 System.out.print("Enter value: ");
 int value = sc.nextInt();
 Node newNode = new Node(value);
 if (head == null) {
 head = newNode;
 } else {
 Node temp = head;
 while (temp.next != null) {
 temp = temp.next;
 }
 temp.next = newNode;
 }
 System.out.println("Node inserted successfully.");
 }
 // Delete first node
 else if (choice == 2) {
 if (head == null) {
 System.out.println("Linked List is Empty.");
 } else {
 System.out.println("Deleted element: " + head.data);
 head = head.next;
 }
 }
 // Display linked list
 else if (choice == 3) {
 if (head == null) {
 System.out.println("Linked List is Empty.");
 } else {
 Node temp = head;
 System.out.println("Linked List:");
 while (temp != null) {
 System.out.print(temp.data + " -> ");
 temp = temp.next;
 }
 System.out.println("NULL");
 }
 }
 } while (choice != 4);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'singly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static class Node {
 int data;
 Node prev, next;
 Node(int value) {
 data = value;
 prev = null;
 next = null;
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 Node head = null;
 int choice;
 do {
 System.out.println("\n1. Insert");
 System.out.println("2. Delete");
 System.out.println("3. Display Forward");
 System.out.println("4. Display Backward");
 System.out.println("5. Exit");
 System.out.print("Enter your choice: ");
 choice = sc.nextInt();
 // Insert at end
 if (choice == 1) {
 System.out.print("Enter value: ");
 int value = sc.nextInt();
 Node newNode = new Node(value);
 if (head == null) {
 head = newNode;
 } else {
 Node temp = head;
 while (temp.next != null) {
 temp = temp.next;
 }
 temp.next = newNode;
 newNode.prev = temp;
 }
 System.out.println("Node inserted successfully.");
 }
 // Delete first node
 else if (choice == 2) {
 if (head == null) {
 System.out.println("Doubly Linked List is Empty.");
 } else {
 System.out.println("Deleted element: " + head.data);
 head = head.next;
 if (head != null) {
 head.prev = null;
 }
 }
 }
 // Display forward
 else if (choice == 3) {
 Node temp = head;
 if (temp == null) {
 System.out.println("Doubly Linked List is Empty.");
 } else {
 System.out.println("Forward List:");
 while (temp != null) {
 System.out.print(temp.data + " <-> ");
 temp = temp.next;
 }
 System.out.println("NULL");
 }
 }
 // Display backward
 else if (choice == 4) {
 Node temp = head;
 if (temp == null) {
 System.out.println("Doubly Linked List is Empty.");
 } else {
 while (temp.next != null) {
 temp = temp.next;
 }
 System.out.println("Backward List:");
 while (temp != null) {
 System.out.print(temp.data + " <-> ");
 temp = temp.prev;
 }
 System.out.println("NULL");
 }
 }
 } while (choice != 5);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'doubly-linked-list'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static class Node {
 int data;
 Node left, right;
 Node(int value) {
 data = value;
 left = null;
 right = null;
 }
 }

 static Node insert(Node root, int value) {
 if (root == null) {
 return new Node(value);
 }
 if (value < root.data) {
 root.left = insert(root.left, value);
 } else if (value > root.data) {
 root.right = insert(root.right, value);
 }
 return root;
 }

 static boolean search(Node root, int value) {
 if (root == null) {
 return false;
 }
 if (root.data == value) {
 return true;
 }
 if (value < root.data) {
 return search(root.left, value);
 } else {
 return search(root.right, value);
 }
 }

 static void inorder(Node root) {
 if (root != null) {
 inorder(root.left);
 System.out.print(root.data + " ");
 inorder(root.right);
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 Node root = null;
 System.out.print("Enter number of nodes: ");
 int n = sc.nextInt();
 // Insert nodes
 for (int i = 0; i < n; i++) {
 System.out.print("Enter value: ");
 int value = sc.nextInt();
 root = insert(root, value);
 }
 // Display BST
 System.out.println("BST Inorder Traversal:");
 inorder(root);
 // Search operation
 System.out.print("\nEnter value to search: ");
 int key = sc.nextInt();
 if (search(root, key)) {
 System.out.println("Element found in BST.");
 } else {
 System.out.println("Element not found in BST.");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'binary-search-tree'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static class Node {
 int data;
 Node left, right;
 Node(int value) {
 data = value;
 left = null;
 right = null;
 }
 }

 // Inorder: Left, Root, Right
 static void inorder(Node root) {
 if (root != null) {
 inorder(root.left);
 System.out.print(root.data + " ");
 inorder(root.right);
 }
 }

 // Preorder: Root, Left, Right
 static void preorder(Node root) {
 if (root != null) {
 System.out.print(root.data + " ");
 preorder(root.left);
 preorder(root.right);
 }
 }

 // Postorder: Left, Right, Root
 static void postorder(Node root) {
 if (root != null) {
 postorder(root.left);
 postorder(root.right);
 System.out.print(root.data + " ");
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Create tree nodes
 System.out.print("Enter root value: ");
 Node root = new Node(sc.nextInt());
 System.out.print("Enter left child of root (-1 for no child): ");
 int left = sc.nextInt();
 if (left != -1) {
 root.left = new Node(left);
 }
 System.out.print("Enter right child of root (-1 for no child): ");
 int right = sc.nextInt();
 if (right != -1) {
 root.right = new Node(right);
 }
 if (root.left != null) {
 System.out.print("Enter left child of " + root.left.data + " (-1 for no child): ");
 int value = sc.nextInt();
 if (value != -1) {
 root.left.left = new Node(value);
 }
 System.out.print("Enter right child of " + root.left.data + " (-1 for no child): ");
 value = sc.nextInt();
 if (value != -1) {
 root.left.right = new Node(value);
 }
 }
 if (root.right != null) {
 System.out.print("Enter left child of " + root.right.data + " (-1 for no child): ");
 int value = sc.nextInt();
 if (value != -1) {
 root.right.left = new Node(value);
 }
 System.out.print("Enter right child of " + root.right.data + " (-1 for no child): ");
 value = sc.nextInt();
 if (value != -1) {
 root.right.right = new Node(value);
 }
 }
 // Display traversals
 System.out.println("\nInorder Traversal:");
 inorder(root);
 System.out.println("\nPreorder Traversal:");
 preorder(root);
 System.out.println("\nPostorder Traversal:");
 postorder(root);
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'tree-traversal'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Bubble Sort
 for (int i = 0; i < n - 1; i++) {
 for (int j = 0; j < n - 1 - i; j++) {
 if (arr[j] > arr[j + 1]) {
 int temp = arr[j];
 arr[j] = arr[j + 1];
 arr[j + 1] = temp;
 }
 }
 }
 // Display sorted array
 System.out.println("\n\nSorted Array (Ascending Order):");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'bubble-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Selection Sort
 for (int i = 0; i < n - 1; i++) {
 int minIndex = i;
 // Find minimum element
 for (int j = i + 1; j < n; j++) {
 if (arr[j] < arr[minIndex]) {
 minIndex = j;
 }
 }
 // Swap minimum element
 int temp = arr[i];
 arr[i] = arr[minIndex];
 arr[minIndex] = temp;
 }
 // Display sorted array
 System.out.println("\n\nSorted Array (Ascending Order):");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'selection-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Insertion Sort
 for (int i = 1; i < n; i++) {
 int key = arr[i];
 int j = i - 1;
 // Shift greater elements
 while (j >= 0 && arr[j] > key) {
 arr[j + 1] = arr[j];
 j--;
 }
 arr[j + 1] = key;
 }
 // Display sorted array
 System.out.println("\n\nSorted Array (Ascending Order):");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'insertion-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static void merge(int arr[], int left, int mid, int right) {
 int n1 = mid - left + 1;
 int n2 = right - mid;
 int L[] = new int[n1];
 int R[] = new int[n2];
 // Copy data into temporary arrays
 for (int i = 0; i < n1; i++) {
 L[i] = arr[left + i];
 }
 for (int j = 0; j < n2; j++) {
 R[j] = arr[mid + 1 + j];
 }
 int i = 0, j = 0, k = left;
 // Merge both arrays
 while (i < n1 && j < n2) {
 if (L[i] <= R[j]) {
 arr[k] = L[i];
 i++;
 } else {
 arr[k] = R[j];
 j++;
 }
 k++;
 }
 // Copy remaining elements
 while (i < n1) {
 arr[k] = L[i];
 i++;
 k++;
 }
 while (j < n2) {
 arr[k] = R[j];
 j++;
 k++;
 }
 }

 static void mergeSort(int arr[], int left, int right) {
 if (left < right) {
 int mid = left + (right - left) / 2;
 mergeSort(arr, left, mid);
 mergeSort(arr, mid + 1, right);
 merge(arr, left, mid, right);
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Merge Sort
 mergeSort(arr, 0, n - 1);
 // Display sorted array
 System.out.println("\n\nSorted Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'merge-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static int partition(int arr[], int low, int high) {
 int pivot = arr[high];
 int i = low - 1;
 // Place smaller elements before pivot
 for (int j = low; j < high; j++) {
 if (arr[j] <= pivot) {
 i++;
 int temp = arr[i];
 arr[i] = arr[j];
 arr[j] = temp;
 }
 }
 // Place pivot at correct position
 int temp = arr[i + 1];
 arr[i + 1] = arr[high];
 arr[high] = temp;
 return i + 1;
 }

 static void quickSort(int arr[], int low, int high) {
 if (low < high) {
 int pi = partition(arr, low, high);
 quickSort(arr, low, pi - 1);
 quickSort(arr, pi + 1, high);
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Display original array
 System.out.println("\nOriginal Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 // Quick Sort
 quickSort(arr, 0, n - 1);
 // Display sorted array
 System.out.println("\n\nSorted Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'quick-sort'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get array elements
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Get search element
 System.out.print("Enter element to search: ");
 int key = sc.nextInt();
 int found = -1;
 // Linear Search
 for (int i = 0; i < n; i++) {
 if (arr[i] == key) {
 found = i;
 break;
 }
 }
 // Display result
 if (found != -1) {
 System.out.println("Element found at position: " + (found + 1));
 } else {
 System.out.println("Element not found.");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'linear-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get sorted array elements
 System.out.println("Enter elements in ascending order:");
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Get search element
 System.out.print("Enter element to search: ");
 int key = sc.nextInt();
 int low = 0;
 int high = n - 1;
 int found = -1;
 // Binary Search
 while (low <= high) {
 int mid = low + (high - low) / 2;
 if (arr[mid] == key) {
 found = mid;
 break;
 } else if (arr[mid] < key) {
 low = mid + 1;
 } else {
 high = mid - 1;
 }
 }
 // Display result
 if (found != -1) {
 System.out.println("Element found at position: " + (found + 1));
 } else {
 System.out.println("Element not found.");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'binary-search'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 static void bfs(int graph[][], int start, int n) {
 int queue[] = new int[n];
 boolean visited[] = new boolean[n];
 int front = 0, rear = 0;
 visited[start] = true;
 queue[rear++] = start;
 System.out.println("BFS Traversal:");
 while (front < rear) {
 int current = queue[front++];
 System.out.print(current + " ");
 for (int i = 0; i < n; i++) {
 if (graph[current][i] == 1 && !visited[i]) {
 visited[i] = true;
 queue[rear++] = i;
 }
 }
 }
 System.out.println();
 }

 static void dfs(int graph[][], boolean visited[], int current, int n) {
 visited[current] = true;
 System.out.print(current + " ");
 for (int i = 0; i < n; i++) {
 if (graph[current][i] == 1 && !visited[i]) {
 dfs(graph, visited, i, n);
 }
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 System.out.print("Enter number of vertices: ");
 int n = sc.nextInt();
 int graph[][] = new int[n][n];
 // Get adjacency matrix
 System.out.println("Enter adjacency matrix (0 or 1):");
 for (int i = 0; i < n; i++) {
 for (int j = 0; j < n; j++) {
 graph[i][j] = sc.nextInt();
 }
 }
 System.out.print("Enter starting vertex (0 to " + (n - 1) + "): ");
 int start = sc.nextInt();
 if (start >= 0 && start < n) {
 // Breadth First Search
 bfs(graph, start, n);
 // Depth First Search
 boolean visited[] = new boolean[n];
 System.out.println("DFS Traversal:");
 dfs(graph, visited, start, n);
 System.out.println();
 } else {
 System.out.println("Invalid starting vertex.");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'bfs-and-dfs'
on conflict (experiment_id) where is_default do update set source = excluded.source;

insert into public.code_examples (experiment_id, language, title, source, is_default)
select id, 'java', 'Main.java', $java$import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Create hash table
 System.out.print("Enter the size of hash table: ");
 int size = sc.nextInt();
 int table[] = new int[size];
 // Initialize table with -1
 for (int i = 0; i < size; i++) {
 table[i] = -1;
 }
 System.out.print("Enter number of elements: ");
 int n = sc.nextInt();
 // Insert elements using linear probing
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element: ");
 int value = sc.nextInt();
 int index = value % size;
 int count = 0;
 // Collision handling
 while (table[index] != -1 && count < size) {
 index = (index + 1) % size;
 count++;
 }
 if (count == size) {
 System.out.println("Hash table is Full. Element not inserted.");
 } else {
 table[index] = value;
 System.out.println("Element inserted at index: " + index);
 }
 }
 // Display hash table
 System.out.println("\nHash Table:");
 for (int i = 0; i < size; i++) {
 System.out.println("Index " + i + " : " + table[i]);
 }
 // Search operation
 System.out.print("\nEnter element to search: ");
 int key = sc.nextInt();
 int index = key % size;
 int count = 0;
 boolean found = false;
 while (table[index] != -1 && count < size) {
 if (table[index] == key) {
 found = true;
 break;
 }
 index = (index + 1) % size;
 count++;
 }
 if (found) {
 System.out.println("Element found at index: " + index);
 } else {
 System.out.println("Element not found.");
 }
 sc.close();
 }
}
$java$, true from public.experiments where slug = 'hashing'
on conflict (experiment_id) where is_default do update set source = excluded.source;

