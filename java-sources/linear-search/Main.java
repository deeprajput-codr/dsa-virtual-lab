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
 // Get search element
 System.out.print("Enter element to search: ");
 int key = sc.nextInt();
 int found = -1;
 // Linear Search
 for (int i = 0; i < n; i++) {
 if (arr[i] == key) {
 found = i;
 break;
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
