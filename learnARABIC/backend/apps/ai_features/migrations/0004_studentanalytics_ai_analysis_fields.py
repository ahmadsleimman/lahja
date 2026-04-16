# Generated migration — adds AI analyzer report fields to StudentAnalytics

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('ai_features', '0003_aichatinstance_user_dialect_aisession_user_dialect'),
    ]

    operations = [
        migrations.AddField(
            model_name='studentanalytics',
            name='ai_analysis_report',
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text='Latest AI linguistic analysis — refreshed daily by the analyzer task',
            ),
        ),
        migrations.AddField(
            model_name='studentanalytics',
            name='ai_analysis_updated_at',
            field=models.DateTimeField(
                blank=True,
                null=True,
                help_text='When the ai_analysis_report was last generated',
            ),
        ),
    ]
