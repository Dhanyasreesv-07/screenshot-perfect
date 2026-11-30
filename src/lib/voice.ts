import type { Customer, TransactionType } from "./ledger";
const aliases: Record<string, string[]> = {
  rajesh: ["ராஜேஷ்", "राजेश", "రాజేష్", "രാജേഷ്"],
  lakshmi: ["லட்சுமி", "லக்ஷ்மி", "लक्ष्मी", "లక్ష్మి", "ലക്ഷ്മി"],
  suresh: ["சுரேஷ்", "सुरेश", "సురేష్", "സുരേഷ്"],
  priya: ["பிரியா", "प्रिया", "ప్రియ", "പ്രിയ"],
  mohammed: ["முகமது", "मोहम्मद", "మహమ్మద్", "മുഹമ്മദ്"],
  anita: ["அனிதா", "अनिता", "అనిత", "അനിത"],
};
function normalizeDigits(text: string) {
  return text.replace(/[०-९௦-௯౦-౯൦-൯]/g, (char) => {
    for (const start of [0x966, 0xbe6, 0xc66, 0xd66]) {
      const digit = char.charCodeAt(0) - start;
      if (digit >= 0 && digit <= 9) return String(digit);
    }
    return char;
  });
}
const words: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};
function wordAmount(text: string) {
  let total = 0,
    current = 0,
    found = false;
  for (const word of text.toLowerCase().replace(/-/g, " ").split(/\s+/)) {
    if (words[word] !== undefined) {
      current += words[word] ?? 0;
      found = true;
    } else if (word === "hundred" && found) current *= 100;
    else if ((word === "thousand" || word === "lakh") && found) {
      total += current * (word === "thousand" ? 1000 : 100000);
      current = 0;
    } else if (word !== "and" && found) break;
  }
  return found ? total + current : undefined;
}
export function parseVoice(text: string, customers: Customer[]) {
  const normalized = normalizeDigits(text).toLowerCase();
  const matches = customers.filter((c) => {
    const names = [
      c.name.toLowerCase(),
      c.name.toLowerCase().split(" ")[0] ?? "",
      ...(aliases[c.name.toLowerCase().split(" ")[0] ?? ""] ?? []),
    ].filter(Boolean);
    return names.some((name) => normalized.includes(name));
  });
  const customerId = matches.length === 1 ? (matches[0]?.id ?? "") : "";
  const number = normalized.match(/(?:₹\s*)?(\d[\d,]*(?:\.\d{1,2})?)/)?.[1];
  const amount = number ? Number(number.replace(/,/g, "")) : wordAmount(normalized);
  const repayment =
    /\b(repaid|repayment|paid back|pays back|returned|settled)\b|திருப்பி|செலுத்தினார்|चुक|वापस|తిరిగి|చెల్లించాడు|തിരിച്ച|അടച്ചു/i.test(
      normalized,
    );
  const debit = /\b(cash|debit|paid in full)\b|ரொக்க|பணம் கொடுத்து|नकद|నగదు|പണമായി/i.test(
    normalized,
  );
  const credit = /\b(credit|borrowed|udhar|on account)\b|கடன்|उधार|అప్పు|കടം/i.test(normalized);
  const types: TransactionType[] = [];
  if (repayment) types.push("repayment");
  if (debit) types.push("debit");
  if (credit && !repayment) types.push("credit");
  const type = types.length === 1 ? types[0] : undefined;
  return {
    customerId,
    amount,
    type,
    description: text.trim(),
    needsCorrection: !customerId || !amount || !type,
  };
}
export interface SpeechResult {
  isFinal: boolean;
  0: { transcript: string };
}
export interface SpeechEvent {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechResult };
}
export interface SpeechRecognizer {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
export type SpeechConstructor = new () => SpeechRecognizer;
export function getSpeechConstructor(): SpeechConstructor | undefined {
  const browser = window as unknown as {
    SpeechRecognition?: SpeechConstructor;
    webkitSpeechRecognition?: SpeechConstructor;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}
