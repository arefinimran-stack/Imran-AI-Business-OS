export async function hasValidSession(getClaims) {
  try {
    const { data, error } = await getClaims();
    return !error && Boolean(data?.claims?.sub);
  } catch {
    return false;
  }
}
