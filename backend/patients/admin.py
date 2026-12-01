from django.contrib import admin
from .models import Patients
# Register your models here.

@admin.register(Patients)
class PatientsAdmin(admin.ModelAdmin):
    list_display = ['name','phone','age','sex','joined_at']