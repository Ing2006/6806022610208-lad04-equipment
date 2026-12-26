// ฟอร์มเพิ่มอุปกรณ์ (หน้าตาจาก Lab 3 ให้ไว้)
//
// CP3
//   - useMutation ที่ mutationFn เป็น addRequest จาก ../api
//   - handleSubmit เรียก add.mutate(name)
//   - สำเร็จ: ล้างช่อง แล้ว return queryClient.invalidateQueries(...)
//     ไม่สำเร็จ: ไม่ล้าง ให้ผู้ใช้แก้ข้อความเดิมต่อได้
//   - ปุ่ม disabled ระหว่างรอ และแสดง <p role="alert"> เมื่อผิดพลาด
import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addRequest } from "../api";

export function AddForm() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const add = useMutation({
    mutationFn: (itemName: string) => addRequest(itemName),
    onSuccess: () => {
      setName("");
      setErrorMessage("");
      return queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (err) => {
      setErrorMessage(err instanceof Error ? err.message : "เพิ่มไม่สำเร็จ");
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    add.mutate(name);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        ชื่ออุปกรณ์
        <input
          type="text"
          value={name}
          disabled={add.isPending}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <button type="submit" disabled={add.isPending}>
        เพิ่ม
      </button>
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}
    </form>
  );
}
