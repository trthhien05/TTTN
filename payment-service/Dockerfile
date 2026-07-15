FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY payment-service/target/*.jar app.jar
EXPOSE 8816
ENTRYPOINT ["java", "-jar", "app.jar"]
