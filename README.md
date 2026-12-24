# 점점

사진과 영상을 1비트 픽셀아트나 글자로 바꾸는 카메라 웹앱입니다. 설치나 빌드 과정 없이 브라우저에서 바로 돌아갑니다.

## 컴퓨터에서 켜 보기 (윈도우)

1. 압축을 풀고 `jeomjeom` 폴더를 엽니다.
2. 폴더 빈 곳에서 마우스 오른쪽 버튼 → **터미널에서 열기**를 누릅니다.
3. `python -m http.server 8000`을 입력합니다. 파이썬이 없으면 Node.js를 설치하고 `npx serve -l 8000`을 입력해도 됩니다.
4. 브라우저에서 `http://localhost:8000`을 엽니다.

`index.html`을 더블클릭해서 열면 카메라가 안 켜질 수 있습니다.

## 아이폰에서 켜 보기

아이폰 카메라는 `https` 주소에서만 켜집니다. GitHub Pages에 올리는 방법이 가장 쉽습니다.

1. GitHub에서 새 저장소를 만들고 이 폴더 안의 파일을 모두 올립니다.
2. 저장소의 **Settings → Pages**에서 Branch를 `main`으로 고르고 저장합니다.
3. 몇 분 뒤 나오는 주소를 Safari로 엽니다.
4. 공유 버튼 → **홈 화면에 추가**를 누르면 주소창 없이 앱처럼 열립니다.

저장소가 공개면 `assets`의 예시 사진과 영상도 누구나 볼 수 있습니다.

## 폴더

| 파일 | 하는 일 |
|---|---|
| `index.html` | 화면 뼈대 |
| `style.css` | 디자인 |
| `js/effects.js` | 설정값, 모든 효과, 별, 얼굴과 머리카락 찾기 |
| `js/ui.js` | 화면 상태, 카메라, 앨범, 사진 촬영 |
| `js/video.js` | 영상 녹화와 변환 |
| `js/main.js` | 버튼, 손동작, 저장, 효과 창 |
| `js/face.js` | 얼굴 찾기 라이브러리와 학습 데이터 |
| `manifest.json`, `assets/icon-*.png` | 홈 화면에 추가할 때 쓰는 이름과 아이콘 |
| `CLAUDE.md` | Claude Code가 읽는 프로젝트 설명과 지금까지 정한 것 |

## 자주 바꾸는 곳

모두 `js/effects.js` 맨 위에 있습니다.

- `COLS`: 색. `b`는 어두운 색, `i`는 밝은 색, `k`는 포인트 색
- `SETS`: 글자 효과에 쓰는 글자
- `PATS`, `FACES`: 풍경 효과와 인물 효과 이름
- `S`: 처음 켰을 때의 기본 설정

## 사용한 것

- 얼굴 찾기: pico.js, Nenad Markus, MIT (`assets/pico-LICENSE.txt`)
- 사람 윤곽 찾기: MediaPipe Tasks Vision, Google, Apache 2.0 (CDN에서 불러옴)
- 영상 처리: mediabunny (CDN에서 불러옴)
- 글꼴: Galmuri (CDN에서 불러옴)
