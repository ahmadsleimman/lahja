import os

from celery import Celery


os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'learnarabic.settings')

app = Celery('learnarabic')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()