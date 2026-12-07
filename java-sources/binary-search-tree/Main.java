import java.util.Scanner;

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
