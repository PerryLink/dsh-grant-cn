# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**중국 연구비 신청서 제출 전 사전 점검: 26개 항목 스타터 체크리스트, 예산 산술 검증, 첨부 자료 재귀 스캔, 문서 간 교차 점검 및 봉인된 REP v1 보고서.**

![dsh-grant-cn 도구 결과 카드](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

### 먼저 시도해 보기

> `./proposal.md`에 `grant_check`를 실행해 누락된 체크리스트 항목과 자리표시자 경고를 모두 나열해 줘.

## 개요

`dsh-grant-cn`은 DeepSeek Harness 내에서 중국 연구비 신청서(예: NSFC 형식 지원서)의 제출 전 자가 점검을 구조화해 제공합니다. 문자 위치 로케이터가 포함된 구성 가능한 26개 항목 스타터 체크리스트를 실행하고, 예산 산술 및 텍스트 표를 검증하며, 선택적 SHA-256 해싱으로 자료 폴더를 재귀 스캔하고, 파일 간 수치와 프로젝트 메타데이터를 교차 확인한 뒤 봉인된 REP v1 통합 보고서를 생성합니다.

## 빠른 시작

DeepSeek Harness 프로필에 `dsh-research-core`와 `dsh-grant-cn`을 설치합니다.

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

신청서 텍스트(`.md`/`.txt`, 선택적 DSH Office 키트가 마운트된 경우 `.doc`/`.docx`)에 `grant_check`를 실행하고, `grant_budget`으로 예산 검증, `grant_pack`으로 첨부 스캔, `grant_report`(또는 `/grant report <path>`)로 통합 보고서를 생성하세요.

> **형식 안내**: `.md`와 `.txt`는 즉시 지원됩니다. `.doc`/`.docx`는 선택적 DSH Office 키트가 필요하며 `.pdf`는 먼저 텍스트 또는 Markdown으로 변환해야 합니다.

## 핵심 기능

- **26개 항목 스타터 체크리스트(`grant_check`)**: 16개 핵심 항목(제목, 초록, 과학문제 속성 A/B/C/D, 연구 배경, 목표, 내용, 계획, 기술 경로, 독창성, 타당성, 연구 기반, 예산, 예산 근거, 핵심 과학문제, 연차 계획, 기대 성과)과 10개 비핵심 항목을 점검하고 자리표시자, 중복 제목, 과소·과다 섹션을 표시하며 REP v1 기록을 봉인합니다.
- **예산 산술 및 파싱(`grant_budget`)**: 기본 항목(`设备费`, `业务费`, `劳务费`, `间接费用`), 음수 방지, 중복, 직접/간접/총액 산술, 항목별 근거, 포괄예산 모드, 호출자가 제공한 날짜별 비율 정책을 검증합니다.
- **첨부 자료 재귀 스캔(`grant_pack`)**: 신청서 본문, 예산표, 윤리 승인, 선언서, 이력서, 협력 합의서, 대표 성과를 분류하며 깊이·항목 수 제한과 선택적 SHA-256 해싱을 지원합니다.
- **문서 간 교차 점검 및 통합 보고서(`grant_crosscheck`, `grant_report`)**: 파일 간 예산 수치, 프로젝트 메타데이터, 연차 계획 연도를 대조하고 Markdown, JSON, SARIF 2.1.0 및 봉인된 REP v1 기록으로 내보냅니다.
- **자격 사실 확인 설문(`grant_eligibility`) 및 선택적 표면**: 자격 판정을 내리지 않고 확인이 필요한 사실(연령, 직위, 수행 중 과제, 협력 기관)을 정리합니다. 선택적으로 `grant-cn` 스킬, `/grant` 명령, Web 도구 결과 카드를 마운트합니다.

## 동작 방식

![dsh-grant-cn 사전 점검 파이프라인](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check`가 신청서를 섹션별로 파싱하고 내장 `nsfc-starter@grant-cn/v0.2.0` 팩(또는 사용자 정의 JSON 팩)을 평가해 문자/인용 앵커를 부착한 뒤 REP v1 기록을 봉인합니다.
2. `grant_budget`과 `grant_pack`이 예산표와 첨부 디렉터리를 독립적으로 감사합니다.
3. `grant_crosscheck`와 `grant_report`가 산출물 간 수치와 메타데이터를 대조해 `<root>/exports/grant-report-<id>/` 아래에 Markdown, JSON, SARIF를 내보냅니다.

## 명령, 도구 및 UI

| 표면 | 이름 | 용도 |
| --- | --- | --- |
| 도구 | `grant_check` | 로케이터가 포함된 26개 항목 신청서 점검을 실행하고 REP v1 기록을 봉인 |
| 도구 | `grant_budget` | 예산 항목, 직접/간접/총액 산술 및 날짜별 비율 정책 검증 |
| 도구 | `grant_pack` | 선택적 SHA-256 해싱으로 자료 디렉터리 재귀 스캔 |
| 도구 | `grant_crosscheck` | 파일 간 예산 수치, 프로젝트 메타데이터, 연차 계획 연도 교차 점검 |
| 도구 | `grant_report` | 점검·예산·자료·교차 점검을 Markdown, JSON, SARIF, REP로 통합 출력 |
| 도구 | `grant_eligibility` | 호출자 제공 사실/정책 기반의 구조화 확인 설문 생성 |
| 명령 | `/grant` | `ctx.commands` 마운트 시 `check`, `budget`, `pack`, `report`, `help` 직접 실행 |

## 설정

체크리스트 팩, 날짜별 정책 스키마, `/grant` 하위 명령 및 오류 코드는 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **로컬 전용 실행**: 로컬 워크스페이스 파일만 읽으며 원격 실행 호스트에 바인딩된 세션은 거부(`REMOTE_HOST_UNSUPPORTED`)하고 신청서 내용을 업로드하지 않습니다.
- **키워드·구조 체크리스트 전용**: 선정 예측, 심사 판정 또는 공식 자격 판정을 내리지 않으며 공식 간접비 비율이나 제한 건수를 내장하지 않습니다.
- **PDF 및 Office 형식**: PDF는 먼저 `dsh-doc-anchor`로 추출해야 하며, `.doc`/`.docx` 변환은 선택적 로컬 DSH Office 키트 또는 사전 `.md`/`.txt` 변환이 필요합니다.

## 호환성

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · 라이선스: Apache-2.0

## 확장 및 고급 사용법

- **사용자 정의 체크리스트 팩**: 사용자 정의 JSON 팩을 제공해 항목 규칙, `schemes` 필터, `abstractMaxChars`, `minSectionChars`를 재정의할 수 있습니다.
- **오프라인 봉인 검증**: `dsh-rep-verify <record.rep.json> --objects <REP store>/objects`를 실행해 봉인된 자가 점검 보고서를 오프라인 검증할 수 있습니다.

## 자주 묻는 질문

**DeepSeek Harness Chat 모드에서 `grant_*` 도구가 보이지 않는 이유는 무엇인가요?**
DeepSeek Harness `0.3.0-rc.3+` Chat 모드는 모델 도구를 웹 검색 및 가져오기로 제한합니다. Standard 또는 PTC 모드로 전환하거나 `/grant`를 사용하세요.

**`grant_eligibility`가 신청자의 NSFC 연령 또는 과제 수 제한 충족 여부를 판정하나요?**
아니요. 당해 연도 공식 가이드와 대조해 확인해야 할 사실만 구조화합니다.

## 생태계 및 상호운용성

`dsh-grant-cn`은 `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check`, `dsh-academic-workbench`와 함께 동작합니다. 전체 플러그인 패밀리는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE)로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek과 공식 제휴 관계가 없습니다.
