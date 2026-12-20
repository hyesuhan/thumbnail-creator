# 블로그 썸네일 생성기

로그인 없이 바로 접속해서 블로그 썸네일 이미지를 만들고 PNG로 다운로드하는 도구.

**사이트: https://thumbnail-creator-sepia.vercel.app/**

## 사용법

1. 사이트 접속
2. 제목(필수) / 부제목 / 작성자 닉네임 입력 — 부제목과 작성자는 비워둬도 됨
3. 배경 색상을 프리셋 8개 중에서 고르거나, hex 코드를 직접 입력
4. 템플릿 6종(기준형 / 좌측 포인트 바 / 중앙 정렬 / 상단 컬러 바 / 인용부호 포인트 / 도형 포인트) 중 하나 선택
5. 사이즈를 16:9 또는 1:1로 선택
6. 오른쪽(모바일에서는 위쪽) 미리보기에서 실시간으로 확인
7. "PNG 다운로드" 버튼 클릭

글자색(검정/흰색)은 배경 밝기에 따라 자동으로 바뀌고, 제목이 너무 길면 자동으로 줄바꿈되거나 글자 크기가 줄어들고, 그래도 넘치면 말줄임표(…)로 잘림.

## 로컬에서 실행

빌드 과정 없는 순수 정적 사이트라 아무 정적 서버로 열면 됨.

```bash
npx serve .
# 또는
python3 -m http.server 8080
```

브라우저에서 `thumbnail-creator.html`로 접속.

## 테스트

```bash
npm test
```

순수 로직(색상 검증, 텍스트 줄바꿈/축소, 템플릿 레이아웃, 캔버스 사이즈)에 대한 단위 테스트 16개.

## 배포

- [Vercel](https://vercel.com)에 정적 사이트로 배포 (`vercel.json`에 빌드 없음으로 설정돼 있음)
- GitHub `main` 브랜치에 push하면 Vercel이 자동으로 다시 배포
- Vercel 프로젝트 설정에서 Framework Preset은 **Other**로 되어 있어야 함

## 프로젝트 구조

```
thumbnail-creator.html   메인 페이지 (폼 + 미리보기 캔버스)
css/style.css            스타일
fonts/                   Pretendard (self-hosted)
js/
  color.js                hex 검증, 프리셋 색상, 배경 밝기에 따른 자동 대비색
  textfit.js               텍스트 줄바꿈 / 폰트 축소 / 말줄임 처리
  layout.js                템플릿 6종의 레이아웃 좌표 계산
  render.js                캔버스에 실제로 그리는 로직
  sizes.js                 16:9 / 1:1 캔버스 크기, PNG 다운로드
  templates-config.js      템플릿 버튼에 쓰이는 이름표
  main.js                  폼 상태 관리, 실시간 미리보기, 이벤트 연결
tests/                    위 로직들에 대한 단위 테스트
docs/                     설계 문서, 구현 계획 (작업 기록용, 실제 동작과 무관)
```

## 새 템플릿/색상을 추가하려면

- 프리셋 색상: `js/color.js`의 `PRESET_COLORS` 배열에 hex 추가
- 새 템플릿: `js/layout.js`의 `TEMPLATE_CONFIGS`에 레이아웃(비율 좌표) 추가 → `js/templates-config.js`에 버튼에 표시할 이름 추가
