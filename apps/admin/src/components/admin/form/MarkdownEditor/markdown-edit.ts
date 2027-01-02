/** 본문과 커서(고른 범위) */
export type TextState = { text: string; start: number; end: number };

export type BlockStyle = "heading" | "bullet" | "number" | "quote";

/** 줄 맨 앞의 제목·목록·인용 기호 */
const BLOCK_PREFIX = /^(#{1,6}|[-*+]|\d+\.|>) +/;

const PREFIXES: Record<
  BlockStyle,
  { pattern: RegExp; make: (index: number) => string }
> = {
  heading: { pattern: /^#{1,6} +/, make: () => "## " },
  bullet: { pattern: /^[-*+] +/, make: () => "- " },
  number: { pattern: /^\d+\. +/, make: (index) => `${index + 1}. ` },
  quote: { pattern: /^> +/, make: () => "> " },
};

/**
 * 커서가 있는 줄, 또는 고른 줄 전체를 제목·목록·인용으로 바꾼다.
 * 이미 그 모양이면 기호를 지우고, 다른 모양이면 기호를 바꾼다.
 */
export const toggleBlock = (
  { text, start, end }: TextState,
  style: BlockStyle,
): TextState => {
  const { pattern, make } = PREFIXES[style];
  const from = text.lastIndexOf("\n", start - 1) + 1;
  const nextBreak = text.indexOf("\n", end);
  const to = nextBreak === -1 ? text.length : nextBreak;
  const lines = text.slice(from, to).split("\n");
  const filled = lines.filter((line) => line.trim());
  const isOn = filled.length > 0 && filled.every((line) => pattern.test(line));

  let index = 0;
  const changed = lines.map((line) => {
    // 여러 줄을 골랐을 때 사이의 빈 줄에는 기호를 붙이지 않는다
    if (!line.trim() && lines.length > 1) return line;
    const bare = line.replace(BLOCK_PREFIX, "");
    return isOn ? bare : make(index++) + bare;
  });
  const block = changed.join("\n");
  const next = text.slice(0, from) + block + text.slice(to);

  if (lines.length > 1) {
    return { text: next, start: from, end: from + block.length };
  }
  // 한 줄이면 커서를 글자 기준으로 제자리에 둔다
  const shift = block.length - (to - from);
  return {
    text: next,
    start: Math.max(from, start + shift),
    end: Math.max(from, end + shift),
  };
};

const BOLD_SAMPLE = "굵은 글씨";

/** 고른 글자를 굵게 한다. 고르지 않았으면 커서가 놓인 낱말을 쓴다 */
export const toggleBold = (state: TextState): TextState => {
  const next = wrapBold(state);
  const isSample = next.text.slice(next.start, next.end) === BOLD_SAMPLE;
  if (state.start !== state.end || isSample) return next;
  // 낱말을 고른 채로 두면 이어서 친 글자가 그 낱말을 지운다
  const isOn = next.text.length > state.text.length;
  const caret = next.end + (isOn ? 2 : 0);
  return { text: next.text, start: caret, end: caret };
};

const wrapBold = ({ text, start, end }: TextState): TextState => {
  let from = start;
  let to = end;
  if (from === to) {
    while (from > 0 && /\S/.test(text[from - 1])) from--;
    while (to < text.length && /\S/.test(text[to])) to++;
  }
  // 기호 안쪽에 빈칸이 있으면 굵게 보이지 않는다
  while (from < to && /\s/.test(text[from])) from++;
  while (to > from && /\s/.test(text[to - 1])) to--;

  const before = text.slice(0, from);
  const after = text.slice(to);
  const picked = text.slice(from, to);

  if (!picked) {
    return {
      text: `${before}**${BOLD_SAMPLE}**${after}`,
      start: from + 2,
      end: from + 2 + BOLD_SAMPLE.length,
    };
  }
  if (/^\*\*[^]+\*\*$/.test(picked)) {
    return {
      text: before + picked.slice(2, -2) + after,
      start: from,
      end: to - 4,
    };
  }
  if (before.endsWith("**") && after.startsWith("**")) {
    return {
      text: before.slice(0, -2) + picked + after.slice(2),
      start: from - 2,
      end: to - 2,
    };
  }
  return {
    text: `${before}**${picked}**${after}`,
    start: from + 2,
    end: to + 2,
  };
};

const LINK_SAMPLE = "링크 이름";
const LINK_URL = "https://";

/** 링크를 넣고, 이어서 적을 곳(이름 또는 주소)을 골라 둔다 */
export const insertLink = ({ text, start, end }: TextState): TextState => {
  const picked = text.slice(start, end);
  const isUrl = /^https?:\/\/\S+$/.test(picked);
  const label = isUrl || !picked ? LINK_SAMPLE : picked;
  const url = isUrl ? picked : LINK_URL;
  const labelAt = start + 1;
  const urlAt = labelAt + label.length + 2;

  return {
    text: `${text.slice(0, start)}[${label}](${url})${text.slice(end)}`,
    ...(picked && !isUrl
      ? { start: urlAt, end: urlAt + url.length }
      : { start: labelAt, end: labelAt + label.length }),
  };
};

/** 커서 자리에 따로 한 줄을 넣고 그 다음 줄로 커서를 옮긴다 */
export const insertLines = (
  { text, end }: TextState,
  lines: string,
): TextState => {
  const before = text.slice(0, end);
  const lead = !before || before.endsWith("\n") ? "" : "\n";
  const inserted = `${lead}${lines}\n`;
  const caret = end + inserted.length;
  return {
    text: before + inserted + text.slice(end),
    start: caret,
    end: caret,
  };
};

/**
 * 목록이나 인용에서 줄을 바꾸면 다음 줄에도 기호를 붙인다. 내용이 없는 항목에서
 * 바꾸면 기호를 지우고 목록을 끝낸다. 해당하지 않으면 null.
 *
 * 휴대폰 키보드는 Enter 키를 제대로 알려 주지 않을 때가 많아, 누른 키가 아니라
 * 바뀐 본문을 보고 판단한다.
 */
export const continueBlock = (
  previous: string,
  next: string,
  caret: number,
): TextState | null => {
  const isLineBreak =
    next[caret - 1] === "\n" &&
    next.slice(0, caret - 1) + next.slice(caret) === previous;
  if (!isLineBreak) return null;

  const from = next.lastIndexOf("\n", caret - 2) + 1;
  const match = /^(\s*)([-*+]|\d+\.|>) +(.*)$/.exec(
    next.slice(from, caret - 1),
  );
  if (!match) return null;

  const [, indent, marker, content] = match;
  if (!content.trim()) {
    const at = from + 1;
    return {
      text: `${next.slice(0, from)}\n${next.slice(caret)}`,
      start: at,
      end: at,
    };
  }
  const number = /^\d+/.exec(marker);
  const prefix = `${indent}${number ? `${Number(number[0]) + 1}.` : marker} `;
  const at = caret + prefix.length;
  return {
    text: next.slice(0, caret) + prefix + next.slice(caret),
    start: at,
    end: at,
  };
};

/** 글쓴이가 아닌 쪽(사진 올리기 완료)에서 본문이 바뀌었을 때 커서가 있어야 할 곳 */
export const keepSelection = (previous: TextState, next: string): TextState => {
  const { text } = previous;
  const limit = Math.min(text.length, next.length);
  let head = 0;
  while (head < limit && text[head] === next[head]) head++;
  let tail = 0;
  while (
    tail < limit - head &&
    text[text.length - 1 - tail] === next[next.length - 1 - tail]
  ) {
    tail++;
  }
  const move = (at: number) => {
    if (at <= head) return at;
    if (at >= text.length - tail) return at + next.length - text.length;
    return next.length - tail;
  };
  return { text: next, start: move(previous.start), end: move(previous.end) };
};
