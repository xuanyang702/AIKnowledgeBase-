export const 最小密码长度 = 8;

export function 校验新密码(密码) {
  const 文本 = String(密码 ?? "");

  if (!文本) {
    return "请输入密码";
  }

  if (文本.length < 最小密码长度) {
    return `密码长度不能少于 ${最小密码长度} 位`;
  }

  return "";
}
