# 개발 지침

1. PROGRESS.md, NEXT_TASK.md와 config/games.json에서 범위를 정하고 해당 게임 폴더와 실제 참조만 읽는다.
2. 각 문서의 전역 상태는 그 페이지에서만 쓴다. 타 게임 스크립트를 가져오지 않는다. 두 게임 이상이 실제 공유하는 코드만 shared에 둔다.
3. 재시작 시 이전 타이머와 입력을 무효화한다. 공용 테이블 게임은 ngLater를 사용한다. 저장 키와 뱅 좌석 토큰을 보존한다.
4. 그림 교체는 docs/ART_DIRECTION.md에 따른다. 규칙이나 밸런스 변경은 먼저 협의한다.
5. 루트에서 npm --prefix server ci 후 node tests/rules.cjs 및 node server/test-client.js 실행. Chrome과 Playwright가 있는 개발 환경에서 node tests/browser.cjs 실행. 필요하면 로컬에서 npm install --no-save --package-lock=false playwright 사용. 운영 의존성에 넣지 않는다.
6. Git 상태 확인 후 작업 브랜치로 커밋한다. main 자동 배포에 주의한다. 사용자 승인 전에 병합, 운영 변경, 유료 전환 금지.

## 게임 화면 기준

PC 1440×900, 바형폰 390×844(가로형 게임 844×390), 폴드 내부 768×900을 기본 브라우저 검증 크기로 사용한다. 플레이 중 문서 가로·세로 스크롤 없이 게임판, 손패, 점수 및 현재 가능한 조작을 모두 표시한다. 화면 크기 변경 시 진행 상태를 유지한다. 상세 기록은 별도 팝업으로 제공한다. 기존 게임의 반응형 레이아웃과 공용 viewport.css/js를 활용하고, 확대·축소에만 의존하지 않도록 게임별 배치 및 터치 영역을 함께 확인한다. 새 기능은 tests/viewport.cjs로 화면 경계와 버튼 위치를 검사한다. 폴더블 실기기 검증은 에뮬레이션과 구분한다.
