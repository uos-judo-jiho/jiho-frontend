import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { useEffect } from "react";
import { Toaster } from "sonner";

import { queryClient } from "@/app/query-client";
import { router } from "@/app/router";
import { lockPortrait } from "@/shared/lib/lock-orientation";

const App = () => {
  // 물리 방향을 세로로 고정 — 가로 모드는 CSS 90° 회전으로 직접 처리하므로
  // OS 자동회전으로 뷰포트가 함께 돌아 이중 회전되는 것을 막는다.
  useEffect(() => {
    lockPortrait();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1c1c1c",
            color: "#fff",
            border: "1px solid #333",
          },
        }}
      />
    </QueryClientProvider>
  );
};

export default App;
