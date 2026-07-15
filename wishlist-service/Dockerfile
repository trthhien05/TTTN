FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY wishlist-service/target/*.jar app.jar
EXPOSE 8825
ENTRYPOINT ["java", "-jar", "app.jar"]
