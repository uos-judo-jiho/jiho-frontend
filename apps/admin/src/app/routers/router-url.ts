export const RouterUrl = {
  홈: "/",
  로그인: "/login",
  회원가입: "/register",
  뉴스: {
    목록: "/news",
    갤러리목록: "/news/gallery",
    년도별: ({ year }: { year: number }) => `/news/${year}`,
    갤러리: ({ year }: { year: number }) => `/news/${year}/gallery`,
    갤러리작성: ({ year }: { year: number }) => `/news/${year}/gallery/write`,
    상세: ({ year, id }: { year: number; id: number }) => `/news/${year}/${id}`,
    작성: ({ year }: { year: number }) => `/news/${year}/write`,
  },
  공지사항: {
    목록: "/notice",
    상세: ({ id }: { id: number }) => `/notice/${id}`,
    작성: "/notice/write",
  },
  수상내역: "/awards",
  제휴광고: {
    상품: "/ads",
    등록: "/ads/new",
    수정: ({ id }: { id: number }) => `/ads/${id}`,
    성과: "/ads/stats",
  },
  영상: {
    목록: "/videos",
    상세: ({ id }: { id: number }) => `/videos/${id}`,
    풀페이지: {
      목록: "/videos/fullpage",
      상세: ({ jobId }: { jobId: number }) => `/videos/fullpage/${jobId}`,
    },
  },
  훈련일지: {
    목록: "/training",
    상세: ({ id }: { id: number }) => `/training/${id}`,
    작성: "/training/write",
  },
  회원: {
    목록: "/users",
    상세: ({ id }: { id: number }) => `/users/${id}`,
    전체: "/users/all",
  },
  마이페이지: {
    루트: "/mypage",
    정보수정: "/mypage/edit",
    비밀번호변경: "/mypage/password-change",
  },
} as const;

export const RouteLabels: Record<string, string> = {
  home: "홈",
  training: "훈련",
  news: "지호지",
  notice: "공지",
  gallery: "갤러리",
  awards: "수상내역",
  ads: "제휴 광고",
  stats: "성과",
  new: "새 상품 등록",
  videos: "영상 라벨링",
  fullpage: "하이라이트 전체화면",
  write: "작성",
  users: "회원",
  mypage: "마이페이지",
  "password-change": "비밀번호 변경",
  all: "전체",
  edit: "수정",
};
