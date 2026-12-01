import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, Pencil, Plus, Stethoscope, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { doctorService } from '../../api/doctorService';
import { PaginatedResponse } from '../../types/pagination.types';
import { DOCTOR_DEPARTMENTS, Doctor, DoctorPayload } from '../../types/doctor.types';
import { parseApiError } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { TableSkeleton } from '../../components/common/TableSkeleton';
import { PaginationFooter } from '../../components/common/PaginationFooter';

export const DoctorsPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Doctor>>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [currentUrl, setCurrentUrl] = useState<string>('/doctors/');
  const [loading, setLoading] = useState<boolean>(true);

  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [viewingDoctor, setViewingDoctor] = useState<Doctor | null>(null);
  const [deletingDoctor, setDeletingDoctor] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DoctorPayload>();

  const fetchDoctors = useCallback(async (url: string = '/doctors/') => {
    setLoading(true);
    try {
      const response = await doctorService.list(url);
      setData(response);
      setCurrentUrl(url);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to load doctors.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors('/doctors/');
  }, [fetchDoctors]);

  const openCreateModal = () => {
    setEditingDoctor(null);
    reset({ name: '', phone: '', department: 'Cardiology' });
    setFormModalOpen(true);
  };

  const openEditModal = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    reset({
      name: doctor.name,
      phone: doctor.phone,
      department: doctor.department,
    });
    setFormModalOpen(true);
  };

  const handleViewDetails = async (doctor: Doctor) => {
    try {
      const fresh = await doctorService.getById(doctor.id);
      setViewingDoctor(fresh);
    } catch {
      setViewingDoctor(doctor);
    }
  };

  const onSubmitForm = async (formValues: DoctorPayload) => {
    const payload: DoctorPayload = {
      name: formValues.name.trim(),
      phone: formValues.phone.trim(),
      department: formValues.department,
    };

    try {
      if (editingDoctor) {
        await doctorService.update(editingDoctor.id, payload);
        toast.success('Doctor profile updated.');
      } else {
        await doctorService.create(payload);
        toast.success('New doctor added.');
      }
      setFormModalOpen(false);
      await fetchDoctors(editingDoctor ? currentUrl : '/doctors/');
    } catch (err) {
      const parsed = parseApiError(err, 'Could not save doctor record.');
      Object.entries(parsed.fieldErrors).forEach(([field, messages]) => {
        if (field in payload) {
          setError(field as keyof DoctorPayload, { message: messages[0] });
        }
      });
      toast.error(parsed.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDoctor) return;
    setDeleting(true);
    try {
      await doctorService.remove(deletingDoctor.id);
      toast.success('Doctor deleted successfully.');
      setDeletingDoctor(null);
      const targetUrl = data.results.length === 1 && data.previous ? data.previous : currentUrl;
      await fetchDoctors(targetUrl);
    } catch (err) {
      toast.error(parseApiError(err, 'Failed to delete doctor.').message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage medical staff directory, departments, and contact numbers.
          </p>
        </div>
        <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
          Add Doctor
        </Button>
      </div>

      {loading ? (
        <TableSkeleton columns={6} rows={5} />
      ) : data.results.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-6 w-6" />}
          title="No doctors registered"
          description="Add doctors to the directory so you can assign them to patient appointments."
          action={
            <Button type="button" onClick={openCreateModal} icon={<Plus className="h-4 w-4" />}>
              Add Doctor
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
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Phone</th>
                  <th className="px-6 py-3.5">Joined At</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.results.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-500">
                      #{doctor.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                      {doctor.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                        {doctor.department}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">{doctor.phone}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(doctor.joined_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(doctor)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-teal-600"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(doctor)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
                          title="Edit Doctor"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDoctor(doctor)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete Doctor"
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
            onPageChange={fetchDoctors}
          />
        </div>
      )}

      <Modal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title={editingDoctor ? `Edit Doctor #${editingDoctor.id}` : 'Add New Doctor'}
        subtitle="Enter the doctor's profile information."
      >
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Doctor Name</label>
            <input
              type="text"
              maxLength={100}
              placeholder="e.g. Dr. Omar Hassan"
              {...register('name', {
                required: 'Doctor name is required.',
                maxLength: { value: 100, message: 'Name cannot exceed 100 characters.' },
              })}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.name ? 'border-rose-400' : 'border-slate-300'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Department</label>
            <select
              {...register('department', { required: 'Department is required.' })}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                errors.department ? 'border-rose-400' : 'border-slate-300'
              }`}
            >
              {DOCTOR_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="mt-1 text-xs text-rose-600">{errors.department.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone Number (max 12 chars)
            </label>
            <input
              type="tel"
              maxLength={12}
              placeholder="e.g. 01098765432"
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
              {editingDoctor ? 'Save Changes' : 'Add Doctor'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingDoctor)}
        onClose={() => setViewingDoctor(null)}
        title="Doctor Details"
        subtitle={viewingDoctor ? `Profile #${viewingDoctor.id}` : undefined}
      >
        {viewingDoctor && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Full Name</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{viewingDoctor.name}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Department</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {viewingDoctor.department}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Phone</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{viewingDoctor.phone}</dd>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <dt className="text-xs font-medium text-slate-500">Joined At</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(viewingDoctor.joined_at)}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingDoctor)}
        onClose={() => setDeletingDoctor(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Doctor Profile"
        message={`Are you sure you want to delete "${deletingDoctor?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};
