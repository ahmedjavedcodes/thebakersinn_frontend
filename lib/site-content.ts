export const BRANCHES = [
  {
    name: "D-Ground",
    address: "138-B, D-Ground, People's Colony No. 1, Faisalabad",
    phone: "+92 41 8541838",
  },
  {
    name: "Heaven Habitat",
    address: "Heaven Habitat, Faisalabad",
    phone: null,
  },
] as const;

export const INSTAGRAM = {
  handle: "@thebakers_inn",
  url: "https://www.instagram.com/thebakers_inn/",
  bioQuote: "Best Cake In Town! Since 1987. The Original.",
  followerCount: "4,100+",
} as const;

export const FACEBOOK_URL = "https://www.facebook.com/thebakerspak/";

export const WHATSAPP_NUMBER = "923054593138"; // +92 305 4593138

/** wa.me link pre-filled with a plain-text message, for general (non-order) enquiries. */
export function whatsappChatUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
