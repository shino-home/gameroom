# 뱅 서버 심판

서버가 게임 상태를 들고 규칙 판정·AI 차례·60초 타이머를 돌린다.
방 만든 사람이 나가도 판은 계속되고, 시작·설정 권한은 연결돼 있는
다른 사람에게 넘어간다. 친구들은 방 코드(영문 4자리)만으로 들어온다.

- `game.js` : GitHub `bang.html`에서 그대로 옮긴 AI·규칙 코드 + 방 관리(Room)
- `server.js` : HTTP(bang.html 서빙) + WebSocket 연결·방 코드 발급
- `test-client.js` : 가짜 클라이언트로 한 판을 끝까지 돌리는 테스트

## 실행

```sh
npm install
npm start   # 기본 포트 3000, Render에서는 PORT 환경변수 사용
npm test    # 서버를 띄워서 자동 테스트 (약 2분)
```

- `GET /healthz` : 상태 확인
- `GET /` : 저장소 루트의 `bang.html` 같이 서빙
- `GET /assets/{characters,cards,backgrounds}/*.png` 및 `/assets/styles/*.css` : 허용된 UI 이미지와 스타일시트 제공
- `WS /ws` : 게임 연결

프로토콜: 클라이언트 → 서버 `create` / `join` / `act` / `chat` /
`start` / `settings` / `ping` / `bye`, 서버 → 클라이언트 `view`
(각자 시점 화면) / `notice` / `reject` / `error`.

상태는 메모리에만 있다. 서버가 재시작되면 방은 사라진다.
