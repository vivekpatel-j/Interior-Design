import { ROOM_FALLBACK } from "../constants/dashboard.constants";
import type { TimeOfDay } from "../types/dashboard.types";

export function getRoomFallback(roomName: string, tod: TimeOfDay): string {
  const key =
    Object.keys(ROOM_FALLBACK).find((k) =>
      roomName.toLowerCase().includes(k),
    ) || "bedroom";
  return ROOM_FALLBACK[key][tod];
}
