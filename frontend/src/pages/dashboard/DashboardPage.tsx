import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  RefreshCw,
  Stethoscope,
  Users,
} from 'lucide-react';
import { patientService } from '../../api/patientService';
import { doctorService } from '../../api/doctorService';
import { appointmentService } from '../../api/appointmentService';
import { Appointment } from '../../types/appointment.types';
import { parseApiError } from '../../utils/errorHandler';
import { formatDate, formatTime } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

interface DashboardMetrics {
  patientsCount: number;
  doctorsCount: number;
  appointmentsCount: number;
  recentAppointments: Appointment[];
  patientNames: Record<number, string>;
  doctorNames: Record<number, string>;
}

export const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allPatients, allDoctors, appointmentsPage] = await Promise.all([
        patientService.listAll(),
        doctorService.listAll(),
        appointmentService.list(),
      ]);

      const patientNames: Record<number, string> = {};
      allPatients.forEach((p) => {
        patientNames[p.id] = p.name;
      });

      const doctorNames: Record<number, string> = {};
      allDoctors.forEach((d) => {
        doctorNames[d.id] = `${d.name} (${d.department})`;
      });

      setMetrics({
        patientsCount: allPatients.length,
        doctorsCount: allDoctors.length,
        appointmentsCount: appointmentsPage.count,
        recentAppointments: appointmentsPage.results,
        patientNames,
        doctorNames,
      });
    } catch (err) {
      setError(parseApiError(err, 'Failed to load dashboard data.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reception Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Live overview of registered patients, medical staff, and scheduled appointments.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={loadDashboard}
          loading={loading}
          icon={<RefreshCw className="h-4 w-4" />}
        >
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
          <Button type="button" variant="danger" size="sm" onClick={loadDashboard}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Link
          to="/patients"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-teal-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Patients</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          {loading ? (
            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {metrics ? metrics.patientsCount : '—'}
            </p>
          )}
          <div className="mt-4 flex items-center text-xs font-medium text-teal-600 transition-transform group-hover:translate-x-0.5">
            <span>Manage Patients</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          to="/doctors"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-sky-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Doctors</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Stethoscope className="h-5 w-5" />
            </div>
          </div>
          {loading ? (
            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {metrics ? metrics.doctorsCount : '—'}
            </p>
          )}
          <div className="mt-4 flex items-center text-xs font-medium text-sky-600 transition-transform group-hover:translate-x-0.5">
            <span>Manage Doctors</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          to="/appointments"
          className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Appointments</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <CalendarClock className="h-5 w-5" />
            </div>
          </div>
          {loading ? (
            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {metrics ? metrics.appointmentsCount : '—'}
            </p>
          )}
          <div className="mt-4 flex items-center text-xs font-medium text-indigo-600 transition-transform group-hover:translate-x-0.5">
            <span>Manage Appointments</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </div>
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Appointments Overview</h2>
            <p className="text-xs text-slate-500">Scheduled visits returned by the API</p>
          </div>
          <Link to="/appointments" className="text-xs font-semibold text-teal-600 hover:text-teal-700">
            View All &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="py-3">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : !metrics || metrics.recentAppointments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No appointments scheduled"
              description="There are currently no appointments recorded in the system."
              action={
                <Link to="/appointments">
                  <Button size="sm">Schedule Appointment</Button>
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">#</th>
                  <th className="px-6 py-3.5">Patient</th>
                  <th className="px-6 py-3.5">Doctor</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {metrics.recentAppointments.map((appt, index) => (
                  <tr key={appt.id ?? index} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-6 py-3.5 font-medium text-slate-500">
                      #{appt.id ?? index + 1}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 font-medium text-slate-900">
                      {metrics.patientNames[appt.patient] || `Patient #${appt.patient}`}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">
                      {metrics.doctorNames[appt.doctor] || `Doctor #${appt.doctor}`}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {formatDate(appt.appointment_date)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                      {formatTime(appt.appointment_time)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
