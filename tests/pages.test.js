import { expect, test, vi } from 'vitest';
import Layout from '../src/routes/+layout.svelte';
import JobPage from '../src/routes/jobs/[slug]/+page.svelte';
import LoginPage from '../src/routes/users/login/+page.svelte';
import SignUpPage from '../src/routes/users/new/+page.svelte';
import { isLoggedInStore } from '../src/utils/auth.js';
import { render, stubFetch, submit } from './helpers.js';

const job = {
	id: '1',
	user: 'u1',
	title: 'Title',
	employer: 'E',
	location: 'L',
	minAnnualCompensation: 1,
	maxAnnualCompensation: 2,
	applicationInstructions: '<b id="injected">apply</b>',
	requirements: '- one\n- two'
};
const renderJob = (description) => render(JobPage, { data: { job: { ...job, description } } });

test('job markdown is rendered with its safe links', () => {
	const body = renderJob('**bold** [a](https://example.com) [b](/jobs) [c](mailto:a@b.co)');
	expect(body.querySelector('strong').textContent).toBe('bold');
	expect(body.querySelectorAll('li')).toHaveLength(2);
	const links = [...body.querySelectorAll('.prose a')].map((a) => a.getAttribute('href'));
	expect(links).toEqual(['https://example.com', '/jobs', 'mailto:a@b.co']);
});

test('job markdown cannot inject scripts', () => {
	const body = renderJob(
		[
			'[a](javascript:alert(1))',
			'[b](JaVaScRiPt:alert(1))',
			'[c](<java\tscript:alert(1)>)',
			'[d](data:text/html,x)',
			'[e](vbscript:x)',
			'![f](javascript:alert(1))',
			'[g][ref]',
			'<img src=x onerror=alert(1)><script>alert(1)</script>',
			'\n[ref]: javascript:alert(1)'
		].join('\n')
	);
	expect(body.querySelectorAll('.prose [src], .prose script')).toHaveLength(0);
	const links = [...body.querySelectorAll('.prose a')];
	expect(links).toHaveLength(6);
	// ":" is the protocol of a link without an href.
	expect(links.filter((a) => ![':', 'http:', 'https:'].includes(a.protocol))).toEqual([]);
	expect(links.filter((a) => a.hasAttribute('href'))).toHaveLength(1); // "java%09script:" is a path
	expect(body.querySelector('#injected')).toBeNull();
});

test('login errors are shown as text', async () => {
	const message = '<img src=x onerror=alert(1)>';
	stubFetch(() => [400, { message }]);
	const body = render(LoginPage);
	submit(body.querySelector('form'), { email: 'a@b.co', password: 'pw' });
	await vi.waitFor(() => expect(body.querySelector('#errorBox').textContent).toBe(message));
	expect(body.querySelector('#errorBox img')).toBeNull();
});

test('sign-up shows field errors and survives a reply without them', async () => {
	const values = {
		username: 'u',
		email: 'a@b.co',
		password: 'password1',
		'password-confirmation': 'password1'
	};
	const body = render(SignUpPage);
	stubFetch(() => [400, { data: { username: { message: 'taken' } } }]);
	submit(body.querySelector('form'), values);
	await vi.waitFor(() => expect(body.textContent).toContain('taken'));
	stubFetch(() => [409, {}]);
	submit(body.querySelector('form'), values);
	await vi.waitFor(() => expect(body.textContent).not.toContain('taken'));
});

test('the header does not keep requesting the signed-in user', async () => {
	localStorage.setItem('auth', JSON.stringify({ token: 'tok', userId: 'u1' }));
	const fetch = stubFetch(() => [200, { username: 'uname' }]);
	isLoggedInStore.set(true);
	const body = render(Layout);
	await vi.waitFor(() => expect(body.textContent).toContain('HELLO! uname'));
	const calls = fetch.mock.calls.length;
	await new Promise((resolve) => setTimeout(resolve, 100));
	expect(fetch.mock.calls.length).toBe(calls);
});
