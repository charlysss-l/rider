import { io } from "socket.io-client";

const URL = import.meta.env.VITE_SOCKET_URL || undefined;

export const socket = io(URL, {
  autoConnect: false,
  auth: (cb) => {
    cb({
      token: localStorage.getItem("accessToken"),
    });
  },
});
