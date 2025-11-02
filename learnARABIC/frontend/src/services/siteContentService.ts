const BASE = '/api/site-content';

export async function fetchSiteContent(slug: string) {
  const res = await fetch(`${BASE}/${encodeURIComponent(slug)}/`);
  if (!res.ok) {
    throw new Error(`Failed to fetch site content: ${res.status}`);
  }
  return res.json();
}

export default { fetchSiteContent };
