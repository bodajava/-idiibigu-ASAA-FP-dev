/**
 * Shared CSV/file export helper.
 *
 * Downloads an authenticated API endpoint as a file. If the server replied
 * with a JSON error (which arrives as a Blob when responseType is 'blob'),
 * it is detected and thrown as a readable Error instead of silently saving
 * a corrupt file — pages surface it via a toast.
 */
export async function downloadCsvExport(url: string, filename: string): Promise<void> {
  const { default: api } = await import('@/lib/api');
  const res = await api.get(url, { responseType: 'blob' });
  const blob = res.data as Blob;

  if (blob.type.includes('application/json')) {
    let msg = 'Export failed';
    try {
      const parsed = JSON.parse(await blob.text()) as { message?: string | string[] };
      msg = Array.isArray(parsed.message) ? parsed.message.join(' • ') : (parsed.message ?? msg);
    } catch {
      /* keep default */
    }
    throw new Error(msg);
  }

  const dlUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = dlUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(dlUrl);
}
