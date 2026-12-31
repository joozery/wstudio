import { api } from "@/server/api";

const handler = (request: Request) => api.fetch(request);

export { handler as GET, handler as POST, handler as PUT, handler as DELETE };
