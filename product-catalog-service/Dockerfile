FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY product-catalog-service/target/*.jar app.jar
EXPOSE 8810
ENTRYPOINT ["java", "-jar", "app.jar"]

