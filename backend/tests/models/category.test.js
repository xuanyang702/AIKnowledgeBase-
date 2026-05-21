const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-category-model-"),
);
const 测试数据库路径 = path.join(临时目录, "category-model.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const 分类模型 = require("../../src/models/category.model");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM categories");
  return 数据库;
}

test("createCategory 与 getCategoryById 应创建并查询分类", async () => {
  await 初始化测试数据库();

  const 创建结果 = await 分类模型.createCategory({
    category_name: "一级分类",
    category_code: "level-one",
    sort_order: 1,
  });

  const 查询结果 = await 分类模型.getCategoryById(创建结果.id);

  assert.equal(创建结果.category_name, "一级分类");
  assert.equal(查询结果.category_code, "level-one");
  assert.equal(查询结果.parent_id, null);
});

test("getCategoryTree 应返回树形分类结构", async () => {
  await 初始化测试数据库();

  const 顶级分类 = await 分类模型.createCategory({
    category_name: "产品文档",
    category_code: "product-docs",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    parent_id: 顶级分类.id,
    category_name: "快速开始",
    category_code: "quick-start",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    parent_id: 顶级分类.id,
    category_name: "接口说明",
    category_code: "api-docs",
    sort_order: 2,
  });

  const 分类树 = await 分类模型.getCategoryTree();

  assert.equal(分类树.length, 1);
  assert.equal(分类树[0].category_name, "产品文档");
  assert.equal(分类树[0].children.length, 2);
  assert.deepEqual(
    分类树[0].children.map((分类) => 分类.category_name),
    ["快速开始", "接口说明"],
  );
});

test("getChildCategories 应返回指定父分类的直接子分类", async () => {
  await 初始化测试数据库();

  const 顶级分类 = await 分类模型.createCategory({
    category_name: "接入文档",
    category_code: "integration-docs",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    parent_id: 顶级分类.id,
    category_name: "服务端接入",
    category_code: "server-integration",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    parent_id: 顶级分类.id,
    category_name: "前端接入",
    category_code: "frontend-integration",
    sort_order: 2,
  });

  const 子分类列表 = await 分类模型.getChildCategories(顶级分类.id);

  assert.equal(子分类列表.length, 2);
  assert.deepEqual(
    子分类列表.map((分类) => 分类.category_code),
    ["server-integration", "frontend-integration"],
  );
});

test("updateCategory 应更新分类信息", async () => {
  await 初始化测试数据库();

  const 创建结果 = await 分类模型.createCategory({
    category_name: "原始分类",
    category_code: "original-category",
    sort_order: 1,
  });

  const 更新结果 = await 分类模型.updateCategory(创建结果.id, {
    category_name: "更新后分类",
    category_code: "updated-category",
    sort_order: 8,
    status: "disabled",
  });

  assert.equal(更新结果.category_name, "更新后分类");
  assert.equal(更新结果.category_code, "updated-category");
  assert.equal(更新结果.sort_order, 8);
  assert.equal(更新结果.status, "disabled");
});

test("deleteCategory 应联动删除下级分类数据", async () => {
  const 数据库 = await 初始化测试数据库();

  const 顶级分类 = await 分类模型.createCategory({
    category_name: "知识中心",
    category_code: "knowledge-center",
    sort_order: 1,
  });
  const 二级分类 = await 分类模型.createCategory({
    parent_id: 顶级分类.id,
    category_name: "模型能力",
    category_code: "model-capability",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    parent_id: 二级分类.id,
    category_name: "嵌入模型",
    category_code: "embedding-model",
    sort_order: 1,
  });

  const 删除结果 = await 分类模型.deleteCategory(顶级分类.id);
  const 顶级分类记录 = await 分类模型.getCategoryById(顶级分类.id);
  const 二级分类记录 = await 分类模型.getCategoryById(二级分类.id);
  const 剩余数量 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );

  assert.equal(删除结果, true);
  assert.equal(顶级分类记录, undefined);
  assert.equal(二级分类记录, undefined);
  assert.equal(剩余数量.total, 0);
});

test("listCategories 应支持分页查询分类列表", async () => {
  await 初始化测试数据库();

  await 分类模型.createCategory({
    category_name: "分类一",
    category_code: "category-1",
    sort_order: 1,
  });
  await 分类模型.createCategory({
    category_name: "分类二",
    category_code: "category-2",
    sort_order: 2,
  });
  await 分类模型.createCategory({
    category_name: "分类三",
    category_code: "category-3",
    sort_order: 3,
  });

  const 分页结果 = await 分类模型.listCategories({
    page: 2,
    pageSize: 1,
  });

  assert.equal(分页结果.total, 3);
  assert.equal(分页结果.page, 2);
  assert.equal(分页结果.pageSize, 1);
  assert.equal(分页结果.list.length, 1);
  assert.equal(分页结果.list[0].category_code, "category-2");
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
