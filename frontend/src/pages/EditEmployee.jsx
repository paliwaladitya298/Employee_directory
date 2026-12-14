import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { designationService } from '../services/designationService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import EmployeeForm from '../components/EmployeeForm';
import { PageLoader } from '../components/Loader';

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employee: currentEmployee, updateEmployeeState } = useAuth();
  const { showToast } = useToast();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [empData, deptData, desigData, empListResult] = await Promise.all([
          employeeService.getById(id),
          departmentService.getAll(),
          designationService.getAll(),
          employeeService.getAll({ limit: 50 }),
        ]);
        setEmployee(empData);
        setDepartments(deptData);
        setDesignations(desigData);
        setManagers(empListResult.employees || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load employee details.'));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    try {
      const updated = await employeeService.update(id, formData);
      if (String(currentEmployee?._id) === String(updated._id)) {
        updateEmployeeState(updated);
      }
      showToast(
        `${updated.firstName} ${updated.lastName}'s profile has been updated`
      );
      navigate(`/employees/${updated._id}`, { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update employee'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading employee record..." />;

  if (error || !employee) {
    return (
      <div className="max-w-xl mx-auto rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-[#DC2626]" />
        <h2 className="mt-3 text-lg font-semibold text-[#0F172A]">
          Unable to edit employee
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          {error || 'Employee record could not be loaded.'}
        </p>
        <Link
          to="/employees"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to={`/employees/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
          Edit Employee — {employee.firstName} {employee.lastName}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Update role assignment, contact details, account status, or profile photograph.
        </p>
      </div>

      <EmployeeForm
        mode="edit"
        initialData={employee}
        departments={departments}
        designations={designations}
        managers={managers}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/employees/${id}`)}
        submitting={submitting}
      />
    </div>
  );
};

export default EditEmployee;
