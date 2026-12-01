from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from .serializers import Appointment_ss
from .models import Appointment
from core.pagination import Pagination
# Create your views here.

#all appointments
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def all_appointments(request):
    appointments = Appointment.objects.all()
    paginator = Pagination()
    paginate = paginator.paginate_queryset(appointments, request)
    appointments = Appointment_ss(paginate, many=True)
    return paginator.get_paginated_response(appointments.data)
#single appointment
@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def single_appointment(request, appointment_id):
    appointment = get_object_or_404(Appointment, id=appointment_id)
    #get
    if request.method == "GET":
        appointment = Appointment_ss(instance=appointment)
        return Response(appointment.data, status=status.HTTP_200_OK)
    #put
    elif request.method == "PUT":
        appointment = Appointment_ss(instance=appointment, data=request.data)
        if appointment.is_valid():
            appointment.save()
            return Response(appointment.data, status=status.HTTP_200_OK)
        return Response(appointment.errors, status=status.HTTP_400_BAD_REQUEST)
    #patch
    elif request.method == "PATCH":
        appointment = Appointment_ss(instance=appointment, data=request.data, partial=True)
        if appointment.is_valid():
            appointment.save()
            return Response(appointment.data, status=status.HTTP_200_OK)
        return Response(appointment.errors, status=status.HTTP_400_BAD_REQUEST)
    #delete
    elif request.method == "DELETE":
        appointment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
#add appointment
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_appointment(request):
    appointment = Appointment_ss(data=request.data)
    if appointment.is_valid():
        appointment.save()
        return Response(appointment.data, status=status.HTTP_201_CREATED)
    return Response(appointment.errors, status=status.HTTP_400_BAD_REQUEST)