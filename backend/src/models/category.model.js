const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("../db/sqlite");

/**
 * 创建新分类。
 * 参数：
 * - categoryData.parent_id：父分类 ID，可选
 * - categoryData.category_name：分类中文名称
 * - categoryData.category_code：分类唯一编码
 * - categoryData.sort_order：排序值，可选，默认 0
 * - categoryData.status：分类状态，可选，默认 active
 * 返回值：
 * - Promise<object>：返回新创建的分类对象
 * 异常：
 * - 当必填参数缺失或数据库写入失败时抛出错误
 */
async function createCategory(categoryData) {
  if (!categoryData?.category_name || !categoryData?.category_code) {
    throw new Error("创建分类失败：分类名称和分类编码不能为空");
  }

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO categories (
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      categoryData.parent_id ?? null,
      categoryData.category_name,
      categoryData.category_code,
      categoryData.sort_order ?? 0,
      categoryData.status ?? "active",
      当前时间,
      当前时间,
    ],
  );

  return getCategoryById(写入结果.lastID);
}

/**
 * 根据分类 ID 查询单个分类。
 * 参数：
 * - categoryId：分类主键 ID
 * 返回值：
 * - Promise<object | undefined>：存在时返回分类对象，不存在时返回 undefined
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getCategoryById(categoryId) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      id,
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    FROM categories
    WHERE id = ?`,
    [categoryId],
  );
}

/**
 * 获取完整树形分类结构。
 * 参数：
 * - 无
 * 返回值：
 * - Promise<Array<object>>：返回带 children 字段的树形分类数组
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getCategoryTree() {
  const 数据库 = await 获取数据库实例();
  const 分类列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    FROM categories
    ORDER BY sort_order ASC, id ASC`,
  );

  const 分类映射 = new Map(
    分类列表.map((分类) => [分类.id, { ...分类, children: [] }]),
  );
  const 根分类列表 = [];

  for (const 分类 of 分类映射.values()) {
    if (分类.parent_id === null) {
      根分类列表.push(分类);
      continue;
    }

    const 父分类 = 分类映射.get(分类.parent_id);
    if (父分类) {
      父分类.children.push(分类);
    }
  }

  return 根分类列表;
}

/**
 * 获取指定父分类的直接子分类列表。
 * 参数：
 * - parentId：父分类 ID
 * 返回值：
 * - Promise<Array<object>>：返回子分类数组
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getChildCategories(parentId) {
  const 数据库 = await 获取数据库实例();

  return 查询多条(
    数据库,
    `SELECT
      id,
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    FROM categories
    WHERE parent_id = ?
    ORDER BY sort_order ASC, id ASC`,
    [parentId],
  );
}

/**
 * 更新分类信息。
 * 参数：
 * - categoryId：待更新分类 ID
 * - updateData：允许更新 parent_id、category_name、category_code、sort_order、status
 * 返回值：
 * - Promise<object>：返回更新后的分类对象
 * 异常：
 * - 当没有可更新字段或数据库更新失败时抛出错误
 */
async function updateCategory(categoryId, updateData) {
  const 可更新字段 = [];
  const 参数列表 = [];

  if (Object.hasOwn(updateData, "parent_id")) {
    可更新字段.push("parent_id = ?");
    参数列表.push(updateData.parent_id ?? null);
  }

  if (updateData.category_name !== undefined) {
    可更新字段.push("category_name = ?");
    参数列表.push(updateData.category_name);
  }

  if (updateData.category_code !== undefined) {
    可更新字段.push("category_code = ?");
    参数列表.push(updateData.category_code);
  }

  if (updateData.sort_order !== undefined) {
    可更新字段.push("sort_order = ?");
    参数列表.push(updateData.sort_order);
  }

  if (updateData.status !== undefined) {
    可更新字段.push("status = ?");
    参数列表.push(updateData.status);
  }

  if (可更新字段.length === 0) {
    throw new Error("更新分类失败：未提供可更新字段");
  }

  参数列表.push(new Date().toISOString(), categoryId);

  const 数据库 = await 获取数据库实例();
  await 执行语句(
    数据库,
    `UPDATE categories
     SET ${可更新字段.join(", ")}, updated_at = ?
     WHERE id = ?`,
    参数列表,
  );

  return getCategoryById(categoryId);
}

/**
 * 删除分类及其所有下级分类。
 * 参数：
 * - categoryId：待删除分类 ID
 * 返回值：
 * - Promise<boolean>：删除成功返回 true；未删除任何记录返回 false
 * 异常：
 * - 当递归查询或删除失败时抛出错误
 */
async function deleteCategory(categoryId) {
  const 数据库 = await 获取数据库实例();

  return 执行事务(数据库, async () => {
    const 分类ID列表 = await 查询多条(
      数据库,
      `WITH RECURSIVE category_tree AS (
        SELECT id
        FROM categories
        WHERE id = ?
        UNION ALL
        SELECT categories.id
        FROM categories
        INNER JOIN category_tree ON categories.parent_id = category_tree.id
      )
      SELECT id FROM category_tree`,
      [categoryId],
    );

    if (分类ID列表.length === 0) {
      return false;
    }

    for (const 分类 of [...分类ID列表].reverse()) {
      await 执行语句(
        数据库,
        "DELETE FROM categories WHERE id = ?",
        [分类.id],
      );
    }

    return true;
  });
}

/**
 * 分页查询分类列表。
 * 参数：
 * - options.page：页码，从 1 开始
 * - options.pageSize：每页数量
 * 返回值：
 * - Promise<object>：返回 total、page、pageSize 和 list
 * 异常：
 * - 当分页参数非法或数据库查询失败时抛出错误
 */
async function listCategories(options = {}) {
  const page = Number(options.page || 1);
  const pageSize = Number(options.pageSize || 10);

  if (page < 1 || pageSize < 1) {
    throw new Error("查询分类列表失败：分页参数必须大于 0");
  }

  const offset = (page - 1) * pageSize;
  const 数据库 = await 获取数据库实例();
  const 总数结果 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );
  const 分类列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    FROM categories
    ORDER BY sort_order ASC, id ASC
    LIMIT ? OFFSET ?`,
    [pageSize, offset],
  );

  return {
    total: 总数结果.total,
    page,
    pageSize,
    list: 分类列表,
  };
}

module.exports = {
  createCategory,
  getCategoryById,
  getCategoryTree,
  getChildCategories,
  updateCategory,
  deleteCategory,
  listCategories,
};
