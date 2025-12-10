#!/bin/bash

# Railway 배포용 빌드 스크립트

echo "Building frontend..."
cd frontend
npm install
npm run build

echo "Copying frontend build to backend static directory..."
mkdir -p ../backend/src/main/resources/static
cp -r dist/* ../backend/src/main/resources/static/

echo "Building backend..."
cd ../backend
mvn clean package -DskipTests

echo "Build complete! JAR file: backend/target/backend-0.0.1-SNAPSHOT.jar"

