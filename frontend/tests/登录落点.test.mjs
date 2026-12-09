import test from "node:test";
import assert from "node:assert/strict";
import { 登录后的路径 } from "../src/utils/home-path.js";

test("普通用户登录后进入学习首页，管理员进入教程管理", () => {
  assert.equal(登录后的路径(["consumer"]), "/learn");
  assert.equal(登录后的路径(["admin"]), "/admin/tutorials");
  assert.equal(登录后的路径(["consumer"], "/search"), "/learn");
  assert.equal(登录后的路径(["admin"], "/learn/search"), "/learn/search");
});
