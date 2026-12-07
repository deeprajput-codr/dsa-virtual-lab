import java.util.Scanner;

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
