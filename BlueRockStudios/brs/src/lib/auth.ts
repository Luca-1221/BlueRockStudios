export function isAdmin(header: string | null) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return process.env.NODE_ENV === 'development'; // fail closed when published
  if (!header?.startsWith('Basic ')) return false;
  try { const text = atob(header.slice(6)); return text.slice(text.indexOf(':') + 1) === password; } catch { return false; }
}
