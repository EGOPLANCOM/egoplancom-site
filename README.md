# 이고플랜컴 웹사이트

주식회사 이고플랜컴 회사 홈페이지 파일입니다. 빌더(아임웹 등) 없이 HTML 파일만으로 만들었고, GitHub Pages로 무료로 올릴 수 있습니다.

## 파일 구성

| 파일 | 화면 |
|---|---|
| `index.html` | 홈 (메인) |
| `about.html` | ABOUT · 회사소개 |
| `service.html` | SERVICE · 서비스 |
| `portfolio.html` | PORTFOLIO · 프로젝트 목록 |
| `project-이름.html` (6개) | PORTFOLIO · 프로젝트 상세 (프로젝트마다 1개) |
| `project.html` | 새 프로젝트용 빈 양식 (사이트에는 연결되지 않음) |
| `contact.html` | CONTACT · 문의하기 |
| `images/` | 사진을 넣을 폴더 |

## GitHub에 올리는 방법 (처음 하는 분용)

1. **GitHub 가입**: github.com 에서 계정을 만듭니다. (회사 공용 메일 추천)
2. **저장소 만들기**: 오른쪽 위 `+` → `New repository`
   - Repository name: `egoplancom-site`
   - `Public` 선택 → `Create repository`
3. **파일 올리기**: 새 저장소 화면에서 `uploading an existing file` 클릭
   - 이 폴더 안의 파일을 **모두** 끌어다 놓기 (폴더 자체가 아니라 안의 파일들)
   - 아래 `Commit changes` 클릭
4. **사이트 켜기**: 저장소 위쪽 `Settings` → 왼쪽 `Pages`
   - Source: `Deploy from a branch`
   - Branch: `main` / `/(root)` → `Save`
5. 1~2분 뒤 같은 화면 위쪽에 사이트 주소가 나옵니다.
   예) `https://아이디.github.io/egoplancom-site/`

## 내용 고치는 방법

- GitHub 저장소에서 고칠 파일(예: `index.html`)을 누르고 오른쪽 위 연필 아이콘 → 글자 수정 → `Commit changes`
- 1~2분 뒤 사이트에 반영됩니다.
- `[프로젝트명]`, `[00]`처럼 대괄호로 표시된 곳이 채워야 할 부분입니다.

## 프로젝트 추가하는 방법

1. `project.html` 내용을 복사해 `project-이름.html` 파일을 새로 만들고(이름은 영문), 대괄호 부분을 채웁니다. `noindex`라고 적힌 줄은 지웁니다.
2. `portfolio.html`에서 카드 하나(`<a data-project`부터 `</a>`까지)를 복사해 붙이고 파일 이름, 사진, 글자를 바꿉니다.
3. 분류 버튼 글자와 카드의 첫 번째 분류 글자가 똑같아야 버튼이 작동합니다. 새 분류라면 버튼도 하나 복사해 추가합니다.
4. 상세 페이지 아래 `이전 프로젝트`, `다음 프로젝트`의 파일 이름을 앞뒤 프로젝트에 맞게 바꿉니다.

## 사진 넣는 방법

1. `images` 폴더에 사진을 올립니다. 파일 이름은 영문·숫자로 (예: `project01.jpg`)
2. HTML에서 `프로젝트 대표 사진`이라고 적힌 회색 박스를 찾아, 박스 안의 글자를 아래로 바꿉니다.
   ```html
   <img src="images/project01.jpg" alt="프로젝트 이름">
   ```
3. 사진은 가로 2000px 이하, 1장 500KB 안팎으로 줄여서 올리면 사이트가 빨라요.

## 아직 남은 일

- [ ] 문의 폼 연결: 지금은 모양만 있고 실제로 보내지지 않습니다. 메일로 받으려면 폼 서비스(예: Formspree) 연결이 필요합니다.
- [ ] 회사 도메인(egoplancom.com) 연결: 도메인 관리 업체 계정 정보가 필요합니다.
- [ ] 포트폴리오 상세 6건의 정확한 날짜·장소·소개 문구·추가 사진 채우기
- [ ] 메인 영상 넣기
