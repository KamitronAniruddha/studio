
'use client';

export function getChatId(uid1: string, uid2: string): string {
  if (!uid1 || !uid2) {
    throw new Error("Both user IDs must be provided to generate a chat ID.");
  }
  return [uid1, uid2].sort().join('_');
}
