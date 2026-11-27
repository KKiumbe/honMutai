export const site = {
  name: "Hon. Prince Kipkoech Mutai",
  shortName: "Prince Mutai",
  seat: "MP, Ainamoi Constituency",
  county: "Kericho County",
  party: "UDA",
  partyFull: "United Democratic Alliance",
  partySlogan: "TUTAM",
  slogan: "Anza Fresh na Prince",
  hashtag: "#Ainamoi001",
  tagline: "From Ainamoi, for Ainamoi.",
  facebook: "https://www.facebook.com/mutaikp",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
};

export const WARDS = ["Kapsoit", "Ainamoi", "Kapkugerwet", "Kipchebor", "Kipchimchim", "Kapsaos"] as const;

export const CATEGORIES = [
  "Education",
  "Youth & Jobs",
  "Agriculture",
  "Health",
  "Roads & Infrastructure",
  "Water",
  "Security",
  "Sports & Talent",
  "Support & Praise",
  "General",
] as const;

export const STATUSES = ["new", "reviewed", "actioned", "archived"] as const;
