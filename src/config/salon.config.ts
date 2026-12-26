import { DayOfWeekKey } from "@/types/salon";

export const SALON_NAV_LINKS = [
  { label: "Services", href: "/#services" },
  { label: "Style Studio", href: "/#try-on" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Book", href: "/#book" },
  { label: "Contact", href: "/#contact" },
] as const;

export const DAY_LABELS: Record<DayOfWeekKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export const DAY_INDEX_TO_KEY: DayOfWeekKey[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const GALLERY_CATEGORY_LABELS: Record<string, string> = {
  all: "All Works",
  interior: "Lounge Interior",
  haircuts: "Fades & Cuts",
  styling: "Beard & Shave",
  colouring: "Hair Colour",
  skin: "Men's Skincare",
  bridal: "Groom Lounge",
};

export const SALON_FAQS = [
  {
    question: "Do I need an appointment or can I walk in?",
    answer:
      "Walk-ins are welcome whenever a chair is open, though booking online takes under 60 seconds and guarantees zero wait time with your preferred master barber.",
  },
  {
    question: "Are the listed prices fixed or starting rates?",
    answer:
      "Standard haircuts, beard sculpting, and facials have clear fixed rates. Chemical treatments like keratin or hair colour marked 'From' depend on hair length and are confirmed upfront before we begin.",
  },
  {
    question: "How early should I arrive for my slot?",
    answer:
      "Arrive 5–10 minutes before your scheduled slot so you can unwind with an espresso or cold beverage and discuss your cut or beard shape with your barber.",
  },
  {
    question: "What is your rescheduling or cancellation policy?",
    answer:
      "If your schedule shifts, message us on WhatsApp or call at least 3 hours prior to your slot so we can move your appointment seamlessly.",
  },
  {
    question: "How do you maintain blade and tool hygiene?",
    answer:
      "Every straight razor uses a fresh, single-use blade opened in front of you. Clippers, guards, and shears are sanitized in hospital-grade UV and Barbicide solutions between every client.",
  },
] as const;

export const WHY_CHOOSE_US = [
  {
    title: "Sharp Precision Craft",
    description:
      "Tailored scissor-over-comb work, clean skin fades, and sharp line-ups mapped to your head shape and natural hair growth.",
  },
  {
    title: "Fresh Blade & UV Hygiene",
    description:
      "Single-use razor blades unsealed per guest, medical-grade UV tool sterilization, and fresh steamed towels for every shave.",
  },
  {
    title: "Honest Men's Pricing",
    description:
      "Transparent, everyday-friendly rate cards—from ₹250 beard rituals to ₹350 signature cuts—with zero surprise add-ons.",
  },
  {
    title: "Built for Men's Hair & Skin",
    description:
      "Charcoal detoxes, cooling scalp therapies, and ammonia-free grey blending engineered specifically for men's hair and skin.",
  },
] as const;
