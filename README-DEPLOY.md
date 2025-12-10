# Railway 배포 가이드

## 배포 전 준비사항

1. GitHub에 프로젝트를 푸시합니다.
2. Railway 계정을 생성하고 로그인합니다.

## Railway 배포 단계

### 1. 새 프로젝트 생성
- Railway 대시보드에서 "New Project" 클릭
- "Deploy from GitHub repo" 선택
- GitHub 저장소 선택

### 2. 환경 변수 설정 (선택사항)
Railway 대시보드에서 환경 변수 설정:
- `SPRING_PROFILES_ACTIVE=prod` (프로덕션 프로파일 활성화)

### 3. 빌드 설정
Railway는 자동으로 `nixpacks.toml` 또는 `railway.json`을 인식합니다.

### 4. 배포 확인
- Railway가 자동으로 빌드 및 배포를 시작합니다.
- 배포 완료 후 제공되는 URL로 접속하여 확인합니다.

## 로컬 빌드 테스트

```bash
# 빌드 스크립트 실행
chmod +x build.sh
./build.sh

# 로컬에서 실행 테스트
cd backend
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

## 주의사항

1. **데이터베이스**: 현재 H2 파일 DB를 사용합니다. 프로덕션에서는 PostgreSQL 사용을 권장합니다.
2. **포트**: Railway는 `PORT` 환경 변수를 자동으로 제공합니다.
3. **프론트엔드 API URL**: 프로덕션에서는 자동으로 같은 도메인을 사용하므로 환경 변수 설정이 필요 없습니다.

## PostgreSQL 사용 시

Railway에서 PostgreSQL 서비스를 추가하고, `application-prod.yml`을 다음과 같이 수정:

```yaml
spring:
  datasource:
    url: ${DATABASE_URL}
    driverClassName: org.postgresql.Driver
    username: ${DB_USER}
    password: ${DB_PASSWORD}
```

