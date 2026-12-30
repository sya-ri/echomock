import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { deleteAllMocks, registerMock, serve } from "@sya-ri/echomock";

async function startServer(t) {
	const server = serve(0);
	t.after(() => new Promise((resolve) => server.close(resolve)));
	t.after(deleteAllMocks);
	await once(server, "listening");
	return `http://127.0.0.1:${server.address().port}`;
}

test("serve handles mock registration, binary responses and deletion", async (t) => {
	const origin = await startServer(t);
	const headers = {
		"X-ECHOMOCK-METHOD": "GET",
		"X-ECHOMOCK-PATH": "/file",
	};
	const bytes = new Uint8Array([0, 128, 255]);
	const registration = await fetch(`${origin}/echomock`, {
		method: "POST",
		headers: {
			...headers,
			"X-ECHOMOCK-CODE": "201",
			"X-ECHOMOCK-RES-Content-Type": "application/octet-stream",
		},
		body: bytes,
	});
	assert.equal(registration.status, 200);
	const response = await fetch(`${origin}/file`);
	assert.equal(response.status, 201);
	assert.equal(
		response.headers.get("content-type"),
		"application/octet-stream",
	);
	assert.deepEqual(new Uint8Array(await response.arrayBuffer()), bytes);

	const removal = await fetch(`${origin}/echomock`, {
		method: "DELETE",
		headers,
	});
	assert.equal(removal.status, 200);
	assert.equal((await fetch(`${origin}/file`)).status, 404);
});

test("registerMock sends only the bytes in the supplied view", async (t) => {
	const origin = await startServer(t);
	const body = new Uint8Array([1, 2, 3, 4]).subarray(1, 3);
	registerMock({ method: "GET", path: "/view", code: 200, headers: {}, body });
	const response = await fetch(`${origin}/view`);
	assert.deepEqual(new Uint8Array(await response.arrayBuffer()), body);
});
