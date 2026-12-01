from django.contrib import admin
from .models import Doctors
# Register your models here.

@admin.register(Doctors)
class DoctorsAdmin(admin.ModelAdmin):
    list_display = ['name','phone','department','joined_at']