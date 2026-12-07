import java.util.Scanner;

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
