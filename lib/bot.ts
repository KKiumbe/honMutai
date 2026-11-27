import { db } from "./db";
import { classify, detectWard } from "./classify";
import { sendText, type InboundMessage } from "./sikika";
import { site, WARDS } from "./site";

const GREETING = /^(hi|hello|hey|habari|mambo|sasa|niaje|menu|start|chamgei|hujambo|good (morning|afternoon|evening))\b[!. ]*$/i;

const MENU = `Karibu! 🙏 You've reached Team ${site.shortName} — ${site.seat}. ${site.slogan} ${site.hashtag}

Reply with:
1️⃣ Share an issue, idea or opinion
2️⃣ Vote in this week's opinion poll
3️⃣ Upcoming & recent engagements

Or simply type your message — every message is read by the team.`;

/** Store an outbound message and try to deliver it through Sikika. */
export async function reply(contactId: string, phone: string, body: string) {
  const res = await sendText(phone, body);
  await db.message.create({
    data: { channel: "whatsapp", direction: "out", body, phone, contactId, status: res.ok ? "sent" : "failed", externalId: res.id, adminNote: res.error },
  });
  return res;
}

async function activePollText() {
  const poll = await db.poll.findFirst({ where: { active: true }, include: { options: { orderBy: { order: "asc" } } }, orderBy: { createdAt: "desc" } });
  if (!poll) return null;
  return `🗳️ ${poll.question}\n\n${poll.options.map((o) => `P${o.order} – ${o.label}`).join("\n")}\n\nReply with the code, e.g. P1`;
}

export async function handleInbound(msg: InboundMessage, raw: unknown) {
  if (msg.externalId && (await db.message.findUnique({ where: { externalId: msg.externalId } }))) return; // duplicate delivery

  const contact = await db.contact.upsert({
    where: { phone: msg.from },
    create: { phone: msg.from, name: msg.name, lastInAt: new Date() },
    update: { lastInAt: new Date(), ...(msg.name ? { name: msg.name } : {}) },
  });

  const text = msg.text.trim();
  const lower = text.toLowerCase();
  const { category, sentiment, ward } = classify(text);
  const isMenuReply = /^[123]$/.test(lower) || /^p\s?\d+$/.test(lower) || GREETING.test(text) || lower === "poll" || lower === "events";

  if (ward && !contact.ward) await db.contact.update({ where: { id: contact.id }, data: { ward } });

  await db.message.create({
    data: {
      channel: "whatsapp", direction: "in", body: text, name: contact.name, phone: msg.from, contactId: contact.id,
      ward: ward ?? contact.ward, category: isMenuReply ? "General" : category, sentiment: isMenuReply ? "neutral" : sentiment,
      status: isMenuReply ? "archived" : "new", externalId: msg.externalId, raw: JSON.stringify(raw).slice(0, 20000),
    },
  });

  // --- Bot flow ---
  if (GREETING.test(text)) return reply(contact.id, msg.from, MENU);

  if (lower === "1") {
    return reply(contact.id, msg.from, `Go ahead — type your issue, idea or opinion. Please mention your ward (${WARDS.join(", ")}) so we can route it correctly.`);
  }

  if (lower === "2" || lower === "poll") {
    return reply(contact.id, msg.from, (await activePollText()) ?? "There is no open poll right now. Watch this space! 🙏");
  }

  if (lower === "3" || lower === "events") {
    const items = await db.engagement.findMany({ where: { published: true }, orderBy: { date: "desc" }, take: 4 });
    const lines = items.map((e) => `• ${e.date.toLocaleDateString("en-KE", { day: "numeric", month: "short" })} — ${e.title} (${e.location})`);
    return reply(contact.id, msg.from, `📍 Recent engagements:\n${lines.join("\n")}\n\nMore: ${process.env.PUBLIC_SITE_URL ?? ""}/engagements`.trim());
  }

  const vote = lower.match(/^p\s?(\d+)$/);
  if (vote) {
    const poll = await db.poll.findFirst({ where: { active: true }, include: { options: true }, orderBy: { createdAt: "desc" } });
    const option = poll?.options.find((o) => o.order === Number(vote[1]));
    if (!poll || !option) return reply(contact.id, msg.from, "That poll option isn't valid. Reply 2 to see the current poll.");
    const existing = await db.vote.findUnique({ where: { pollId_voterKey: { pollId: poll.id, voterKey: `wa:${msg.from}` } } });
    if (existing) return reply(contact.id, msg.from, "You've already voted in this poll — asante! 🙏");
    await db.vote.create({ data: { pollId: poll.id, optionId: option.id, channel: "whatsapp", voterKey: `wa:${msg.from}`, ward: contact.ward ?? detectWard(text) } });
    return reply(contact.id, msg.from, `✅ Vote recorded: "${option.label}". Asante for making your voice heard! ${site.hashtag}`);
  }

  // Free-form feedback: acknowledge (once per 6h so long conversations don't get spammed)
  const recentAck = await db.message.findFirst({
    where: { contactId: contact.id, direction: "out", body: { startsWith: "Asante" }, createdAt: { gt: new Date(Date.now() - 6 * 3600_000) } },
  });
  if (!recentAck) {
    return reply(contact.id, msg.from, `Asante sana! 🙏 Your message has been received by Team ${site.shortName}. ${(ward ?? contact.ward) ? "" : "If you haven't already, tell us your ward. "}Reply MENU for more options.`);
  }
}
