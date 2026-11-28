const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

/**
 * Turns a printed maths prompt into something the TTS voice reads naturally
 * ("£40 : £2" -> "40 pounds to 2 pounds", "5 cm²" -> "5 square centimetres").
 */
export function toSpeakable(text: string): string {
  return (
    text
      .replace(/£(\d[\d,]*(?:\.\d+)?)/g, "$1 pounds")
      .replace(/(\d)\s*cm²/g, "$1 square centimetres")
      .replace(/(\d)\s*cm³/g, "$1 cubic centimetres")
      .replace(/(\d)\s*m²/g, "$1 square metres")
      .replace(/(\d)\s*m³/g, "$1 cubic metres")
      .replace(/(\d)\s*km\/h/g, "$1 kilometres per hour")
      .replace(/(\d)\s*m\/s/g, "$1 metres per second")
      .replace(/\bkm\/h\b/g, "kilometres per hour")
      .replace(/\bm\/s\b/g, "metres per second")
      .replace(/(\d)\s*cm\b/g, "$1 centimetres")
      .replace(/(\d)\s*km\b/g, "$1 kilometres")
      .replace(/(\d)\s*kg\b/g, "$1 kilograms")
      .replace(/(\d)\s*ml\b/g, "$1 millilitres")
      // Ratios: "3 : 5" / "2:3:7" -> "3 to 5"
      .replace(/(\d)\s*:\s*(?=[\d£n])/g, "$1 to ")
      .replace(/≤/g, " is less than or equal to ")
      .replace(/≥/g, " is greater than or equal to ")
      .replace(/</g, " is less than ")
      .replace(/>/g, " is greater than ")
      .replace(/√/g, "root ")
      .replace(/π/g, " pi")
      .replace(/×/g, " times ")
      .replace(/÷/g, " divided by ")
      .replace(/²/g, " squared")
      .replace(/³/g, " cubed")
      .replace(
        /[⁰¹⁴⁵⁶⁷⁸⁹]+/g,
        (sup) =>
          ` to the power ${sup
            .split("")
            .map((c) => SUPERSCRIPT_DIGITS[c] ?? "")
            .join("")}`
      )
      .replace(/(^|[\s(])−\s?/g, "$1minus ")
      .replace(/\s−\s/g, " minus ")
      .replace(/−/g, " minus ")
      .replace(/%/g, " percent")
      .replace(/…/g, " recurring")
      .replace(/\s+/g, " ")
      .trim()
  );
}
