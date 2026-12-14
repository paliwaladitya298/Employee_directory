import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { designationService } from '../services/designationService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import EmployeeForm from '../components/EmployeeForm';
import { PageLoader } from '../components/Loader';

const AddEmployee = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [deptData, desigData, empResult] = await Promise.all([
          departmentService.getAll(),
          designationService.getAll(),
          employeeService.getAll({ limit: 50, status: 'active' }),
        ]);
        setDepartments(deptData);
        setDesignations(desigData);
        setManagers(empResult.employees || []);
      } catch (err) {
        showToast(
          getErrorMessage(err, 'Failed to load departments or designations'),
          'error'
        );
      } finally {
        setLoading(false);
      }
    };
    loadOptions();
  }, [showToast]);

  const handleCreate = async (formData) => {
    setSubmitting(true);
    try {
      const created = await employeeService.create(formData);
      showToast(
        `${created.firstName} ${created.lastName} added to the directory`
      );
      navigate(`/employees/${created._id}`, { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to create employee'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Preparing employee onboarding form..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to="/employees"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
          Add New Employee
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Create a new employee profile and provision their directory login account.
        </p>
      </div>

      <EmployeeForm
        mode="create"
        departments={departments}
        designations={designations}
        managers={managers}
        onSubmit={handleCreate}
        onCancel={() => navigate('/employees')}
        submitting={submitting}
      />
    </div>
  );
};

export default AddEmployee;
