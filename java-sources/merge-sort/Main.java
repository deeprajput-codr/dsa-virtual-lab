import java.util.Scanner;

public class Main {
 static void merge(int arr[], int left, int mid, int right) {
 int n1 = mid - left + 1;
 int n2 = right - mid;
 int L[] = new int[n1];
 int R[] = new int[n2];
 // Copy data into temporary arrays
 for (int i = 0; i < n1; i++) {
 L[i] = arr[left + i];
 }
 for (int j = 0; j < n2; j++) {
 R[j] = arr[mid + 1 + j];
 }
 int i = 0, j = 0, k = left;
 // Merge both arrays
 while (i < n1 && j < n2) {
 if (L[i] <= R[j]) {
 arr[k] = L[i];
 i++;
 } else {
 arr[k] = R[j];
 j++;
 }
 k++;
 }
 // Copy remaining elements
 while (i < n1) {
 arr[k] = L[i];
 i++;
 k++;
 }
 while (j < n2) {
 arr[k] = R[j];
 j++;
 k++;
 }
 }

 static void mergeSort(int arr[], int left, int right) {
 if (left < right) {
 int mid = left + (right - left) / 2;
 mergeSort(arr, left, mid);
 mergeSort(arr, mid + 1, right);
 merge(arr, left, mid, right);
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
 // Merge Sort
 mergeSort(arr, 0, n - 1);
 // Display sorted array
 System.out.println("\n\nSorted Array:");
 for (int i = 0; i < n; i++) {
 System.out.print(arr[i] + " ");
 }
 sc.close();
 }
}
