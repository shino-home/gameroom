# 실행 구조

index.html → lobby/main.js → config/games.json → 현재 그룹의 games/<id>/card.html 순으로 읽는다.
status와 visible을 함께 변경하고 order로 정렬한다. focus는 개발 우선순위다. archived는 직접 접근할 수 있다.
카드의 기존 SVG는 미리보기용이다. 실제 게임 문서로 이동하면 이전 DOM과 이벤트가 폐기된다. 뒤로 가기 캐시 복원 시 새로 초기화한다.

|그룹|ID|주요 파일|
|---|---|---|
|핵심|bang|/bang.html, server/game.js, server/server.js|
|핵심|chacha, davinci, yacht|전용 화면, yacht는 shared/pips.js|
|핵심|sushi, sparrow, omok|shared/table.js 및 table.css|
|실험실|vegas, indian|table 및 각각 pips, chips|
|실험실|celestia, coup|table|
|보관|chess, janggi|table 및 각 engine.js|
|보관|gostop, seotda|table 및 hwatu, seotda는 chips 추가|

뱅 외 진입점은 /games/<id>/index.html이다. 같은 폴더의 style.css와 game.js에서 화면, 규칙, AI를 관리한다. shared/common.js는 복귀와 대화상자, shared/base.css와 game.css는 공통 레이아웃을 맡는다. ?lab을 유지해 실험실로 돌아간다.

## 운영

기존 Render gameroom 무료 Node 서비스는 main, server/, npm install, npm start를 사용한다. HTTP /healthz와 WebSocket /ws를 유지한다. 실제 대시보드 헬스 체크 경로는 비어 있다.
server/server.js는 공개 경로와 확장자를 제한하고 ETag를 사용한다. assets는 하루 캐시한다. 방은 메모리에만 존재한다.
render.yaml은 참고 설정이다. 기존 서비스에 자동 동기화됐다고 가정하지 않는다. server/ 외부만 수정한 경우 승인 후 수동 배포하거나 기존 서비스에 YAML의 경로 필터를 반영한다.

## 복구

병합 직전 실제 live 배포 ID를 재확인한다. 1차 배포 직전 기준 dep-dco79cd6e07s739t3r6g (18c26b8). 장애 시 기존 서비스의 이전 성공 배포로 롤백하고 /healthz, /, /bang.html 및 방 생성을 확인한다. 이후 GitHub에서 병합 커밋을 revert하고 자동 배포 상태를 재확인한다. 재배포로 사라진 방은 복구되지 않는다.
