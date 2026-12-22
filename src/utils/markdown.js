const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:'];

function isSafeUrl(url) {
	try {
		// Relative URLs resolve against the base and are safe.
		return SAFE_PROTOCOLS.includes(new URL(url, 'https://relative.invalid').protocol);
	} catch {
		return false;
	}
}

function removeUnsafeUrls(node) {
	for (const name of ['href', 'src']) {
		const url = node.properties?.[name];
		if (url !== undefined && !isSafeUrl(url)) delete node.properties[name];
	}
	node.children?.forEach(removeUnsafeUrls);
}

// Job posts are written by other users, so drop links such as "javascript:".
export const safeUrlPlugin = { rehypePlugin: () => removeUnsafeUrls };
