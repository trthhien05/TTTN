FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY campaign-service/target/*.jar app.jar
EXPOSE 8820
ENTRYPOINT ["java", "-jar", "app.jar"]
