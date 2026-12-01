from django.db import models

# Create your models here.

class Doctors(models.Model):
    name = models.CharField(max_length= 100)
    phone = models.CharField(max_length= 12)
    departments = [
        ("Cardiology","Cardiology"),
        ("Pediatrics","Pediatrics"),
        ("Dermatology","Dermatology"),
        ("Orthopedics","Orthopedics"),
        ("Ophthalmology","Ophthalmology")
    ]
    department = models.CharField(max_length=20,choices=departments)
    joined_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
            return self.name
    class Meta:
        db_table = 'doctors'    