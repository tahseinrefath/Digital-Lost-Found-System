export const CATEGORIES = [
  { value: "Mobile Phone", labelKey: "mobile_phone", fallback: "Mobile Phone" },
  { value: "Wallet", labelKey: "wallet", fallback: "Wallet" },
  { value: "Bag", labelKey: "bag", fallback: "Bag" },
  { value: "ID Card", labelKey: "id_card", fallback: "ID Card" },
  { value: "Keys", labelKey: "keys", fallback: "Keys" },
  { value: "Documents", labelKey: "documents", fallback: "Documents" },
  { value: "Electronics", labelKey: "electronics", fallback: "Electronics" },
  { value: "Jewellery", labelKey: "jewellery", fallback: "Jewellery" },
  { value: "Clothing", labelKey: "clothing", fallback: "Clothing" },
  { value: "Other", labelKey: "other", fallback: "Other" },
] as const;

export const LEGACY_CATEGORY_MAP: Record<string, string> = {
  mobile_phone: "Mobile Phone",
  wallet: "Wallet",
  bag: "Bag",
  id_card: "ID Card",
  keys: "Keys",
  documents: "Documents",
  electronics: "Electronics",
  jewellery: "Jewellery",
  clothing: "Clothing",
  other: "Other",
};

export function normalizeCategory(value?: string | null): string {
  if (!value) return "";
  return LEGACY_CATEGORY_MAP[value] ?? value;
}

export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
