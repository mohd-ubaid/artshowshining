// Safe HTML to plain text converter for React

export function stripHtml(html = '') {
  if (!html) return '';

  // Use DOMParser (safe, built into browser)
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const text = doc.body.textContent || '';

  // Normalize whitespace and trim
  return text.replace(/\s+/g, ' ').trim();
}
