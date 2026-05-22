import { http } from "./http";

function 登录请求(payload) {
  return http.post("/users/login", payload);
}

function 注册请求(payload) {
  return http.post("/users/register", payload);
}

function 获取当前用户信息() {
  return http.get("/users/me");
}

export {
  登录请求,
  注册请求,
  获取当前用户信息,
};
