import java.util.Scanner;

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
