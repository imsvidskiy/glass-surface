import { haveSameValues } from "./equality";

type Memo<Input, Output> = {
  input: Input;
  output: Output;
};

export function memoizeLatest<Input extends object, Output>(
  create: (input: Input) => Output,
): (input: Input) => Output {
  let latest: Memo<Input, Output> | null = null;

  function readLatest(input: Input): Output {
    if (latest !== null) {
      if (haveSameValues(latest.input, input)) {
        return latest.output;
      }
    }

    const output = create(input);

    latest = {
      input,
      output,
    };

    return output;
  }

  return readLatest;
}
