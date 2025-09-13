import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface User {
  social_links: {};
  description: string;
  banner_image_url: string;
  id: string;
  email: string;
  role: string;
  display_name?: string;
}

interface UserState {
  user: User | null;
  token: string | null;
  setUser: (user: User, token: string) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setUser: (user, token) => {
        localStorage.setItem("jwt_token", token); // Simpan token untuk interceptor axios
        set({ user, token });
      },
      logout: () => {
        localStorage.removeItem("jwt_token");
        set({ user: null, token: null });
      },
    }),
    {
      name: "user-storage", // nama item di local storage
      storage: createJSONStorage(() => localStorage),
    }
  )
);
