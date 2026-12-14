export function getCharacterImageCredentials() {
  if (process.env.GITHUB_PAGES === "true" || process.env.CLOUDFLARE_WORKERS_FREE !== "true") return null;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  return accountId && /^[a-f\d]{32}$/i.test(accountId) && token ? { accountId, token } : null;
}
