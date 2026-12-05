// Port of rust-api/src/normalization.rs — keep the two in sync.

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

function isRemovedMark(code: number): boolean {
  return (
    (code >= 0x0610 && code <= 0x061a) ||
    (code >= 0x064b && code <= 0x065f) ||
    code === 0x0670 ||
    (code >= 0x06d6 && code <= 0x06ed) ||
    (code >= 0x08d3 && code <= 0x08ff)
  );
}

function mapChar(ch: string): string {
  switch (ch) {
    case "أ":
    case "إ":
    case "آ":
    case "ٱ":
      return "ا";
    case "ى":
    case "ی":
    case "ئ":
      return "ي";
    case "ؤ":
      return "و";
    case "ة":
      return "ه";
    case "ک":
      return "ك";
    case "ـ":
      return "";
    default:
      return ch;
  }
}

function isArabicLetter(code: number): boolean {
  return (
    (code >= 0x0621 && code <= 0x063a) ||
    (code >= 0x0641 && code <= 0x064a) ||
    (code >= 0x066e && code <= 0x06d3) ||
    (code >= 0x06fa && code <= 0x06ff)
  );
}

export function normalizeArabic(input: string): string {
  let out = "";
  let lastWasSpace = true;

  for (const ch of input) {
    const code = ch.codePointAt(0)!;
    if (isRemovedMark(code)) continue;

    const mapped = mapChar(ch);
    if (mapped === "") continue;

    if (/\s/u.test(mapped)) {
      if (!lastWasSpace) {
        out += " ";
        lastWasSpace = true;
      }
      continue;
    }

    if (LETTER_OR_DIGIT.test(mapped) || isArabicLetter(mapped.codePointAt(0)!)) {
      out += mapped;
      lastWasSpace = false;
    } else if (!lastWasSpace) {
      out += " ";
      lastWasSpace = true;
    }
  }

  return out.trim();
}
