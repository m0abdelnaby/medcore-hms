from django.urls import path
from .views import all_patients, single_patient, add_patients
urlpatterns = [
    path('', all_patients, name="all_patients_page"),
    path('<int:patient_id>/', single_patient, name='single_patient_page'),
    path('create/', add_patients, name='add_patient_page')
]
