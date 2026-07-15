FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY product-recommendation-service/target/*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
