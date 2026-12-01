
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Patients
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework import status
from .serializers import patients_ss
from core.pagination import Pagination
# Create your views here.

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_patients(request):
    patients = Patients.objects.all()
    paginator = Pagination()
    paginat = paginator.paginate_queryset(patients, request)
    serializ = patients_ss(paginat, many=True)
    return paginator.get_paginated_response(serializ.data)

#single
@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def single_patient(request, patient_id):
    patient = get_object_or_404(Patients, id=patient_id)
    if request.method == "GET":
        patient_s = patients_ss(patient)
        return Response(patient_s.data, status=status.HTTP_200_OK)
    elif request.method == "PUT":
        sez = patients_ss(instance=patient, data=request.data)
        if sez.is_valid():
            sez.save()
            return Response(sez.data, status=status.HTTP_200_OK)
        return Response(sez.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == "PATCH":
        patient_s = patients_ss(instance=patient, data=request.data ,partial=True)
        if patient_s.is_valid():
            patient_s.save()
            return Response(patient_s.data, status=status.HTTP_200_OK)
        return Response(patient_s.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == "DELETE":
        patient.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    
#create
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_patients(request):
    new_patient = patients_ss(data=request.data)
    if new_patient.is_valid():
        new_patient.save()
        return Response(new_patient.data, status=status.HTTP_201_CREATED)
    return Response(new_patient.errors, status=status.HTTP_400_BAD_REQUEST)
        
        