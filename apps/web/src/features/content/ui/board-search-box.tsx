import { useEffect, useRef } from "react";

import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { SEARCH_MAX_LENGTH, SEARCH_MIN_LENGTH } from "../model/board-search";

type BoardSearchBoxProps = {
  /** 무엇을 찾는 칸인지 (예: 공지사항) */
  label: string;
  q?: string;
  /** 비우고 검색하면 undefined 가 온다 */
  onSearch: (q: string | undefined) => void;
};

/**
 * 게시판 검색창. 글자마다 찾지 않고 검색 버튼이나 Enter 로 찾는다 —
 * 한글은 조합 중인 글자가 많아 입력마다 찾으면 결과가 계속 바뀐다.
 */
export const BoardSearchBox = ({ label, q, onSearch }: BoardSearchBoxProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // 뒤로 가기처럼 주소가 밖에서 바뀌면 입력칸도 맞춘다
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = q ?? "";
    }
  }, [q]);

  return (
    <form
      role="search"
      className="flex w-full gap-2 sm:w-80"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(inputRef.current?.value.trim() || undefined);
      }}
    >
      <Input
        ref={inputRef}
        type="search"
        name="q"
        aria-label={`${label} 검색`}
        placeholder="제목이나 내용으로 찾기"
        defaultValue={q}
        minLength={SEARCH_MIN_LENGTH}
        maxLength={SEARCH_MAX_LENGTH}
        enterKeyHint="search"
      />
      <Button type="submit" variant="outline">
        검색
      </Button>
    </form>
  );
};
