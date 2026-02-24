import { post, get } from "./client";
import type { TokenResponse, UserProfileResponse } from "@/shared/types";

export const authApi = {
  loginByPassword(username: string, password: string): Promise<TokenResponse> {
    return post<TokenResponse>("/api/auth/login/password", {
      username,
      password,
    });
  },

  getMe(): Promise<UserProfileResponse> {
    return get<UserProfileResponse>("/api/auth/me");
  },
};
