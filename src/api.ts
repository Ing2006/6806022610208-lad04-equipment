// ทุกฟังก์ชันที่คุยกับ API อยู่ไฟล์นี้ที่เดียว component ไม่เรียก fetch เอง
// อย่าลืม export หน้าฟังก์ชัน
//
// CP1
//   - getItems(): Promise<Equipment[]>   GET /api/items
//     ตรวจ res.ok ถ้าไม่ใช่ให้ throw new Error(`โหลดไม่สำเร็จ (${res.status})`)
//
// CP3 (ถ้า res.ok เป็น false ให้ throw ข้อความจาก server คือ body.message)
//   - addRequest(name)              POST   /api/items             ส่ง { name }
//   - borrowRequest(id, userId)     POST   /api/items/:id/borrow  ส่ง { userId }
//   - returnRequest(id)             POST   /api/items/:id/return
//   - removeRequest(id)             DELETE /api/items/:id
//   ทำสำเร็จแล้ว server ตอบ 204 ไม่มีเนื้อหา (ยกเว้นเพิ่ม) จึงไม่ต้อง res.json()

import type { Equipment } from "./types";

async function parseErrorMessage(res: Response): Promise<string> {
  const fallback = `โหลดไม่สำเร็จ (${res.status})`;
  try {
    const body = (await res.json()) as { message?: unknown };
    if (typeof body?.message === "string" && body.message.trim()) {
      return body.message;
    }
  } catch {
    // ใช้ข้อความ fallback เมื่อไม่มี JSON body
  }
  return fallback;
}

// CP1
export async function getItems(signal?: AbortSignal): Promise<Equipment[]> {
  const res = await fetch("/api/items", { signal });
  if (!res.ok) {
    throw new Error(`โหลดไม่สำเร็จ (${res.status})`);
  }
  return res.json() as Promise<Equipment[]>;
}

// CP3
export async function addRequest(name: string): Promise<Equipment> {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return res.json() as Promise<Equipment>;
}

export async function borrowRequest(id: string, userId: string): Promise<void> {
  const res = await fetch(`/api/items/${id}/borrow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  if (res.status !== 204) {
    await res.text();
  }
}

export async function returnRequest(id: string, userId: string): Promise<void> {
  const res = await fetch(`/api/items/${id}/return`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  if (res.status !== 204) {
    await res.text();
  }
}

export async function removeRequest(id: string): Promise<void> {
  const res = await fetch(`/api/items/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  if (res.status !== 204) {
    await res.text();
  }
}
