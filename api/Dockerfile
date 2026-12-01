# Imagem da API (Spring Boot). Build em duas etapas:
# 1) "construir": compila o .jar com Maven (só existe durante o build)
# 2) imagem final: só o Java 21 (JRE) e o .jar, bem menor e sem ferramentas de build

FROM maven:3.9-eclipse-temurin-21 AS construir
WORKDIR /app
# Baixa as dependências antes de copiar o código: se só o código mudar,
# o Docker reaproveita esta camada e o build fica muito mais rápido.
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
# Usuário sem privilégios: se a API for invadida, o invasor não vira root.
RUN useradd --system --uid 1001 conde
USER conde
COPY --from=construir /app/target/*.jar app.jar
EXPOSE 8080
# Limita a memória da JVM: a VPS tem 4 GB e divide com o banco e o nginx.
ENTRYPOINT ["java", "-Xms128m", "-Xmx512m", "-jar", "app.jar"]
