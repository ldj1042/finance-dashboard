# 📊 Smart Finance Dashboard

## 1. 프로젝트 소개

Smart Finance Dashboard는 지능사물인터넷 기말과제로 제작한
금융시장 데이터 수집 및 분석 웹 서비스입니다.

외부 금융 API를 활용하여 암호화폐, 국내외 주식, 시장 지수,
환율 및 경제지표 데이터를 자동으로 수집하고,
수집된 데이터를 분석하여 대시보드와 그래프로 시각화합니다.

사용자는 하나의 웹 서비스에서 다양한 금융시장 정보를
확인하고 시장의 흐름을 파악할 수 있습니다.

---

## 2. 서비스 접속 주소

- 배포 사이트: https://finance-dashboard-drab-one.vercel.app
- GitHub: https://github.com/ldj1042/finance-dashboard

별도의 회원가입이나 로그인 없이 이용할 수 있습니다.

---

## 3. 프로젝트 개발 목적

- 외부 API를 활용한 금융 데이터 자동 수집
- 다양한 금융시장 정보의 통합 관리
- 수집된 데이터를 활용한 시장 동향 분석
- 차트 및 대시보드를 활용한 데이터 시각화
- 주기적인 데이터 자동 갱신
- 클라우드 기반 웹 서비스 구축 및 배포
- PC, 태블릿, 모바일 환경을 지원하는 반응형 웹 구현

---

## 4. 주요 기능

### 4-1. 메인 대시보드

- 주요 금융시장 정보 통합 제공
- 총 26개 금융 데이터 수집
- 데이터 수신 성공률 표시
- 마지막 데이터 수신 시간 표시
- 주요 금융지표 요약
- 시장 동향 분석
- 시장별 등락률 비교
- VIX 기반 시장 위험도 시각화

### 4-2. 암호화폐

Upbit API를 활용하여 주요 암호화폐 정보를 제공합니다.

- 비트코인(BTC)
- 이더리움(ETH)
- 리플(XRP)
- 현재 시세 및 등락률
- 당일 고가 및 저가
- 거래량 및 거래대금
- 최근 24시간 가격 변화 그래프
- 30초 주기 자동 갱신

### 4-3. 국내외 주식 및 시장 지수

Yahoo Finance 데이터를 활용하여 국내외 주요 주식과
시장 지수 정보를 제공합니다.

#### 국내 주식

- 삼성전자
- SK하이닉스
- NAVER

#### 해외 주식

- Apple
- NVIDIA
- Tesla

#### 주요 시장 지수

- KOSPI
- KOSDAQ
- NASDAQ
- S&P 500
- Dow Jones

#### 제공 기능

- 현재 시세 및 등락률
- 당일 고가 및 저가
- 거래량
- 최근 1개월 가격 변화 그래프
- 60초 주기 자동 갱신

### 4-4. 환율

주요 국가의 원화 기준 환율 정보를 제공합니다.

- 미국 달러(USD)
- 일본 엔화(JPY)
- 유럽 유로(EUR)
- 중국 위안화(CNY)
- 영국 파운드(GBP)

#### 제공 기능

- 현재 환율
- 환율 등락률
- 당일 최고 및 최저 환율
- 최근 1개월 환율 변화 그래프
- 실시간 수신 환율 기반 환율 계산기
- 원화와 외화 간 양방향 환전 계산
- 60초 주기 자동 갱신

일본 엔화는 100엔 기준으로 표시합니다.

중국 위안화의 과거 환율 그래프는 달러 환율을 활용한
교차 환율 계산 방식을 사용합니다.

### 4-5. 경제지표

글로벌 금융시장에 영향을 미치는 주요 원자재 및
금융지표 정보를 제공합니다.

#### 주요 원자재

- 국제 금 가격
- 국제 은 가격
- WTI 국제유가
- 브렌트유

#### 주요 금융지표

- 미국 10년물 국채금리
- 달러 인덱스
- VIX 변동성 지수

#### 제공 기능

- 현재 시세 및 등락률
- 당일 고가 및 저가
- 52주 최고 및 최저
- 원자재 거래량
- 최근 1개월 변화 추이 그래프
- 60초 주기 자동 갱신

누락된 데이터는 잘못된 수치 대신 '-'로 표시합니다.

### 4-6. 시장 분석

수집된 금융 데이터를 기반으로 시장의 흐름을 분석합니다.

- 암호화폐 시장 분석
- 국내 주식시장 분석
- 미국 주식시장 분석
- 주요 개별 주식 분석
- 원자재 시장 분석
- 달러 환율 분석
- 상승 및 하락 종목 수 집계
- 평균 등락률 계산
- 시장별 등락률 비교 그래프
- VIX 기반 시장 위험도 분석
- 금융시장 종합 요약

시장 분석은 수집된 데이터를 활용한 규칙 기반 분석이며,
투자 결과를 예측하는 기능은 아닙니다.

