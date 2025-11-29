import { atom } from "recoil";
import { getToken, getRole } from "../utils/auth";

export const authState = atom({
  key: "authState",
  default: {
    token: getToken(),
    role: getRole(),
  },
});
