export type MaskPreset = "phone" | "date" | "cep" | "cpf";
export type FieldMask = MaskPreset | string | ((value: string) => string);

const PATTERN_TOKENS: Record<string, RegExp> = {
  "9": /\d/,
  a: /[a-zA-ZÀ-ÿ]/,
  "*": /[a-zA-Z0-9À-ÿ]/,
};

function applyPatternMask(value: string, pattern: string): string {
  const inputChars = Array.from(value);
  let inputIdx = 0;
  let result = "";
  let pendingLiterals = "";

  for (const element of pattern) {
    const token = element;
    const matcher = PATTERN_TOKENS[token];

    if (!matcher) {
      pendingLiterals += token;
      continue;
    }

    while (inputIdx < inputChars.length && !matcher.test(inputChars[inputIdx])) {
      inputIdx++;
    }

    if (inputIdx >= inputChars.length) {
      break;
    }

    result += pendingLiterals + inputChars[inputIdx];
    pendingLiterals = "";
    inputIdx++;
  }

  return result;
}

function applyPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function applyMask(value: string, mask: FieldMask): string {
  if (!value) return "";

  if (typeof mask === "function") {
    return mask(value);
  }

  switch (mask) {
    case "phone":
      return applyPhoneMask(value);
    case "date":
      return applyPatternMask(value.replace(/\D/g, ""), "99/99/9999");
    case "cep":
      return applyPatternMask(value.replace(/\D/g, ""), "99999-999");
    case "cpf":
      return applyPatternMask(value.replace(/\D/g, ""), "999.999.999-99");
    default:
      return applyPatternMask(value, mask);
  }
}

export function getMaskInputMode(
  mask?: FieldMask
): React.HTMLAttributes<HTMLInputElement>["inputMode"] {
  if (!mask || typeof mask === "function") return undefined;
  if (mask === "phone") return "tel";
  if (mask === "date" || mask === "cep" || mask === "cpf") return "numeric";
  if (mask.includes("9") && !mask.includes("a") && !mask.includes("*")) {
    return "numeric";
  }
  return undefined;
}