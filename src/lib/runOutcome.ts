import type { RunResult } from "./runner";

export interface Outcome {
  tone: "success" | "warning" | "error";
  title: string;
  details: string;
}

// Turns a run result into a short message the student can act on.
export function explainResult(r: RunResult): Outcome {
  switch (r.status) {
    case "ok":
      return {
        tone: "success",
        title: "Success: the program ran and finished.",
        details: `It took ${r.time_ms} ms. Compare the Output below with "What to check" above.`,
      };
    case "compile_error":
      return {
        tone: "error",
        title: "Compile error: the Java code has a mistake.",
        details: "Read the Compiler messages below. The line number shows where. Use Reset to original to get the working code back.",
      };
    case "timeout":
      return {
        tone: "warning",
        title: "Stopped: the program ran for too long.",
        details: r.message ?? "Check for a loop that never ends.",
      };
    case "runtime_error": {
      const text = `${r.stderr} ${r.message ?? ""}`.toLowerCase();
      if (text.includes("nosuchelement")) {
        return {
          tone: "warning",
          title: "Input is missing: the program asked for more values than you gave.",
          details: "Check the Input section. Every question needs an answer, and each menu step needs its value.",
        };
      }
      if (text.includes("inputmismatch")) {
        return {
          tone: "error",
          title: "A value is not a whole number.",
          details: "Type whole numbers only, for example 10 or -5. Do not use decimals or words.",
        };
      }
      if (text.includes("arrayindexoutofbounds")) {
        return {
          tone: "error",
          title: "An index went outside the array.",
          details: "A position you entered is outside the array. Check the array size and the positions.",
        };
      }
      return {
        tone: "error",
        title: "Runtime error: the program stopped with an error.",
        details: r.message ?? "See the Error messages below.",
      };
    }
  }
}
