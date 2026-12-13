type Memo<Input, Output> = {
  input: Input;
  output: Output;
};

export function haveSameValues<Value extends object>(left: Value, right: Value): boolean {
  if (left === right) {
    return true;
  }

  let keyCount = 0;

  for (const key in left) {
    if (!Object.hasOwn(left, key)) {
      continue;
    }

    if (!Object.hasOwn(right, key)) {
      return false;
    }

    if (!Object.is(left[key], right[key])) {
      return false;
    }

    keyCount += 1;
  }

  for (const key in right) {
    if (Object.hasOwn(right, key)) {
      keyCount -= 1;
    }
  }

  return keyCount === 0;
}

function isFresh<Input extends object, Output>(
  memo: Memo<Input, Output> | null,
  input: Input,
): memo is Memo<Input, Output> {
  if (memo === null) {
    return false;
  }

  return haveSameValues(memo.input, input);
}

export function memoizeLatest<Input extends object, Output>(
  create: (input: Input) => Output,
): (input: Input) => Output {
  let latest: Memo<Input, Output> | null = null;

  function readLatest(input: Input): Output {
    if (!isFresh(latest, input)) {
      latest = {
        input,
        output: create(input),
      };
    }

    return latest.output;
  }

  return readLatest;
}
