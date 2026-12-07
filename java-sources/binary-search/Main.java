import java.util.Scanner;

public class Main {
 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 // Get array size
 System.out.print("Enter the size of array: ");
 int n = sc.nextInt();
 int arr[] = new int[n];
 // Get sorted array elements
 System.out.println("Enter elements in ascending order:");
 for (int i = 0; i < n; i++) {
 System.out.print("Enter element " + (i + 1) + ": ");
 arr[i] = sc.nextInt();
 }
 // Get search element
 System.out.print("Enter element to search: ");
 int key = sc.nextInt();
 int low = 0;
 int high = n - 1;
 int found = -1;
 // Binary Search
 while (low <= high) {
 int mid = low + (high - low) / 2;
 if (arr[mid] == key) {
 found = mid;
 break;
 } else if (arr[mid] < key) {
 low = mid + 1;
 } else {
 high = mid - 1;
 }
 }
 // Display result
 if (found != -1) {
 System.out.println("Element found at position: " + (found + 1));
 } else {
 System.out.println("Element not found.");
 }
 sc.close();
 }
}
