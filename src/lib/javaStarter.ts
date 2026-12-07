// Starter program shown in the playground. The class must be named Main so the runner can find it.
export function starterCode(experimentTitle?: string): string {
  const heading = experimentTitle ? `${experimentTitle}` : "Java Playground";
  return `import java.util.Scanner;

public class Main {
    // ${heading}
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Write your solution here. Read input with sc.nextInt() or sc.nextLine().
        System.out.println("Hello from the DSA Virtual Lab");
    }
}
`;
}
