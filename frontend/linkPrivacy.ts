export const linkPrivacy = {
  rel: 'noopener noreferrer nofollow',
  referrerPolicy: 'no-referrer',
} as const;

export function openExternalLink(href: string) {
  const link = document.createElement('a');
  Object.assign(link, linkPrivacy, { href, target: '_blank' });
  link.click();
}
