export function scrollToSectionById(id: string, behavior: ScrollBehavior = "smooth"): boolean {
  if (typeof window === "undefined") return false;
  const target = document.getElementById(id);
  if (!target) return false;
  const headerOffset = 64; // Matches h-16 sticky header
  const top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - headerOffset));
  window.scrollTo({ top, behavior });
  return true;
}
