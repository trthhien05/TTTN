FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY shipping-service/target/*.jar app.jar
EXPOSE 8821
ENTRYPOINT ["java", "-jar", "app.jar"]
