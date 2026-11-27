"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { SESSION_COOKIE, createSessionToken, safeEqual, verifySessionToken } from "@/lib/session";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { reply } from "@/lib/bot";
import { CATEGORIES, STATUSES, WARDS } from "@/lib/site";

async function requireAdmin() {
  const ok = await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!ok) redirect("/admin/login");
}

export async function login(_: unknown, form: FormData) {
  if (!rateLimit(`login:${clientIp(await headers())}`, 8, 15 * 60_000)) return { error: "Too many attempts. Try again in 15 minutes." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const okEmail = safeEqual(email, (process.env.ADMIN_EMAIL ?? "").toLowerCase());
  const okPass = !!process.env.ADMIN_PASSWORD && safeEqual(password, process.env.ADMIN_PASSWORD);
  if (!okEmail || !okPass) return { error: "Invalid email or password." };
  const { token, maxAge } = await createSessionToken();
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge, path: "/" });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function updateMessage(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const status = String(form.get("status") ?? "");
  const category = String(form.get("category") ?? "");
  const ward = String(form.get("ward") ?? "");
  await db.message.update({
    where: { id },
    data: {
      ...(STATUSES.includes(status as never) ? { status } : {}),
      ...(CATEGORIES.includes(category as never) ? { category } : {}),
      ...(WARDS.includes(ward as never) ? { ward } : ward === "" ? {} : {}),
      adminNote: String(form.get("adminNote") ?? "").slice(0, 2000) || null,
    },
  });
  revalidatePath(`/admin/inbox/${id}`);
  revalidatePath("/admin/inbox");
}

export async function sendReply(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const body = String(form.get("body") ?? "").trim();
  const m = await db.message.findUnique({ where: { id }, include: { contact: true } });
  if (!m?.contact || !body) return;
  await reply(m.contact.id, m.contact.phone, body.slice(0, 4000));
  if (m.status === "new") await db.message.update({ where: { id }, data: { status: "reviewed" } });
  revalidatePath(`/admin/inbox/${id}`);
}

export async function createPoll(form: FormData) {
  await requireAdmin();
  const question = String(form.get("question") ?? "").trim();
  const options = String(form.get("options") ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 9);
  if (!question || options.length < 2) return;
  const activate = form.get("active") === "on";
  if (activate) await db.poll.updateMany({ data: { active: false } });
  await db.poll.create({ data: { question, active: activate, options: { create: options.map((label, i) => ({ label, order: i + 1 })) } } });
  revalidatePath("/admin/polls");
  revalidatePath("/");
}

export async function togglePoll(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const p = await db.poll.findUnique({ where: { id } });
  if (!p) return;
  if (!p.active) await db.poll.updateMany({ data: { active: false } });
  await db.poll.update({ where: { id }, data: { active: !p.active } });
  revalidatePath("/admin/polls");
  revalidatePath("/");
}

export async function saveEngagement(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const ward = String(form.get("ward") ?? "");
  const data = {
    title: String(form.get("title") ?? "").trim(),
    date: new Date(String(form.get("date"))),
    location: String(form.get("location") ?? "").trim(),
    ward: WARDS.includes(ward as never) ? ward : null,
    category: String(form.get("category") ?? "General").trim() || "General",
    summary: String(form.get("summary") ?? "").trim(),
    imageUrl: String(form.get("imageUrl") ?? "").trim() || null,
    published: form.get("published") === "on",
  };
  if (!data.title || isNaN(data.date.getTime())) return;
  if (id) await db.engagement.update({ where: { id }, data });
  else await db.engagement.create({ data });
  revalidatePath("/admin/engagements");
  revalidatePath("/engagements");
  revalidatePath("/");
  redirect("/admin/engagements");
}

export async function deleteEngagement(form: FormData) {
  await requireAdmin();
  await db.engagement.delete({ where: { id: String(form.get("id")) } });
  revalidatePath("/admin/engagements");
  revalidatePath("/engagements");
  revalidatePath("/");
}
