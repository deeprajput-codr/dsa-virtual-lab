import java.util.Scanner;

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
