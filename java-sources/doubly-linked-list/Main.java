import java.util.Scanner;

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
