
from rest_framework import serializers
from .models import Doctors

class Doctors_ss(serializers.ModelSerializer):
    class Meta:
        model = Doctors
        fields = '__all__'