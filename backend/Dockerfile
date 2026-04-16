FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install djangorestframework-simplejwt

COPY wait-for-db.py ./
RUN chmod +x wait-for-db.py

COPY . .

EXPOSE 8000

CMD ["python", "wait-for-db.py", "python", "manage.py", "runserver", "0.0.0.0:8000"]
