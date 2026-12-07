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
