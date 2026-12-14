import { useEffect, useMemo, useState } from 'react';
import { Upload, X, Plus, Eye, EyeOff, Trash2 } from 'lucide-react';
import Avatar from './Avatar';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const dt = new Date(dateValue);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toISOString().split('T')[0];
};

const EmployeeForm = ({
  mode = 'create',
  initialData = null,
  departments = [],
  designations = [],
  managers = [],
  onSubmit,
  onCancel,
  submitting = false,
}) => {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    employeeId: '',
    email: '',
    password: '',
    role: 'employee',
    phone: '',
    departmentId: '',
    designationId: '',
    managerId: '',
    joiningDate: '',
    officeLocation: '',
    status: 'active',
    bio: '',
  });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!initialData) return;
    setForm({
      firstName: initialData.firstName || '',
      lastName: initialData.lastName || '',
      employeeId: initialData.employeeId || '',
      email: initialData.email || '',
      password: '',
      role: initialData.userId?.role || 'employee',
      phone: initialData.phone || '',
      departmentId:
        initialData.departmentId?._id || initialData.departmentId || '',
      designationId:
        initialData.designationId?._id || initialData.designationId || '',
      managerId: initialData.managerId?._id || initialData.managerId || '',
      joiningDate: toDateInputValue(initialData.joiningDate),
      officeLocation: initialData.officeLocation || '',
      status: initialData.status || 'active',
      bio: initialData.bio || '',
    });
    setSkills(Array.isArray(initialData.skills) ? initialData.skills : []);
    setPhotoPreview(initialData.profilePhoto || '');
    setRemovePhoto(false);
    setPhotoFile(null);
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const availableDesignations = useMemo(() => {
    if (!form.departmentId) return [];
    return designations.filter(
      (d) =>
        String(d.departmentId?._id || d.departmentId) ===
        String(form.departmentId)
    );
  }, [designations, form.departmentId]);

  const availableManagers = useMemo(() => {
    if (!isEdit || !initialData?._id) return managers;
    return managers.filter((m) => String(m._id) !== String(initialData._id));
  }, [managers, isEdit, initialData]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'departmentId') {
        const stillValid = designations.some(
          (d) =>
            String(d._id) === String(prev.designationId) &&
            String(d.departmentId?._id || d.departmentId) === String(value)
        );
        if (!stillValid) {
          next.designationId = '';
        }
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: 'Only JPEG, PNG, or WEBP images are supported.',
      }));
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: 'Profile photo must be smaller than 2 MB.',
      }));
      return;
    }

    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
    setErrors((prev) => ({ ...prev, profilePhoto: '' }));
  };

  const handleRemovePhoto = () => {
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(null);
    setPhotoPreview('');
    setRemovePhoto(true);
  };

  const addSkill = () => {
    const candidates = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    setSkills((prev) => {
      const set = new Set(prev);
      for (const item of candidates) {
        if (set.size < 25) set.add(item);
      }
      return Array.from(set);
    });
    setSkillInput('');
  };

  const removeSkill = (target) => {
    setSkills((prev) => prev.filter((item) => item !== target));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!form.employeeId.trim()) nextErrors.employeeId = 'Employee ID is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid work email';
    }
    if (!isEdit) {
      if (form.password.length < 8) {
        nextErrors.password = 'Password must be at least 8 characters';
      } else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
        nextErrors.password = 'Include at least one letter and one number';
      }
    }
    if (!/^[+\d][\d\s().-]{5,24}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid phone number';
    }
    if (!form.departmentId) nextErrors.departmentId = 'Select a department';
    if (!form.designationId) nextErrors.designationId = 'Select a designation';
    if (!form.joiningDate) nextErrors.joiningDate = 'Joining date is required';
    if (!form.officeLocation.trim()) {
      nextErrors.officeLocation = 'Office location is required';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append('firstName', form.firstName.trim());
    formData.append('lastName', form.lastName.trim());
    formData.append('employeeId', form.employeeId.trim().toUpperCase());
    formData.append('email', form.email.trim().toLowerCase());
    formData.append('role', form.role);
    formData.append('phone', form.phone.trim());
    formData.append('departmentId', form.departmentId);
    formData.append('designationId', form.designationId);
    formData.append('managerId', form.managerId || '');
    formData.append('joiningDate', form.joiningDate);
    formData.append('officeLocation', form.officeLocation.trim());
    formData.append('status', form.status);
    formData.append('bio', form.bio.trim());
    formData.append('skills', JSON.stringify(skills));

    if (!isEdit && form.password) {
      formData.append('password', form.password);
    }
    if (photoFile) {
      formData.append('profilePhoto', photoFile);
    } else if (isEdit && removePhoto) {
      formData.append('removePhoto', 'true');
    }

    await onSubmit(formData);
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3.5 py-2 text-sm text-[#0F172A] bg-white placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
      errors[field]
        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
        : 'border-[#E2E8F0] focus:border-[#2563EB] focus:ring-[#2563EB]/20'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Photo & Account Identity */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Profile Photo & Identity
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Upload a clear headshot (JPEG, PNG, or WEBP up to 2 MB).
        </p>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-5">
          <Avatar
            src={photoPreview}
            firstName={form.firstName}
            lastName={form.lastName}
            size="xl"
          />

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50 focus-within:ring-2 focus-within:ring-[#2563EB]">
              <Upload className="h-4 w-4 text-[#64748B]" />
              <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {photoPreview && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/60 px-3.5 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>
        </div>
        {errors.profilePhoto && (
          <p className="mt-2 text-xs text-[#DC2626]">{errors.profilePhoto}</p>
        )}

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="firstName"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              First Name *
            </label>
            <input
              id="firstName"
              type="text"
              value={form.firstName}
              onChange={(e) => handleFieldChange('firstName', e.target.value)}
              placeholder="e.g. Aarav"
              className={inputClass('firstName')}
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Last Name *
            </label>
            <input
              id="lastName"
              type="text"
              value={form.lastName}
              onChange={(e) => handleFieldChange('lastName', e.target.value)}
              placeholder="e.g. Sharma"
              className={inputClass('lastName')}
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.lastName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="employeeId"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Employee ID *
            </label>
            <input
              id="employeeId"
              type="text"
              value={form.employeeId}
              onChange={(e) => handleFieldChange('employeeId', e.target.value)}
              placeholder="e.g. EMP-1015"
              className={`${inputClass('employeeId')} uppercase font-mono`}
            />
            {errors.employeeId && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.employeeId}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Work Email *
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              placeholder="name@company.com"
              className={inputClass('email')}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Phone Number *
            </label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
              placeholder="+1 415 555 0199"
              className={inputClass('phone')}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.phone}</p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
              >
                Initial Login Password *
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => handleFieldChange('password', e.target.value)}
                  placeholder="Min 8 chars, letter + number"
                  className={`${inputClass('password')} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-1"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.password}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Organization & Role */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Organization & Role Assignment
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Assign department, designation, reporting manager, and access status.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="departmentId"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Department *
            </label>
            <select
              id="departmentId"
              value={form.departmentId}
              onChange={(e) => handleFieldChange('departmentId', e.target.value)}
              className={inputClass('departmentId')}
            >
              <option value="">Select department...</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
            {errors.departmentId && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.departmentId}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="designationId"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Designation *
            </label>
            <select
              id="designationId"
              value={form.designationId}
              disabled={!form.departmentId}
              onChange={(e) => handleFieldChange('designationId', e.target.value)}
              className={`${inputClass('designationId')} disabled:bg-slate-50 disabled:text-[#94A3B8]`}
            >
              <option value="">
                {form.departmentId
                  ? 'Select designation...'
                  : 'Select a department first'}
              </option>
              {availableDesignations.map((desig) => (
                <option key={desig._id} value={desig._id}>
                  {desig.name}
                </option>
              ))}
            </select>
            {errors.designationId && (
              <p className="mt-1 text-xs text-[#DC2626]">
                {errors.designationId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="managerId"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Reporting Manager
            </label>
            <select
              id="managerId"
              value={form.managerId}
              onChange={(e) => handleFieldChange('managerId', e.target.value)}
              className={inputClass('managerId')}
            >
              <option value="">None (Top-level / Independent)</option>
              {availableManagers.map((mgr) => (
                <option key={mgr._id} value={mgr._id}>
                  {mgr.firstName} {mgr.lastName} ({mgr.employeeId})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="joiningDate"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Joining Date *
            </label>
            <input
              id="joiningDate"
              type="date"
              value={form.joiningDate}
              onChange={(e) => handleFieldChange('joiningDate', e.target.value)}
              className={inputClass('joiningDate')}
            />
            {errors.joiningDate && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.joiningDate}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="officeLocation"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Office Location *
            </label>
            <input
              id="officeLocation"
              type="text"
              value={form.officeLocation}
              onChange={(e) =>
                handleFieldChange('officeLocation', e.target.value)
              }
              placeholder="e.g. San Francisco HQ"
              className={inputClass('officeLocation')}
            />
            {errors.officeLocation && (
              <p className="mt-1 text-xs text-[#DC2626]">
                {errors.officeLocation}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="status"
                className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
              >
                Status
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className={inputClass('status')}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
              >
                Access Role
              </label>
              <select
                id="role"
                value={form.role}
                onChange={(e) => handleFieldChange('role', e.target.value)}
                className={inputClass('role')}
              >
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Bio & Skills */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Professional Profile
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Add a short biography and core competencies for directory discovery.
        </p>

        <div className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="bio"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Professional Biography
            </label>
            <textarea
              id="bio"
              rows={4}
              maxLength={1500}
              value={form.bio}
              onChange={(e) => handleFieldChange('bio', e.target.value)}
              placeholder="Summarize responsibilities, domain expertise, and focus areas..."
              className={inputClass('bio')}
            />
            <p className="mt-1 text-right text-[11px] text-[#94A3B8]">
              {form.bio.length}/1500
            </p>
          </div>

          <div>
            <label
              htmlFor="skillsInput"
              className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
            >
              Skills & Competencies
            </label>
            <div className="flex gap-2">
              <input
                id="skillsInput"
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill and press Enter (e.g. React, Product Strategy)"
                className={inputClass('skills')}
              />
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-100"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 hover:bg-blue-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-1 disabled:opacity-60"
        >
          {submitting && (
            <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
          )}
          {isEdit ? 'Save Changes' : 'Create Employee'}
        </button>
      </div>
    </form>
  );
};

export default EmployeeForm;
