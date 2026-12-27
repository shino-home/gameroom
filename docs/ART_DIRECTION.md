# 이미지 적용

게임별 시각 방향을 먼저 협의한다. 권리와 출처를 확인한 원본은 별도 보관하고 실제 사용할 파일만 games/<id>/assets/ 아래에 저장한다.
필요할 때 backgrounds, characters, portraits, boards, cards, pieces, tiles, icons, ui, effects, animations, sounds 폴더를 추가한다.

배경은 필요에 따라 FHD 또는 4K로 제작하고, 투명 말과 패는 PNG 또는 WebP, 벡터 아이콘은 SVG를 검토한다. 서비스 파일명은 영문, 숫자, 밑줄, 하이픈과 확장자로 구성한다. 교체 시 파일명을 버전별로 바꿔 캐시를 갱신한다.
전용 style.css에서 url("./assets/boards/table-v1.webp")처럼 참조한다. 뱅은 /games/bang/assets/ 경로를 사용한다. 첫 화면에 필요한 이미지만 선로드한다. 큰 Base64나 외부 이미지 링크를 추가하지 않는다.
격자, 판정, 점수와 입력 영역은 코드로 유지한다. 이미지 교체 후 저폭 화면, 회전, 고밀도 화면에서 선명도와 터치 위치, 네트워크 전송량과 메모리를 확인한다.
