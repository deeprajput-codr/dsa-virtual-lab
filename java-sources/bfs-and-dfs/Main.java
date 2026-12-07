import java.util.Scanner;

public class Main {
 static void bfs(int graph[][], int start, int n) {
 int queue[] = new int[n];
 boolean visited[] = new boolean[n];
 int front = 0, rear = 0;
 visited[start] = true;
 queue[rear++] = start;
 System.out.println("BFS Traversal:");
 while (front < rear) {
 int current = queue[front++];
 System.out.print(current + " ");
 for (int i = 0; i < n; i++) {
 if (graph[current][i] == 1 && !visited[i]) {
 visited[i] = true;
 queue[rear++] = i;
 }
 }
 }
 System.out.println();
 }

 static void dfs(int graph[][], boolean visited[], int current, int n) {
 visited[current] = true;
 System.out.print(current + " ");
 for (int i = 0; i < n; i++) {
 if (graph[current][i] == 1 && !visited[i]) {
 dfs(graph, visited, i, n);
 }
 }
 }

 public static void main(String[] args) {
 Scanner sc = new Scanner(System.in);
 System.out.print("Enter number of vertices: ");
 int n = sc.nextInt();
 int graph[][] = new int[n][n];
 // Get adjacency matrix
 System.out.println("Enter adjacency matrix (0 or 1):");
 for (int i = 0; i < n; i++) {
 for (int j = 0; j < n; j++) {
 graph[i][j] = sc.nextInt();
 }
 }
 System.out.print("Enter starting vertex (0 to " + (n - 1) + "): ");
 int start = sc.nextInt();
 if (start >= 0 && start < n) {
 // Breadth First Search
 bfs(graph, start, n);
 // Depth First Search
 boolean visited[] = new boolean[n];
 System.out.println("DFS Traversal:");
 dfs(graph, visited, start, n);
 System.out.println();
 } else {
 System.out.println("Invalid starting vertex.");
 }
 sc.close();
 }
}
