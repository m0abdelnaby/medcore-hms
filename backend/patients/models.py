from django.db import models

# Create your models here.

class Patients(models.Model):
    name = models.CharField(max_length= 100)
    age = models.IntegerField(null=True)
    male_ch = [
        ("male","male"),
        ("female","female")
    ]
    sex = models.CharField(max_length=6,choices=male_ch, null=True)
    phone = models.CharField(max_length= 12)
    joined_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name
    class Meta:
        db_table = 'patients'