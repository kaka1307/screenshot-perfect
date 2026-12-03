import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { getRouter } from "@/router";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("transfers cached JSON data between independent routers", async () => {
    const serverRouter = getRouter();
    const browserRouter = getRouter();
    const key = ["ssr-transfer-test"];
    const data = { artists: [{ name: "SEVEN", active: true }], nextSlot: null };
    serverRouter.options.context.queryClient.setQueryData(key, data);

    expect(browserRouter.options.context.queryClient.getQueryData(key)).toBeUndefined();
    const state = await serverRouter.options.dehydrate?.();
    if (!state) throw new Error("Missing dehydrated router state");
    expect(typeof state.queryState).toBe("string");
    expect(JSON.parse(state.queryState).queries).toHaveLength(1);

    await browserRouter.options.hydrate?.(state);
    expect(browserRouter.options.context.queryClient.getQueryData(key)).toEqual(data);
    expect(browserRouter.options.defaultPreloadStaleTime).toBe(0);
  });

  it.each(['/sobre','/estilos','/estilos/blackwork','/portfolio','/artistas','/enquete','/agendar','/agendamento','/avaliacoes','/privacidade','/admin','/auth','/reset-password'])("matches %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
