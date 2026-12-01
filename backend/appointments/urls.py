from django.urls import path
from .views import *

urlpatterns = [
    path('', all_appointments,name="all_appointments_page"),
    path('<int:appointment_id>/', single_appointment,name="single_appointment_page"),
    path('add/', add_appointment,name="add_appointment_page")
]
