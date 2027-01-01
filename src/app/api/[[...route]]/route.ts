import { api } from "@/server/api";

/**
 * Next hands over a wrapped request that Node 24 cannot copy, which the API does for requests
 * without a content length, such as every DELETE. So pass on a plain one.
 */
function handler({ url, method, headers, body }: Request) {
  const init: RequestInit & { duplex: "half" } = { method, headers, body, duplex: "half" };
  return api.fetch(new Request(url, init));
}

export { handler as GET, handler as POST, handler as PUT, handler as DELETE };
