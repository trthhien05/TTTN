FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY user-service/target/*.jar app.jar
EXPOSE 8801
ENTRYPOINT ["java", "-jar", "app.jar"]

