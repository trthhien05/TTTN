FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY api-gateway/target/*.jar app.jar
EXPOSE 8900
ENTRYPOINT ["java", "-jar", "app.jar"]

