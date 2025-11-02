from django.db import models


class SiteContent(models.Model):
    """Simple CMS model to store named site content blocks.

    Examples of slugs: 'home_hero', 'ai_chat', 'pricing', 'about_vision'
    The frontend can request content by slug and render it (Markdown or HTML).
    """
    CONTENT_TYPE_CHOICES = [
        ('markdown', 'Markdown'),
        ('html', 'HTML'),
        ('plain', 'Plain Text'),
        ('json', 'JSON')
    ]

    slug = models.SlugField(max_length=100, unique=True)
    title = models.CharField(max_length=255, blank=True)
    content = models.TextField(blank=True)
    content_type = models.CharField(max_length=20, choices=CONTENT_TYPE_CHOICES, default='markdown')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['slug']

    def __str__(self):
        return f"SiteContent:{self.slug}"
