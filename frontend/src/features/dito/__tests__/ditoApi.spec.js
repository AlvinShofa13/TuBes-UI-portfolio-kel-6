import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDitoProject,
  deleteDitoMessage,
  deleteDitoProject,
  getDitoMessages,
  getDitoProjectById,
  getDitoProjects,
  markDitoMessageRead,
  sendDitoMessage,
  updateDitoProject,
} from '../api/ditoProjectsApi';

function mockResponse({ status = 200, body = {} } = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: vi.fn().mockResolvedValue(body),
  };
}

describe('ditoProjectsApi', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('getDitoProjects tanpa parameter memanggil endpoint tanpa query', async () => {
    fetch.mockResolvedValueOnce(mockResponse({ body: { data: [{ id: 1 }] } }));

    const result = await getDitoProjects();

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/dito\/projects$/),
      expect.objectContaining({ method: 'GET', body: undefined })
    );
    expect(result).toEqual([{ id: 1 }]);
  });

  it('getDitoProjects menyertakan search dan category (kecuali Semua)', async () => {
    fetch.mockResolvedValue(mockResponse({ body: { data: [] } }));

    await getDitoProjects({ search: 'laravel', category: 'Web Development' });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects\?search=laravel&category=Web\+Development$/),
      expect.any(Object)
    );

    await getDitoProjects({ search: 'game', category: 'Semua' });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects\?search=game$/),
      expect.any(Object)
    );

    await getDitoProjects({ search: '', category: 'Semua' });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects$/),
      expect.any(Object)
    );
  });

  it('mengirim token Bearer dari localStorage untuk mutasi', async () => {
    localStorage.setItem('token', 'jwt-dito');
    fetch.mockResolvedValueOnce(mockResponse({ status: 201, body: { data: { id: 5 } } }));

    const payload = { title: 'Aplikasi Baru', category: 'Web Development' };
    const result = await createDitoProject(payload);

    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer jwt-dito');
    expect(options.body).toBe(JSON.stringify(payload));
    expect(result).toEqual({ id: 5 });
  });

  it('CRUD project dan endpoint pesan memanggil method serta path yang tepat', async () => {
    fetch.mockResolvedValue(mockResponse({ body: { data: { ok: true } } }));

    await getDitoProjectById('abc 1');
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects\/abc%201$/),
      expect.objectContaining({ method: 'GET' })
    );

    await updateDitoProject(7, { title: 'Update' });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects\/7$/),
      expect.objectContaining({ method: 'PUT', body: JSON.stringify({ title: 'Update' }) })
    );

    await deleteDitoProject(7);
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/projects\/7$/),
      expect.objectContaining({ method: 'DELETE' })
    );

    await getDitoMessages();
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/messages$/),
      expect.objectContaining({ method: 'GET' })
    );

    await sendDitoMessage({ name: 'Budi' });
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/messages$/),
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ name: 'Budi' }) })
    );

    await markDitoMessageRead(3, false);
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/messages\/3\/read$/),
      expect.objectContaining({ method: 'PATCH', body: JSON.stringify({ read: false }) })
    );

    await deleteDitoMessage(3);
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/dito\/messages\/3$/),
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('mengembalikan null untuk 204 dan melempar error dengan status saat gagal', async () => {
    fetch.mockResolvedValueOnce({
      status: 204,
      ok: true,
      json: vi.fn(),
    });
    await expect(deleteDitoProject(1)).resolves.toBeNull();

    fetch.mockResolvedValueOnce(mockResponse({ status: 401, body: { message: 'Token tidak valid' } }));
    await expect(createDitoProject({})).rejects.toMatchObject({
      message: 'Token tidak valid',
      status: 401,
    });

    fetch.mockResolvedValueOnce({
      status: 500,
      ok: false,
      json: vi.fn().mockRejectedValue(new Error('invalid')),
    });
    await expect(getDitoProjects()).rejects.toMatchObject({
      message: 'Permintaan gagal (500)',
      status: 500,
    });
  });
});
