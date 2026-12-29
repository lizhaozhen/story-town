/** Refuse keys that must not be public, in case the wrong one was copied. Also checked at build time. */
export function publicKey(key: string): string {
  let role = '';
  if (key.startsWith('eyJ')) {
    try { role = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch { role = 'unreadable'; }
  }
  if (key.startsWith('sb_secret_') || (role && role !== 'anon')) {
    throw new Error('VITE_CLOUD_KEY is a secret Supabase key. Use the publishable key (sb_publishable_...) and replace the secret one in the Dashboard.');
  }
  return key;
}
