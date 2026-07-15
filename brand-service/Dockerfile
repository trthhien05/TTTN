FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY brand-service/target/*.jar app.jar
EXPOSE 8813
ENTRYPOINT ["java", "-jar", "app.jar"]

