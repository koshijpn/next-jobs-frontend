import { afterEach, beforeEach, vi } from 'vitest';

vi.mock('$env/static/public', () => ({
	PUBLIC_BACKEND_BASE_URL: 'https://backend.test',
	PUBLIC_AWS_REGION: 'us-east-1',
	PUBLIC_AWS_BUCKET: 'bucket',
	PUBLIC_IDENTITY_POOL_ID: 'us-east-1:pool'
}));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

beforeEach(() => localStorage.clear());
afterEach(() => (document.body.innerHTML = ''));
