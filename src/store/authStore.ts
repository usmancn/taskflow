"use client";
import { create } from "zustand";
import { v4 as uuid } from "uuid";
import { User } from "@/lib/types";
import { storage } from "@/lib/storage";

interface AuthStore {
  currentUser: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  init: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  currentUser: null,

  init: () => {
    import("@/lib/seed").then(({ seedDemoAccount }) => seedDemoAccount());
    const user = storage.getCurrentUser();
    set({ currentUser: user });
  },


  login: (email, password) => {
    const users = storage.getUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, error: "E-posta veya şifre hatalı." };
    storage.saveCurrentUser(user);
    set({ currentUser: user });
    return { ok: true };
  },

  register: (name, email, password) => {
    const users = storage.getUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "Bu e-posta zaten kayıtlı." };
    }
    const newUser: User = {
      id: uuid(),
      name,
      email,
      password,
      createdAt: new Date().toISOString(),
    };
    storage.saveUsers([...users, newUser]);
    storage.saveCurrentUser(newUser);
    set({ currentUser: newUser });
    return { ok: true };
  },

  logout: () => {
    storage.saveCurrentUser(null);
    set({ currentUser: null });
  },
}));
