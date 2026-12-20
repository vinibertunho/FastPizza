import { supportLinks, testSupportNumber } from "../../../src/lib/whatsapp-support";

export const dynamic = "force-dynamic";

export function GET() {
  const number = (process.env.WHATSAPP_PIZZARIA || testSupportNumber).replace(/\D/g, "");
  const topics = supportLinks(number);
  return Response.json({ configured: Boolean(topics), topics: topics ?? [] }, {
    headers: { "Cache-Control": "no-store" },
  });
}
