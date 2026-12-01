from django.db import models
from doctors.models import Doctors
from patients.models import Patients
# Create your models here.

class Appointment(models.Model):
    doctor = models.ForeignKey(Doctors, on_delete=models.CASCADE)
    patient = models.ForeignKey(Patients, on_delete=models.CASCADE)
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    
    def __str__(self):
        return str(self.appointment_date)
    
    class Meta:
        db_table = 'appointment'