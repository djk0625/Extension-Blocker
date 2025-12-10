# 파일 확장자 차단 애플리케이션

## 프로젝트 구조

- **Backend**: Spring Boot (Java)
- **Frontend**: React + Vite
- **Database**: H2 (개발) / PostgreSQL (프로덕션 권장)

## 요건

### 1. 고정 확장자 (Fixed Extensions)

- **1-1**: 고정 확장자는 차단을 자주하는 확장자를 리스트이며, default는 unCheck되어져 있습니다.
- **1-2**: 고정 확장자를 check or uncheck를 할 경우 db에 저장됩니다. 새로고침시 유지되어야합니다. (아래쪽 커스텀 확장자에는 표현되지 않으니 유의해주세요.)

고정 확장자 목록: `bat`, `cmd`, `com`, `cpl`, `exe`, `scr`, `js`

### 2. 확장자 입력 (Custom Extension Input)

- **2-1**: 확장자 최대 입력 길이는 20자리
- **2-2**: 추가버튼 클릭시 db 저장되며, 아래쪽 영역에 표현됩니다.

### 3. 커스텀 확장자 관리 (Custom Extension Management)

- **3-1**: 커스텀 확장자는 최대 200개까지 추가가 가능
- **3-2**: 확장자 옆 X를 클릭시 db에서 삭제

## 추가 고려사항

위 요건 이외에 다음 사항들을 고려하여 개발되었습니다:

- 커스텀 확장자 중복 체크
- 커스텀 확장자 sh를 추가한 후 다시 sh를 추가했을 때 고려하여 개발
- 고정 확장자와의 중복 체크
- 입력 유효성 검증 (허용 문자: 영문소문자, 숫자, ., _, -)
- 20자 초과 입력 시 모달 알림
- 허용되지 않은 문자 입력 시 실시간 필터링 및 모달 알림
- 파일 업로드 기능 (차단된 확장자 파일 업로드 방지)
- 드래그 앤 드롭 파일 업로드 지원
- 성공 메시지 자동 사라짐 (3초)
- 로딩 상태 표시
- 반응형 UI

## 기술 스택

### Backend

- Spring Boot 3.5.8
- Spring Data JPA
- H2 Database
- Maven

### Frontend

- React 19.2.0
- Vite 7.2.4

## 실행 방법

### 로컬 개발 환경

#### Backend 실행

```bash
cd backend
./mvnw spring-boot:run
```

#### Frontend 실행

```bash
cd frontend
npm install
npm run dev
```

### 프로덕션 빌드

```bash
# 빌드 스크립트 실행
chmod +x build.sh
./build.sh

# 백엔드 실행
cd backend
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

## 배포

Railway를 통한 배포 가이드는 [README-DEPLOY.md](./README-DEPLOY.md)를 참고하세요.

## API 엔드포인트

- `GET /api/extensions/fixed` - 고정 확장자 목록 조회
- `PUT /api/extensions/fixed/{ext}?blocked={true/false}` - 고정 확장자 차단 상태 변경
- `GET /api/extensions/custom` - 커스텀 확장자 목록 조회
- `POST /api/extensions/custom` - 커스텀 확장자 추가
- `DELETE /api/extensions/custom/{id}` - 커스텀 확장자 삭제
- `POST /api/extensions/upload` - 파일 업로드 (확장자 차단 검증)

