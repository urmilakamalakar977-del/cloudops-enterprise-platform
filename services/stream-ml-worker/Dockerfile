FROM python:3.13-slim

WORKDIR /app
COPY requirements.txt app.py ./
RUN useradd --create-home appuser
USER appuser

EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:5001/health')" || exit 1
CMD ["python", "app.py"]
