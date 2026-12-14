export function push<T>(items: T[], value: T) {
  return [...items.slice(-99), value];
}
