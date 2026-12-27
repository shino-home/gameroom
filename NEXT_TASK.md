# 다음 작업

사용자 승인 전까지 main 병합 및 운영 배포를 보류한다.
승인 후 main 갱신 여부와 진행 중인 뱅 방을 확인하고 기존 gameroom 서비스 한 곳에 반영한다. 자동 배포가 시작되면 중복 배포하지 않는다.
docs/ARCHITECTURE.md의 복구 기준을 확인한다. 운영 /healthz, /, /?lab, 11개 공개 카드, 보관 미노출, 정적 파일, /bang.html 및 /ws 방 생성과 재접속을 모바일과 PC에서 확인한 뒤 배포 커밋과 URL을 기록한다.
추가 검증은 tests/browser.cjs의 완주 및 실기기 점검부터 진행한다. 이후 games/chacha, games/sparrow, games/omok 중 첫 개선 대상을 협의한다.
