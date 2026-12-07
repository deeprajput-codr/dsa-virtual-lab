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
