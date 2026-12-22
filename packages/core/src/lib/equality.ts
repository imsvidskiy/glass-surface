export function haveSameValues<Value extends object>(left: Value, right: Value): boolean {
  if (left === right) {
    return true;
  }

  const keys = Object.keys(left) as (keyof Value)[];

  if (keys.length !== Object.keys(right).length) {
    return false;
  }

  return keys.every((key) => {
    if (!Object.hasOwn(right, key)) {
      return false;
    }

    return Object.is(left[key], right[key]);
  });
}
