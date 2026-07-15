FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY order-service/target/*.jar app.jar
EXPOSE 8815
ENTRYPOINT ["java", "-jar", "app.jar"]
