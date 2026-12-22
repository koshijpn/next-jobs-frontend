import { flushSync, mount } from 'svelte';
import { vi } from 'vitest';

export function render(component, props = {}) {
	mount(component, { target: document.body, props });
	flushSync();
	return document.body;
}

// Replaces fetch. `reply` maps (url, options) to [status, body].
export function stubFetch(reply) {
	const fetch = vi.fn(async (url, options) => {
		const [status, body] = reply(url, options);
		return new Response(JSON.stringify(body), { status });
	});
	vi.stubGlobal('fetch', fetch);
	return fetch;
}

export function submit(form, values = {}) {
	// jsdom lacks the named properties that browsers put on forms.
	for (const element of form.elements) {
		if (element.name) {
			Object.defineProperty(form, element.name, { value: element, configurable: true });
		}
	}
	for (const [name, value] of Object.entries(values)) form.elements[name].value = value;
	form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}
