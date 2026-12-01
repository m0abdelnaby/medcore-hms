from django.contrib import admin
from .models import Appointment
# Register your models here.

@admin.register(Appointment)
class Appointment(admin.ModelAdmin):
    list_display = ['doctor','patient','appointment_date','appointment_time']