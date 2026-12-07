import java.util.Scanner;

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