---

## 5. 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| Frontend | Next.js, React |
| Backend | Next.js Route Handlers |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Chart | Recharts |
| Icons | Lucide React |
| Data Source | Upbit API, Yahoo Finance |
| Version Control | Git, GitHub |
| Deployment | Vercel |
| Development Tool | Visual Studio Code |

---

## 6. 시스템 구성도

```mermaid
flowchart TD
    A[Upbit API] --> C[Next.js API Server]
    B[Yahoo Finance] --> C

    C --> D[금융 데이터 수집]
    D --> E[데이터 정제 및 가공]
    E --> F[시장 데이터 분석]
    E --> G[금융 데이터 시각화]
    F --> H[Smart Finance Dashboard]
    G --> H

    H --> I[PC]
    H --> J[Tablet]
    H --> K[Mobile]
```

### 데이터 처리 과정

1. 외부 금융 API에 데이터 요청
2. Next.js 서버에서 금융 데이터 수신
3. 데이터 유효성 검사 및 정제
4. 금융 데이터 형식 통일
5. 등락률 및 시장 동향 분석
6. 카드 및 그래프를 활용한 시각화
7. 일정 주기에 따른 데이터 자동 갱신

---

## 7. 데이터 수집 구성

| 데이터 종류 | 수집 개수 | 데이터 출처 |
| --- | ---: | --- |
| 암호화폐 | 3개 | Upbit |
| 국내외 주식 | 6개 | Yahoo Finance |
| 시장 지수 | 5개 | Yahoo Finance |
| 환율 | 5개 | Yahoo Finance |
| 경제지표 | 7개 | Yahoo Finance |
| 합계 | 26개 | - |

### 자동 갱신 주기

| 서비스 | 갱신 주기 |
| --- | --- |
| 암호화폐 | 30초 |
| 주식 및 시장 지수 | 60초 |
| 환율 | 60초 |
| 경제지표 | 60초 |

자동 갱신은 API 요청이 완료된 이후 설정된 주기에 따라
실행되므로 실제 갱신 간격에는 차이가 발생할 수 있습니다.

---

## 8. 시장 분석 기준

### 평균 등락률 분석

수집된 금융지표의 등락률을 활용하여
시장별 평균 등락률을 계산합니다.

또한 상승, 하락 및 보합 종목 수를 집계하여
시장의 전반적인 흐름을 분석합니다.

### VIX 기반 시장 위험도 분석

| VIX 범위 | 위험도 |
| --- | --- |
| 15 미만 | 안정 |
| 15 이상 ~ 20 미만 | 보통 |
| 20 이상 ~ 30 미만 | 주의 |
| 30 이상 | 위험 |

위 기준은 프로젝트의 시각화 및 시장 분석을 위해
설정한 자체 분류 기준입니다.

공식적인 투자 위험 등급을 의미하지 않습니다.

---

## 9. 서비스 페이지 구성

| 페이지 | 경로 | 설명 |
| --- | --- | --- |
| 메인 대시보드 | / | 전체 금융시장 요약 |
| 암호화폐 | /crypto | 암호화폐 시세 및 그래프 |
| 주식 | /stocks | 국내외 주식 및 시장 지수 |
| 환율 | /exchange | 환율 정보 및 계산기 |
| 경제지표 | /economy | 원자재 및 금융지표 |
| 시장 분석 | /analysis | 금융시장 종합 분석 |

---

## 10. API 구성

| API 경로 | 설명 |
| --- | --- |
| /api/crypto | 암호화폐 현재 시세 |
| /api/crypto/candles | 암호화폐 시간별 가격 데이터 |
| /api/stocks | 국내외 주식 시세 |
| /api/stocks/history | 주식 과거 가격 데이터 |
| /api/indices | 주요 시장 지수 |
| /api/indices/history | 시장 지수 과거 데이터 |
| /api/exchange | 현재 환율 |
| /api/exchange/history | 과거 환율 데이터 |
| /api/economy | 주요 경제지표 |
| /api/economy/history | 경제지표 과거 데이터 |

---

## 11. 프로젝트 폴더 구조

주요 파일 및 폴더 구성은 다음과 같습니다.

```text
finance-dashboard/
├── app/
│   ├── analysis/
│   │   └── page.tsx
│   ├── crypto/
│   │   └── page.tsx
│   ├── stocks/
│   │   └── page.tsx
│   ├── exchange/
│   │   └── page.tsx
│   ├── economy/
│   │   └── page.tsx
│   ├── api/
│   │   ├── crypto/
│   │   │   ├── route.ts
│   │   │   └── candles/
│   │   ├── stocks/
│   │   │   ├── route.ts
│   │   │   └── history/
│   │   ├── indices/
│   │   │   ├── route.ts
│   │   │   └── history/
│   │   ├── exchange/
│   │   │   ├── route.ts
│   │   │   └── history/
│   │   └── economy/
│   │       ├── route.ts
│   │       └── history/
│   ├── lib/
│   │   ├── market-data.ts
│   │   └── market-analysis.ts
│   ├── ui/
│   │   ├── dashboard-card.tsx
│   │   ├── dashboard-analysis.tsx
│   │   ├── exchange-calculator.tsx
│   │   ├── market-comparison.tsx
│   │   └── risk-gauge.tsx
│   ├── layout.tsx
│   └── page.tsx
├── public/
├── package.json
├── next.config.ts
├── tsconfig.json
├── .gitignore
└── README.md
```

