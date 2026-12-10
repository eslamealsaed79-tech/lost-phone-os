/** Small arithmetic parser: no eval/Function, normal precedence, decimal and unary operators. */
export function calculate(input: string): string {
  const expression = input
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll(" ", "");
  const tokens = expression.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+*/%()-]/g);
  if (!tokens || tokens.join("") !== expression) return "Error";
  let index = 0;
  const primary = (): number => {
    const token = tokens[index++];
    if (token === "+") return primary();
    if (token === "-") return -primary();
    let value: number;
    if (token === "(") {
      value = sum();
      if (tokens[index++] !== ")") throw Error();
    } else {
      value = Number(token);
      if (token === undefined || !Number.isFinite(value)) throw Error();
    }
    while (tokens[index] === "%") {
      index++;
      value /= 100;
    }
    return value;
  };
  const product = (): number => {
    let n = primary();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const op = tokens[index++];
      const v = primary();
      n = op === "*" ? n * v : n / v;
    }
    return n;
  };
  const sum = (): number => {
    let n = product();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const op = tokens[index++];
      const v = product();
      n = op === "+" ? n + v : n - v;
    }
    return n;
  };
  try {
    const value = sum();
    return index === tokens.length && Number.isFinite(value)
      ? String(Number(value.toPrecision(12)))
      : "Error";
  } catch {
    return "Error";
  }
}
