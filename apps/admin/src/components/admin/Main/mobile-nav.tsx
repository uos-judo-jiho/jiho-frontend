import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { type MouseEvent, type ReactNode, useState } from "react";

const iconButton =
  "flex size-11 items-center justify-center rounded-lg text-neutral-600 outline-none hover:bg-neutral-100 focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** 휴대폰의 위쪽 막대. 메뉴는 누를 때만 왼쪽에서 연다 */
export const MobileNav = ({
  search,
  children,
}: {
  /** 막대 오른쪽의 빠른 이동 */
  search: ReactNode;
  /** 열었을 때 보일 메뉴 */
  children: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  /** 메뉴를 고르면 닫는다. 지금 화면을 다시 골라도 닫힌다 */
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1 border-b border-gray-200 bg-white px-2">
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Trigger className={iconButton} aria-label="메뉴 열기">
          <Menu aria-hidden className="size-5" />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30" />
          <Dialog.Content
            aria-describedby={undefined}
            onClick={closeOnLink}
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl outline-none"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-gray-100 pr-2 pl-5">
              <Dialog.Title className="font-bold">지호 관리자</Dialog.Title>
              <Dialog.Close className={iconButton} aria-label="메뉴 닫기">
                <X aria-hidden className="size-5" />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Link to="/" className="flex-1 font-bold whitespace-nowrap">
        지호 관리자
      </Link>
      {/* 팔레트의 버튼은 담긴 칸을 다 채운다 */}
      <div className="w-11 shrink-0">{search}</div>
    </header>
  );
};
