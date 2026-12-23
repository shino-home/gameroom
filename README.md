# 보드게임 멀티툴

친구랑 링크로 같이 하는 보드게임 모음. 게임을 하나씩 쌓아가는 저장소.

## 게임 목록

- **뱅** (`bang.html`) — 서부 총잡이 카드게임. 서버 심판 구조라 방장이 없어도 친구들끼리 방 만들어서 할 수 있음.

## 구조

- `index.html` — 게임 목록 메인 페이지
- `bang.html` — 뱅 클라이언트 (화면·입력만)
- `assets/` — 캐릭터 16종, 카드·효과 그림, 살롱 배경, 자산 연결표
- `server/` — 뱅 서버 (규칙·AI·타이머, Node + WebSocket)
- `render.yaml` — Render 배포 설정

## 배포 (Render)

Render 대시보드에서 New > Blueprint 로 이 저장소를 고르면 `render.yaml`대로 만들어진다.
수동으로 만들 거면: New > Web Service > 저장소 선택 후
Root Directory: `server` / Build Command: `npm install` / Start Command: `npm start`

배포 후 서비스 주소가 `bang-relay.onrender.com`이 아니면 `bang.html`의 `serverUrl()` 주소를 실제 주소로 고쳐야 한다.

화면 아트는 `assets/manifest.json`의 ID별 경로를 사용한다. 서버는 PNG 이미지와 CSS 파일만 허용된 자산 폴더에서 제공한다.
