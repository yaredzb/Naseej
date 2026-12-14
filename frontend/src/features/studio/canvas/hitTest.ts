export function hit(x: number, y: number, cell: number) {
  return [Math.floor(x / cell), Math.floor(y / cell)];
}
