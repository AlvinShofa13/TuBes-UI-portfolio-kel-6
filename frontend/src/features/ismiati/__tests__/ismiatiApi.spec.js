import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchIsmiatiProfile,
  fetchIsmiatiProjectBySlug,
  fetchIsmiatiProjects,
  submitIsmiatiContact,
} from '../api/ismiatiApi';

function mockResponse({ status = 200, body = {} } = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe('ismiatiApi query builder & request', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetchIsmiatiProfile tidak menambahkan query kosong', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ body: { data: { name: 'Ismiati' } } }));

    const result = await fetchIsmiatiProfile({ delay: undefined, q: '' });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/ismiati\/profile$/),
      expect.objectContaining({ headers: expect.objectContaining({ 'Content-Type': 'application/json' }) })
    );
    expect(result).toEqual({ name: 'Ismiati' });
  });

  it('fetchIsmiatiProjects menyusun query q, category, delay, dan simulateError', async () => {
    fetch.mockResolvedValue(mockResponse({ body: { data: { items: [] } } }));

    await fetchIsmiatiProjects({
      q: 'TOGAF ADM',
      category: 'Enterprise Architecture',
      delay: 250,
      simulateError: true,
    });

    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(
        /\/ismiati\/projects\?q=TOGAF\+ADM&category=Enterprise\+Architecture&delay=250&simulateError=1$/
      ),
      expect.objectContaining({ body: undefined })
    );

    await fetchIsmiatiProjects({ simulateError: false });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/ismiati\/projects$/),
      expect.any(Object)
    );
  });

  it('fetchIsmiatiProjectBySlug meng-encode slug dan meneruskan opsi query', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ body: { data: { slug: 'ui-absensi' } } }));

    await fetchIsmiatiProjectBySlug('ui absensi', { delay: 100 });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/ismiati\/projects\/ui%20absensi\?delay=100$/),
      expect.any(Object)
    );
  });

  it('submitIsmiatiContact mengirim POST JSON dengan body form', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ status: 201, body: { data: { id: 'msg_1' } } }));

    const payload = {
      name: 'Budi',
      email: 'budi@example.com',
      subject: 'Diskusi',
      message: 'Halo Ismiati',
    };
    const result = await submitIsmiatiContact(payload);

    const [url, options] = fetch.mock.calls[0];
    expect(url).toMatch(/\/ismiati\/contact$/);
    expect(options.method).toBe('POST');
    expect(options.body).toBe(JSON.stringify(payload));
    expect(result).toEqual({ id: 'msg_1' });
  });

  it('melempar error dengan status dan pesan server atau fallback', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ status: 400, body: { message: 'Data kontak tidak valid' } }));
    await expect(submitIsmiatiContact({})).rejects.toMatchObject({
      message: 'Data kontak tidak valid',
      status: 400,
    });

    fetch.mockResolvedValueOnce({
      status: 503,
      ok: false,
      json: vi.fn().mockRejectedValue(new Error('invalid')),
    });
    await expect(fetchIsmiatiProfile()).rejects.toMatchObject({
      message: 'Gagal memuat data (503)',
      status: 503,
    });
  });
});
