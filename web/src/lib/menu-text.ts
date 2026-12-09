/** nối các cột "a | b | c" của thực đơn dạng văn bản, bỏ cột rỗng ở cuối */
export const joinCols = (cols: string[]) => {
  const c = cols.map((x) => (x || '').replace(/\|/g, '/').trim());
  while (c.length > 1 && !c[c.length - 1]) c.pop();
  return c.join(' | ');
};
