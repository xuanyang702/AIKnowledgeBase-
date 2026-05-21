#!/bin/bash
set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}  AI知识库项目一键Git提交脚本${NC}"
echo -e "${BLUE}=====================================${NC}"
echo ""

# 检查是否在Git仓库中
if [ ! -d ".git" ]; then
    echo -e "${RED}错误：当前目录不是Git仓库${NC}"
    exit 1
fi

# 检查是否有未提交的修改
if git diff --quiet && git diff --cached --quiet; then
    echo -e "${YELLOW}提示：没有检测到任何修改${NC}"
    exit 0
fi

# 显示修改的文件
echo -e "${GREEN}检测到以下修改：${NC}"
git status --short
echo ""

# 提交类型选择
echo -e "${BLUE}请选择提交类型：${NC}"
echo "1) feat    - 新功能"
echo "2) fix     - 修复bug"
echo "3) docs    - 文档更新"
echo "4) style   - 代码格式调整"
echo "5) refactor- 代码重构"
echo "6) test    - 添加测试"
echo "7) chore   - 配置/工具修改"
echo "8) speckit - Spec Kit生成内容"
echo ""

read -p "请输入数字 (1-8): " type_num

# 映射提交类型
case $type_num in
    1) type="feat" ;;
    2) type="fix" ;;
    3) type="docs" ;;
    4) type="style" ;;
    5) type="refactor" ;;
    6) type="test" ;;
    7) type="chore" ;;
    8) type="speckit" ;;
    *) echo -e "${RED}错误：无效的选择${NC}"; exit 1 ;;
esac

# 输入提交信息
read -p "请输入提交内容描述: " message

if [ -z "$message" ]; then
    echo -e "${RED}错误：提交信息不能为空${NC}"
    exit 1
fi

# 完整提交信息
full_message="${type}: ${message}"
echo ""
echo -e "${YELLOW}即将提交：${full_message}${NC}"
read -p "确认提交？(y/n): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo -e "${YELLOW}已取消提交${NC}"
    exit 0
fi

# 执行提交流程
echo ""
echo -e "${GREEN}1. 添加所有修改到暂存区...${NC}"
git add .

echo -e "${GREEN}2. 提交代码...${NC}"
git commit -m "$full_message"

echo -e "${GREEN}3. 推送到Gitee远程仓库...${NC}"
git push

echo ""
echo -e "${GREEN}✅ 提交成功！${NC}"
echo -e "${BLUE}提交信息：${full_message}${NC}"
echo -e "${BLUE}仓库地址：https://gitee.com/xuanx-yang/AI-Knowledge-Base${NC}"
