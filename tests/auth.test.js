import { get } from 'svelte/store';
import { expect, test } from 'vitest';
import {
	authenticateUser,
	getTokenFromLocalStorage,
	isLoggedIn,
	isLoggedInStore,
	logOut,
	showuser
} from '../src/utils/auth.js';
import { stubFetch } from './helpers.js';

const reply = { token: 'tok', record: { id: 'u1', email: 'e@example.com' } };

test('signing in stores only the token and user id, and signing out clears them', async () => {
	stubFetch(() => [200, reply]);
	expect((await authenticateUser('e@example.com', 'pw')).success).toBe(true);
	expect(JSON.parse(localStorage.getItem('auth'))).toEqual({ token: 'tok', userId: 'u1' });
	expect(get(isLoggedInStore)).toBe(true);

	logOut();
	expect(getTokenFromLocalStorage()).toBe('');
	expect(get(isLoggedInStore)).toBe(false);
});

test('a rejected sign-in stores nothing', async () => {
	stubFetch(() => [400, { message: 'Failed' }]);
	expect((await authenticateUser('e@example.com', 'pw')).success).toBe(false);
	expect(localStorage.getItem('auth')).toBeNull();
});

test('isLoggedIn refreshes the token, and is false without one or when refused', async () => {
	const fetch = stubFetch(() => [200, { ...reply, token: 'new' }]);
	expect(await isLoggedIn()).toBe(false);
	expect(fetch).not.toHaveBeenCalled();

	localStorage.setItem('auth', JSON.stringify({ token: 'tok', userId: 'u1' }));
	expect(await isLoggedIn()).toBe(true);
	expect(fetch.mock.calls[0][1].headers.Authorization).toBe('tok');
	expect(getTokenFromLocalStorage()).toBe('new');

	stubFetch(() => [401, {}]);
	expect(await isLoggedIn()).toBe(false);
});

test('a rejected user request yields an empty user', async () => {
	localStorage.setItem('auth', JSON.stringify({ token: 'tok', userId: 'u1' }));
	stubFetch(() => [404, {}]);
	expect(await showuser()).toEqual({});
});

test('no user is requested while signed out', async () => {
	const fetch = stubFetch(() => [200, {}]);
	expect(await showuser()).toEqual({});
	expect(fetch).not.toHaveBeenCalled();
});
