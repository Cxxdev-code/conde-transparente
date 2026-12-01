# Imagem do coletor (Python). Roda, grava no banco e termina.
# No servidor, o cron chama este container toda semana.
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY coletor.py .
# As variáveis DB_* vêm do docker compose (arquivo .env do servidor).
ENTRYPOINT ["python", "coletor.py"]
