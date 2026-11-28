import { describe, expect, it } from "vitest";
import { checkMathAnswer } from "./check-answer";
import { checkStructuredAnswer } from "./check-structured-answer";

const check = (
  format: Parameters<typeof checkStructuredAnswer>[0]["format"],
  learnerInput: string,
  canonicalAnswer: string,
  acceptedVariants?: string[]
) =>
  checkStructuredAnswer({
    format,
    learnerInput,
    canonicalAnswer,
    acceptedVariants,
  });

describe("ratio answers", () => {
  it("accepts the simplified ratio with any spacing or 'to'", () => {
    expect(check("ratio", "2:3", "2:3").isCorrect).toBe(true);
    expect(check("ratio", " 2 : 3 ", "2:3").isCorrect).toBe(true);
    expect(check("ratio", "2 to 3", "2:3").isCorrect).toBe(true);
    expect(check("ratio", "2:3:5", "2:3:5").isCorrect).toBe(true);
  });

  it("rejects an equivalent but unsimplified ratio with a hint", () => {
    const res = check("ratio", "4:6", "2:3");
    expect(res.isCorrect).toBe(false);
    expect(res.roundingHint).toMatch(/simplified/);
  });

  it("flags a reversed ratio", () => {
    const res = check("ratio", "3:2", "2:3");
    expect(res.isCorrect).toBe(false);
    expect(res.roundingHint).toMatch(/ORDER/);
  });

  it("handles 1 : n, including decimals and a bare n", () => {
    expect(check("ratio", "1:2.5", "1:2.5", ["2.5"]).isCorrect).toBe(true);
    expect(check("ratio", "1 : 2.50", "1:2.5", ["2.5"]).isCorrect).toBe(true);
    expect(check("ratio", "2.5", "1:2.5", ["2.5"]).isCorrect).toBe(true);
    const res = check("ratio", "2:5", "1:2.5", ["2.5"]);
    expect(res.isCorrect).toBe(false);
    expect(res.roundingHint).toMatch(/first part 1/);
  });
});

describe("fraction answers", () => {
  it("needs the fraction in simplest form", () => {
    expect(check("fraction", "3/11", "3/11").isCorrect).toBe(true);
    const unsimplified = check("fraction", "27/99", "3/11");
    expect(unsimplified.isCorrect).toBe(false);
    expect(unsimplified.roundingHint).toMatch(/simplify/);
  });

  it("does not accept a rounded decimal", () => {
    const res = check("fraction", "0.2727", "3/11");
    expect(res.isCorrect).toBe(false);
    expect(res.roundingHint).toMatch(/fraction/);
  });
});

describe("inequality answers", () => {
  it("accepts either way round and ASCII or unicode signs", () => {
    expect(check("inequality", "x>4", "x > 4").isCorrect).toBe(true);
    expect(check("inequality", "4 < x", "x > 4").isCorrect).toBe(true);
    expect(check("inequality", "x >= -2", "x ≥ −2").isCorrect).toBe(true);
    expect(check("inequality", "x ≥ −2", "x ≥ −2").isCorrect).toBe(true);
    expect(check("inequality", "x => -2", "x ≥ −2").isCorrect).toBe(true);
  });

  it("rejects the wrong direction or a bare number", () => {
    const flipped = check("inequality", "x < 4", "x > 4");
    expect(flipped.isCorrect).toBe(false);
    expect(flipped.roundingHint).toMatch(/sign/);
    expect(check("inequality", "x > 4", "x ≥ 4").isCorrect).toBe(false);
    expect(check("inequality", "4", "x > 4").isCorrect).toBe(false);
  });
});

describe("integer list answers", () => {
  it("compares as a set of integers", () => {
    expect(
      check("integer-list", "-2, -1, 0, 1, 2", "-2, -1, 0, 1, 2").isCorrect
    ).toBe(true);
    expect(
      check("integer-list", "2 1 0 −1 −2", "-2, -1, 0, 1, 2").isCorrect
    ).toBe(true);
  });

  it("explains a missing or extra value", () => {
    expect(
      check("integer-list", "-1, 0, 1, 2", "-2, -1, 0, 1, 2").roundingHint
    ).toMatch(/missing/);
    expect(
      check("integer-list", "-2, -1, 0, 1, 2, 3", "-2, -1, 0, 1, 2")
        .roundingHint
    ).toMatch(/doesn't fit/);
    expect(check("integer-list", "0.5, 1", "1").isCorrect).toBe(false);
  });
});

describe("prime factor answers", () => {
  it("accepts index form, expanded form and any order", () => {
    for (const answer of [
      "2^3 x 3^2 x 5",
      "2³ × 3² × 5",
      "2*2*2*3*3*5",
      "5 x 3^2 x 2^3",
    ]) {
      expect(
        check("prime-factors", answer, "2³ × 3² × 5").isCorrect,
        answer
      ).toBe(true);
    }
  });

  it("rejects the number itself, composite factors or a wrong product", () => {
    expect(check("prime-factors", "360", "2³ × 3² × 5").isCorrect).toBe(false);
    const composite = check("prime-factors", "8 x 45", "2³ × 3² × 5");
    expect(composite.isCorrect).toBe(false);
    expect(composite.roundingHint).toMatch(/PRIME/);
    expect(check("prime-factors", "2^3 x 3 x 5", "2³ × 3² × 5").isCorrect).toBe(
      false
    );
  });
});

describe("text answers", () => {
  it("ignores case, spacing, articles and sqrt spellings", () => {
    expect(check("text", "irrational", "Irrational").isCorrect).toBe(true);
    expect(
      check("text", "a triangular prism", "Triangular prism").isCorrect
    ).toBe(true);
    expect(
      check("text", "square based pyramid", "Square-based pyramid").isCorrect
    ).toBe(true);
    expect(check("text", "sqrt 12", "√12").isCorrect).toBe(true);
    expect(check("text", "√(12)", "√12").isCorrect).toBe(true);
    expect(check("text", "pi", "π").isCorrect).toBe(true);
    expect(check("text", "-4", "−4").isCorrect).toBe(true);
    expect(check("text", "rational", "Irrational").isCorrect).toBe(false);
  });
});

describe("numeric answers with units", () => {
  it("accepts trailing units and the typographic minus", () => {
    const ok = (learnerInput: string, canonicalAnswer: string) =>
      checkMathAnswer({ learnerInput, canonicalAnswer }).isCorrect;
    expect(ok("94cm²", "94")).toBe(true);
    expect(ok("94 cm^2", "94")).toBe(true);
    expect(ok("45 km/h", "45")).toBe(true);
    expect(ok("2.5 hours", "2.5")).toBe(true);
    expect(ok("−3", "-3")).toBe(true);
    expect(ok("12 litres", "12")).toBe(true);
    expect(ok("95", "94")).toBe(false);
  });
});
