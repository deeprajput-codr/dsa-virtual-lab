import java.util.Scanner;

public class Main {
 static int partition(int arr[], int low, int high) {
 int pivot = arr[high];
 int i = low - 1;
 // Place smaller elements before pivot
 for (int j = low; j < high; j++) {
 if (arr[j] <= pivot) {
 i++;
 int temp = arr[i];
 arr[i] = arr[j];
 arr[j] = temp;
 }
 }
 // Place pivot at correct position
 int temp = arr[i + 1];
 arr[i + 1] = arr[high];
 arr[high] = temp;
 return i + 1;
 }

 static void quickSort(int arr[], int low, int high) {
 if (low < high) {
 int pi = partition(arr, low, high);
 quickSort(arr, low, pi - 1);
 quickSort(arr, pi + 1, high);
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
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
 // Quick Sort
 quickSort(arr, 0, n - 1);
 // Display sorted array
 System.out.println("\n\nSorted Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
