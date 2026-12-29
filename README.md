# 이고플랜컴 웹사이트

주식회사 이고플랜컴 회사 홈페이지입니다. HTML 파일로 만들었고 GitHub Pages로 올립니다.
사이트 주소: https://egoplancom.github.io/egoplancom-site/

## 내용 고치기 — 관리자 화면 (Pages CMS)

포트폴리오, 숫자(경력·프로젝트·클라이언트), 연혁은 관리자 화면에서 고칩니다.

1. https://app.pagescms.org 접속 → GitHub로 로그인
2. `egoplancom-site` 선택 → 왼쪽 메뉴 `포트폴리오` / `회사 정보`
3. 고친 뒤 `Save` → 1~2분 뒤 사이트에 반영

- 포트폴리오는 날짜 최신순으로 자동 정렬됩니다.
- `노출`: 홈+포트폴리오 / 포트폴리오만 / 비공개. 새 항목은 비공개로 시작합니다. **고객사·인물 사진 공개 동의 확인 후** 바꿔 주세요.
- 이 저장소는 공개 저장소입니다. 나스 위치·원가 등 사내 정보는 넣지 마세요.

## 파일 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 홈 (메인) |
| `intro.html` | 첫 접속 3D 로고 인트로 |
| `about.html` | 회사소개 |
| `service.html` | 서비스 |
| `portfolio.html` / `project.html` | 포트폴리오 목록 / 상세 (`project.html?p=번호`) |
| `contact.html` | 문의하기 (폼은 아직 메일 연결 전) |
| `site.css` / `site.js` | 공통 디자인·움직임 |
| `data.js` | 관리자 화면 내용을 화면에 그리는 코드 |
| `data/portfolio.json` / `data/company.json` | 관리자 화면에서 고치는 내용 |
| `images/` | 사진 |
| `.pages.yml` | 관리자 화면 입력 칸 설정 |
| `v2/` | 예전 미리보기 주소 → 홈으로 이동 |

디자인·구성 변경은 이 파일들을 직접 고쳐야 합니다.