---

## 12. 프로젝트 실행 방법

### 12-1. GitHub 저장소 복제

```bash
git clone https://github.com/ldj1042/finance-dashboard.git
```

### 12-2. 프로젝트 폴더 이동

```bash
cd finance-dashboard
```

### 12-3. 패키지 설치

```bash
npm install
```

### 12-4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 다음 주소에 접속합니다.

http://localhost:3000

### 12-5. 프로덕션 빌드

```bash
npm run build
```

### 12-6. 프로덕션 서버 실행

```bash
npm run start
```

현재 구현에서는 별도의 API Key 설정 없이
금융 데이터를 수집할 수 있습니다.

---

## 13. 반응형 웹 디자인

다양한 디바이스에서 서비스를 이용할 수 있도록
반응형 웹 디자인을 적용하였습니다.

- 데스크톱 환경
- 태블릿 환경
- 모바일 환경
- 화면 크기에 따른 카드 배치 변경
- 모바일 사이드바 메뉴
- 화면 크기에 따른 그래프 크기 조절

---

## 14. 테스트 결과

| 테스트 항목 | 결과 |
| --- | --- |
| 금융 데이터 26개 수집 | 성공 |
| 암호화폐 데이터 자동 갱신 | 성공 |
| 주식 및 시장 지수 조회 | 성공 |
| 환율 조회 및 환율 계산기 | 성공 |
| 경제지표 조회 | 성공 |
| 시장 분석 기능 | 성공 |
| 그래프 시각화 | 성공 |
| 모바일 반응형 화면 | 성공 |
| 태블릿 반응형 화면 | 성공 |
| 누락 데이터 표시 처리 | 성공 |
| TypeScript 검사 | 성공 |
| 프로덕션 빌드 | 성공 |
| GitHub 업로드 | 성공 |
| Vercel 배포 | 성공 |
| 외부 접속 테스트 | 성공 |

위 결과는 개발 및 배포 과정에서 수행한 테스트를
기준으로 작성하였습니다.

---

## 15. 클라우드 배포

본 프로젝트는 GitHub와 Vercel을 연동하여
클라우드 환경에 배포하였습니다.

```mermaid
flowchart LR
    A[VS Code] --> B[Git Commit]
    B --> C[GitHub Push]
    C --> D[Vercel Build]
    D --> E[Production Deployment]
    E --> F[Web Service]
```

GitHub에 변경 사항을 업로드하면 Vercel에서
자동으로 빌드 및 재배포를 수행합니다.

---

## 16. 프로젝트의 한계점 및 개선 방향

### 한계점

- 외부 금융 데이터 제공 서비스에 의존합니다.
- Yahoo Finance의 비공식 데이터 조회 엔드포인트를 사용하므로
  요청 제한 및 서비스 변경에 영향을 받을 수 있습니다.
- 금융시장 운영 시간에 따라 시세가 갱신되지 않을 수 있습니다.
- 일부 금융 데이터는 지연되거나 누락될 수 있습니다.
- 데이터베이스를 활용한 장기 데이터 저장 기능은 없습니다.
- 시장 분석은 규칙 기반으로 수행되며 미래 가격을 예측하지 않습니다.

### 향후 개선 방향

- 데이터베이스를 활용한 금융 데이터 저장
- 사용자별 관심 종목 관리
- 금융시장 변동 알림 기능
- 금융 뉴스 데이터 연동
- 데이터 수집 안정성 개선
- 장기간 금융 데이터 분석
- 인공지능 기반 금융 데이터 분석 기능 확장

---

## 17. 데이터 출처

- Upbit: https://upbit.com
- Upbit Developer Center: https://docs.upbit.com
- Yahoo Finance: https://finance.yahoo.com

본 프로젝트는 교육 및 학습 목적으로 제작되었습니다.

제공되는 금융 정보 및 시장 분석 결과는
투자 권유를 목적으로 하지 않습니다.

---

## 18. 개발자 정보

- 프로젝트명: Smart Finance Dashboard
- 과목명: 지능사물인터넷
- 프로젝트 유형: 기말 프로젝트
- 개발자: 이동준
- 개발 기간: 2026년
- 배포 플랫폼: Vercel
- 소스 코드 관리: GitHub