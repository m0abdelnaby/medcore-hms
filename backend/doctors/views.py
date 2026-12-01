from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .serializers import Doctors_ss
from .models import Doctors
from core.pagination import Pagination
# Create your views here.

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_doctors(request):
    all_doctors = Doctors.objects.all()
    paginator = Pagination()
    paginat = paginator.paginate_queryset(all_doctors, request)
    doctors = Doctors_ss(paginat, many=True)
    return paginator.get_paginated_response(doctors.data)

@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def single_doctors(request, doctor_id):
    doctor = get_object_or_404(Doctors, id=doctor_id)
    #git api
    if request.method == "GET":
        doctor = Doctors_ss(instance=doctor)
        return Response(doctor.data, status=status.HTTP_200_OK)
    #put api
    elif request.method == "PUT":
        doctor = Doctors_ss(instance=doctor, data=request.data)
        if doctor.is_valid():
            doctor.save()
            return Response(doctor.data, status=status.HTTP_200_OK)
        return Response(doctor.errors, status=status.HTTP_400_BAD_REQUEST)
    #patch api
    elif request.method == "PATCH":
        doctor = Doctors_ss(instance=doctor, data=request.data, partial=True)
        if doctor.is_valid():
            doctor.save()
            return Response(doctor.data, status=status.HTTP_200_OK)
        return Response(doctor.errors, status=status.HTTP_400_BAD_REQUEST)    
    #delete api
    elif request.method == "DELETE":
        doctor.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response(status=status.HTTP_400_BAD_REQUEST)

#add doctor
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_doctor(request):
    doctor = Doctors_ss(data=request.data)
    if doctor.is_valid():
        doctor.save()
        return Response(doctor.data, status=status.HTTP_201_CREATED)
    return Response(doctor.errors, status=status.HTTP_400_BAD_REQUEST)