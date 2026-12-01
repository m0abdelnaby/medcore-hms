import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { CalendarClock, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { appointmentService } from '../../api/appointmentService';
import { patientService } from '../../api/patientService';
import { doctorService } from '../../api/doctorService';
import { PaginatedResponse } from '../../types/pagination.types';
import { Appointment, AppointmentPayload } from '../../types/appointment.types';
import { Patient } from '../../types/patient.types';
import { Doctor } from '../../types/doctor.types';
import { parseApiError } from '../../utils/errorHandler';
import { formatDate, formatTime } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { TableSkeleton } from '../../components/common/TableSkeleton';
import { PaginationFooter } from '../../components/common/PaginationFooter';
import { SearchableSelect, SelectOption } from '../../components/common/SearchableSelect';

interface AppointmentFormValues {
  patient: number | null;
  doctor: number | null;
  appointment_date: string;
  appointment_time: string;
}

export const AppointmentsPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Appointment>>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [currentUrl, setCurrentUrl] = useState<string>('/appointments/');
  const [loading, setLoading] = useState<boolean>(true);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);
  const [deletingAppointment, setDeletingAppointment] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    defaultValues: {
      patient: null,
      doctor: null,
      appointment_date: '',
      appointment_time: '',
    },
  });

  const fetchAppointments = useCallback(async (url: string = '/appointments/') => {
    setLoading(true);
    try {
      const response = await appointmentService.list(url);
      setData(response);
      setCurrentUrl(url);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to load appointments.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLookupLists = useCallback(async () => {
    try {
      const [allPatients, allDoctors] = await Promise.all([
        patientService.listAll(),
        doctorService.listAll(),
      ]);
      setPatients(allPatients);
      setDoctors(allDoctors);
    } catch {
      // Non-blocking fallback to numeric IDs
    }
  }, []);

  useEffect(() => {
    fetchAppointments('/appointments/');
    loadLookupLists();
  }, [fetchAppointments, loadLookupLists]);

  const patientMap = useMemo(() => {
    const map: Record<number, Patient> = {};
    patients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [patients]);

  const doctorMap = useMemo(() => {
    const map: Record<number, Doctor> = {};
    doctors.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [doctors]);

  const patientOptions: SelectOption[] = useMemo(
    () =>
      patients.map((p) => ({
        id: p.id,
        label: p.name,
        sublabel: `ID #${p.id} • ${p.phone}`,
      })),
    [patients]
  );

  const doctorOptions: SelectOption[] = useMemo(
    () =>
      doctors.map((d) => ({
        id: d.id,
        label: d.name,
        sublabel: `ID #${d.id} • ${d.department}`,
      })),
    [doctors]
  );

  const resolvePatientName = (patientId: number): string => {
    return patientMap[patientId]?.name || `Patient #${patientId}`;
  };

  const resolveDoctorName = (doctorId: number): string => {
    const doc = doctorMap[doctorId];
    return doc ? `${doc.name} (${doc.department})` : `Doctor #${doctorId}`;
  };

  const openCreateModal = () => {
    setEditingAppointment(null);
    reset({
      patient: null,
      doctor: null,
      appointment_date: '',
      appointment_time: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (appt: Appointment) => {
    setEditingAppointment(appt);
    reset({
      patient: appt.patient,
      doctor: appt.doctor,
      appointment_date: appt.appointment_date || '',
      appointment_time: appt.appointment_time ? appt.appointment_time.slice(0, 5) : '',
    });
    setFormModalOpen(true);
  };

  const onSubmitForm = async (formValues: AppointmentFormValues) => {
    if (formValues.patient === null || formValues.doctor === null) {
      return;
    }

    const payload: AppointmentPayload = {
      patient: Number(formValues.patient),
      doctor: Number(formValues.doctor),
      appointment_date: formValues.appointment_date,
      appointment_time: formValues.appointment_time,
    };

    try {
      if (editingAppointment && typeof editingAppointment.id === 'number') {
        await appointmentService.update(editingAppointment.id, payload);
        toast.success('Appointment updated.');
      } else {
        await appointmentService.create(payload);
        toast.success('Appointment scheduled.');
      }
      setFormModalOpen(false);
      await fetchAppointments(editingAppointment ? currentUrl : '/appointments/');
    } catch (err) {
      const parsed = parseApiError(err, 'Could not save appointment.');
      Object.entries(parsed.fieldErrors).forEach(([field, messages]) => {
        if (field in payload) {
          setError(field as keyof AppointmentFormValues, { message: messages[0] });
        }
      });
      toast.error(parsed.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAppointment || typeof deletingAppointment.id !== 'number') return;
    setDeleting(true);
    try {
      await appointmentService.remove(deletingAppointment.id);
      toast.success('Appointment cancelled and deleted.');
      setDeletingAppointment(null);
      const targetUrl = data.results.length === 1 && data.previous ? data.previous : currentUrl;
      await fetchAppointments(targetUrl);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to delete appointment.').message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Schedule and manage patient visits with doctors.
          </p>
        </div>
        <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
          New Appointment
        </Button>
      </div>

      {loading ? (
        <TableSkeleton columns={6} rows={5} />
      ) : data.results.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No appointments found"
          description="Schedule a visit by selecting a patient, a doctor, and an appointment date & time."
          action={
            <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
              New Appointment
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">#</th>
                  <th className="px-6 py-3.5">Patient</th>
                  <th className="px-6 py-3.5">Doctor</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Time</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.results.map((appt, index) => {
                  const hasId = typeof appt.id === 'number';
                  return (
                    <tr key={appt.id ?? index} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-500">
                        #{hasId ? appt.id : index + 1}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                        {resolvePatientName(appt.patient)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                        {resolveDoctorName(appt.doctor)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                        {formatDate(appt.appointment_date)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          {formatTime(appt.appointment_time)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingAppointment(appt)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-teal-600"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {hasId && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(appt)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
                                title="Edit Appointment"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingAppointment(appt)}
                                className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                                title="Delete Appointment"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <PaginationFooter
            count={data.count}
            currentItemsCount={data.results.length}
            nextUrl={data.next}
            previousUrl={data.previous}
            loading={loading}
            onPageChange={fetchAppointments}
          />
        </div>
      )}

      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={
          editingAppointment && typeof editingAppointment.id === 'number'
            ? `Edit Appointment #${editingAppointment.id}`
            : 'Schedule Appointment'
        }
        subtitle="Choose a patient, doctor, date, and time."
      >
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4" noValidate>
          <Controller
            name="patient"
            control={control}
            rules={{ required: 'Please select a patient.' }}
            render={({ field }) => (
              <SearchableSelect
                label="Patient"
                placeholder="Select patient..."
                options={patientOptions}
                value={field.value}
                onChange={field.onChange}
                error={errors.patient?.message}
              />
            )}
          />

          <Controller
            name="doctor"
            control={control}
            rules={{ required: 'Please select a doctor.' }}
            render={({ field }) => (
              <SearchableSelect
                label="Doctor"
                placeholder="Select doctor..."
                options={doctorOptions}
                value={field.value}
                onChange={field.onChange}
                error={errors.doctor?.message}
              />
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Appointment Date
              </label>
              <input
                type="date"
                {...register('appointment_date', { required: 'Date is required.' })}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.appointment_date ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.appointment_date && (
                <p className="mt-1 text-xs text-rose-600">{errors.appointment_date.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Appointment Time
              </label>
              <input
                type="time"
                {...register('appointment_time', { required: 'Time is required.' })}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.appointment_time ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.appointment_time && (
                <p className="mt-1 text-xs text-rose-600">{errors.appointment_time.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editingAppointment ? 'Save Changes' : 'Create Appointment'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingAppointment)}
        onClose={() => setViewingAppointment(null)}
        title="Appointment Details"
        subtitle={
          viewingAppointment && typeof viewingAppointment.id === 'number'
            ? `Booking #${viewingAppointment.id}`
            : 'Visit Summary'
        }
      >
        {viewingAppointment && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Patient</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {resolvePatientName(viewingAppointment.patient)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Doctor</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {resolveDoctorName(viewingAppointment.doctor)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Date</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(viewingAppointment.appointment_date)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Time</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatTime(viewingAppointment.appointment_time)}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingAppointment)}
        onClose={() => setDeletingAppointment(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Appointment"
        message={`Are you sure you want to delete Appointment #${deletingAppointment?.id}? This action cannot be undone.`}
      />
    </div>
  );
};
