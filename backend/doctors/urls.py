from django.urls import path, include
from .views import *

urlpatterns = [
    path('', all_doctors, name="all_doctors_page"),
    path('<int:doctor_id>/', single_doctors, name="single_doctor_page"),
    path('add/', add_doctor, name='add_doctor_page')
]
