import { rm } from "node:fs/promises";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	pi.registerCommand("wipe", {
		description: "Delete this session and start a new one",
		handler: async (_args, ctx) => {
			const sessionFile = ctx.sessionManager.getSessionFile();

			const result = await ctx.newSession({
				withSession: async (newCtx) => {
					if (!sessionFile) return;
					try {
						await rm(sessionFile, { force: true });
						newCtx.ui.notify("✓ New session started, old session permanently deleted", "info");
					} catch {
						newCtx.ui.notify("New session started, but the old session could not be deleted", "error");
					}
				},
			});

			if (result.cancelled) {
				ctx.ui.notify("Wipe cancelled", "info");
			}
		},
	});
}
