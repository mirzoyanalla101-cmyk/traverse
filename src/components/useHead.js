import { useEffect } from 'react';
// Title and description per page. The prerender writes the same values
// into the static HTML for crawlers and link previews.
export function useHead(title, description) {
  useEffect(() => {
    document.title = title ? `${title} – The Cordal Way` : 'The Cordal Way – a 371 km waymarked walk';
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
