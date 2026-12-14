/**
 * Pages left out of the header and footer menus for the time being, whatever the CMS's navigation
 * lists (the page itself and links in page content stay). Empty the list to show them again.
 * December 2026: Pricing (`/pricing`).
 */
export const HIDDEN_MENU_PATHS = ['/pricing'];

const pathOf = (url) => String(url || '').replace(/^https?:\/\/integrations\.supertext\.com/, '').replace(/^\/[a-z]{2,3}(-[a-z]{2})?(?=\/|$)/, '').replace(/[?#].*$/, '') || '/';

/** Whether a menu link (CMS url, with or without language) points to a hidden page. */
export const isHiddenMenuLink = (url) => HIDDEN_MENU_PATHS.includes(pathOf(url));

/** Menu groups or footer columns without the hidden links (and groups that only were one). */
export function withoutHiddenLinks(groups = []) {
  return groups
    .filter((group) => !(isHiddenMenuLink(group.url) && !group.links?.length))
    .map((group) => ({
      ...group,
      ...(group.url && isHiddenMenuLink(group.url) && { url: null }),
      ...(group.links && { links: group.links.filter((link) => !isHiddenMenuLink(link.url)) }),
    }));
}
