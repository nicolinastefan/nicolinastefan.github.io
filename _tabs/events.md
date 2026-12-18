---
title: Events
icon: fas fa-calendar-alt
order: 2
---

Reflections on the in-person events I attended during the 2026-2027 academic year.

{% assign events = site.categories["Events"] %}
{% if events %}
{% for post in events %}
- [{{ post.title }}]({{ post.url | relative_url }}) <small>({{ post.date | date: "%d %b %Y" }})</small>
{% endfor %}
{% endif %}
