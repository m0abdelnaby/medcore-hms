import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { patientService } from '../../api/patientService';
import { PaginatedResponse } from '../../types/pagination.types';
import { Patient, PatientPayload, PatientSex } from '../../types/patient.types';
import { parseApiError } from '../../utils/errorHandler';
import { formatDate, formatSex } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { TableSkeleton } from '../../components/common/TableSkeleton';
import { PaginationFooter } from '../../components/common/PaginationFooter';

interface PatientFormValues {
  name: string;
  age: string;
  sex: PatientSex;
  phone: string;
}

export const PatientsPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Patient>>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [currentUrl, setCurrentUrl] = useState<string>('/patients/');
  const [loading, setLoading] = useState<boolean>(true);

  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>();

  const fetchPatients = useCallback(async (url: string = '/patients/') => {
    setLoading(true);
    try {
      const response = await patientService.list(url);
      setData(response);
      setCurrentUrl(url);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to load patients.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients('/patients/');
  }, [fetchPatients]);

  const openCreateModal = () => {
    setEditingPatient(null);
    reset({
      name: '',
      age: '',
      sex: 'male',
      phone: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    reset({
      name: patient.name,
      age: patient.age !== null && patient.age !== undefined ? String(patient.age) : '',
      sex: patient.sex || 'male',
      phone: patient.phone,
    });
    setFormModalOpen(true);
  };

  const handleViewDetails = async (patient: Patient) => {
    try {
      const fresh = await patientService.getById(patient.id);
      setViewingPatient(fresh);
    } catch {
      setViewingPatient(patient);
    }
  };

  const onSubmitForm = async (formValues: PatientFormValues) => {
    const payload: PatientPayload = {
      name: formValues.name.trim(),
      age: Number(formValues.age),
      sex: formValues.sex,
      phone: formValues.phone.trim(),
    };

    try {
      if (editingPatient) {
        await patientService.update(editingPatient.id, payload);
        toast.success('Patient record updated.');
      } else {
        await patientService.create(payload);
        toast.success('New patient registered.');
      }
      setFormModalOpen(false);
      await fetchPatients(editingPatient ? currentUrl : '/patients/');
    } catch (err) {
      const parsed = parseApiError(err, 'Could not save patient record.');
      Object.entries(parsed.fieldErrors).forEach(([field, messages]) => {
        if (field in formValues) {
          setError(field as keyof PatientFormValues, { message: messages[0] });
        }
      });
      toast.error(parsed.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPatient) return;
    setDeleting(true);
    try {
      await patientService.remove(deletingPatient.id);
      toast.success('Patient deleted successfully.');
      setDeletingPatient(null);
      const targetUrl = data.results.length === 1 && data.previous ? data.previous : currentUrl;
      await fetchPatients(targetUrl);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to delete patient.').message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="mt-1 text-sm text-slate-500">
            Register, update, and manage hospital patient records.
          </p>
        </div>
        <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
          Add Patient
        </Button>
      </div>

      {loading ? (
        <TableSkeleton columns={7} rows={5} />
      ) : data.results.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No patients found"
          description="Get started by adding your first patient to the hospital registry."
          action={
            <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
              Add Patient
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">ID</th>
                  <th className="px-6 py-3.5">Name</th>
                  <th className="px-6 py-3.5">Age</th>
                  <th className="px-6 py-3.5">Sex</th>
                  <th className="px-6 py-3.5">Phone</th>
                  <th className="px-6 py-3.5">Joined At</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.results.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-500">
                      #{patient.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                      {patient.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {patient.age ?? '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {formatSex(patient.sex)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">{patient.phone}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(patient.joined_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(patient)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-teal-600"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(patient)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
                          title="Edit Patient"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPatient(patient)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Patient"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationFooter
            count={data.count}
            currentItemsCount={data.results.length}
            nextUrl={data.next}
            previousUrl={data.previous}
            loading={loading}
            onPageChange={fetchPatients}
          />
        </div>
      )}

      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingPatient ? `Edit Patient #${editingPatient.id}` : 'Register New Patient'}
        subtitle="Fill in the patient information below."
      >
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              maxLength={100}
              placeholder="e.g. Sarah Ahmed"
              {...register('name', {
                required: 'Patient name is required.',
                maxLength: { value: 100, message: 'Name cannot exceed 100 characters.' },
              })}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.name ? 'border-rose-400' : 'border-slate-300'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Age</label>
              <input
                type="number"
                min={0}
                max={140}
                placeholder="e.g. 32"
                {...register('age', {
                  required: 'Age is required.',
                  min: { value: 0, message: 'Age cannot be negative.' },
                  max: { value: 140, message: 'Please enter a valid age.' },
                })}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.age ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {errors.age && <p className="mt-1 text-xs text-rose-600">{errors.age.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Sex</label>
              <select
                {...register('sex', { required: 'Sex is required.' })}
                className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  errors.sex ? 'border-rose-400' : 'border-slate-300'
                }`}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
              {errors.sex && <p className="mt-1 text-xs text-rose-600">{errors.sex.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone Number (max 12 chars)
            </label>
            <input
              type="tel"
              maxLength={12}
              placeholder="e.g. 01012345678"
              {...register('phone', {
                required: 'Phone number is required.',
                maxLength: { value: 12, message: 'Phone number cannot exceed 12 characters.' },
              })}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.phone ? 'border-rose-400' : 'border-slate-300'
              }`}
            />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" onClick={() => setFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {editingPatient ? 'Save Changes' : 'Register Patient'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingPatient)}
        onClose={() => setViewingPatient(null)}
        title="Patient Details"
        subtitle={viewingPatient ? `Record #${viewingPatient.id}` : undefined}
      >
        {viewingPatient && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Full Name</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{viewingPatient.name}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Age</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {viewingPatient.age ?? '—'}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Sex</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatSex(viewingPatient.sex)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Phone</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{viewingPatient.phone}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5 sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Joined At</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(viewingPatient.joined_at)}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingPatient)}
        onClose={() => setDeletingPatient(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Patient Record"
        message={`Are you sure you want to delete "${deletingPatient?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};
