import {
	type ServerType as HonoServerType,
	serve as honoServe,
} from "@hono/node-server";
import app from "./app.js";
import { deleteAllMocks, deleteMock, registerMock } from "./store.js";

export type ServerType = HonoServerType;

export const serve = (port = 8080): ServerType => {
	return honoServe({
		fetch: app.fetch,
		port,
	});
};

export { deleteAllMocks, deleteMock, registerMock };
