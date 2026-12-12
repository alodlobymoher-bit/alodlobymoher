export async function api<T = unknown>(url: string, method = 'POST', body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.includes('/auth/')) window.location.assign('/admin/login');
  if (!res.ok) throw new Error(data.error ?? 'Request failed.');
  return data as T;
}
