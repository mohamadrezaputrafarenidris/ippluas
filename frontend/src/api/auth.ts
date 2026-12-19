import client from "@/api/client"
import type { AuthResponse, ProfilResponse, UserResponse } from "@/types"

export async function login(username: string, password: string) {
  const { data } = await client.post<AuthResponse>("/api/auth/login", { username, password })
  return data
}

export async function register(username: string, password: string, nama: string) {
  const { data } = await client.post<UserResponse>("/api/auth/register", { username, password, nama })
  return data
}

export async function ambilProfil() {
  const { data } = await client.get<ProfilResponse>("/api/pengguna/saya")
  return data
}

export async function perbaruiFcmToken(token: string) {
  const { data } = await client.put<UserResponse>("/api/pengguna/fcm-token", { token })
  return data
}
