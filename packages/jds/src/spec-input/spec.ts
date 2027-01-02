/**
 * 입력칸을 그리고 검사하는 방법. 서버가 정해서 내려준다 (api 의 `FieldInput`).
 *
 * 화면은 "전화번호", "학번" 같은 종류를 알 필요 없이 이 값대로만 그린다.
 */
export type InputSpec = {
  multiline: boolean;
  inputMode: "text" | "numeric" | "tel";
  /** 숫자만 받는다. 값에도 숫자만 담긴다 */
  digitsOnly: boolean;
  /** 숫자를 보여 줄 모양. `#` 이 숫자 한 자리다 (예: `###-####-####`) */
  mask: string | null;
  maxLength: number;
  /** 값 전체가 맞아야 하는 정규식 */
  pattern: string | null;
  patternMessage: string | null;
  placeholder: string;
  /** 칸 아래에 늘 보여 줄 안내. `SpecInput` 을 쓰는 화면이 그린다 */
  hint?: string | null;
  autoComplete: string | null;
};

const digitsOf = (text: string) => text.replace(/\D/g, "");

/** 입력한 글자에서 저장할 값만 남긴다. `010-1234-5678` → `01012345678` */
export const toValue = (spec: InputSpec, text: string): string =>
  (spec.digitsOnly ? digitsOf(text) : text).slice(0, spec.maxLength);

/** 저장한 값을 보여 줄 모양으로 바꾼다. 기호는 뒤에 숫자가 있을 때만 붙인다 */
export const toDisplay = (
  { mask }: Pick<InputSpec, "mask">,
  value: string,
): string => {
  if (!mask) return value;

  let shown = "";
  let next = 0;
  for (const symbol of mask) {
    if (next >= value.length) break;
    shown += symbol === "#" ? value[next++] : symbol;
  }
  // 모양보다 긴 값도 잘라 숨기지 않는다
  return shown + value.slice(next);
};

/** 앞에서부터 숫자 `count` 개를 지난 자리 */
export const caretAfterDigits = (shown: string, count: number): number => {
  let seen = 0;
  for (let index = 0; index < shown.length; index++) {
    if (seen === count) return index;
    if (/\d/.test(shown[index])) seen++;
  }
  return shown.length;
};

/** 값이 규칙에 맞지 않으면 이유를, 맞으면 null 을 준다 */
export const validateSpec = (
  spec: InputSpec,
  value: string,
  { required = false }: { required?: boolean } = {},
): string | null => {
  if (!value.trim()) return required ? "필수 항목입니다." : null;
  if (value.length > spec.maxLength)
    return `${spec.maxLength.toLocaleString("ko-KR")}자까지 쓸 수 있습니다.`;
  if (spec.pattern && !new RegExp(spec.pattern).test(value))
    return spec.patternMessage ?? "형식에 맞게 입력해 주세요.";
  return null;
};
