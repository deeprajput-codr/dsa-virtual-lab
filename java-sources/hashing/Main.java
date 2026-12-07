import java.util.Scanner;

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
