import { useEffect, useState } from 'react';
import {
  Upload,
  Trash2,
  Plus,
  X,
  Eye,
  EyeOff,
  Lock,
  Building2,
  Briefcase,
  Mail,
  Calendar,
  Shield,
} from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { authService } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { PageLoader } from '../components/Loader';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const MyProfile = () => {
  const { user, updateEmployeeState } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [phone, setPhone] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const data = await employeeService.getMyProfile();
        setProfile(data);
        setPhone(data.phone || '');
        setOfficeLocation(data.officeLocation || '');
        setBio(data.bio || '');
        setSkills(Array.isArray(data.skills) ? data.skills : []);
        setPhotoPreview(data.profilePhoto || '');
      } catch (err) {
        showToast(getErrorMessage(err, 'Unable to load your profile'), 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [showToast]);

  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showToast('Only JPEG, PNG, or WEBP images are allowed.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      showToast('Profile photo must be smaller than 2 MB.', 'error');
      return;
    }
    if (photoPreview && photoPreview.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setRemovePhoto(false);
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
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setSkills((prev) => Array.from(new Set([...prev, ...items])).slice(0, 25));
    setSkillInput('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!/^[+\d][\d\s().-]{5,24}$/.test(phone.trim())) {
      showToast('Please enter a valid phone number.', 'error');
      return;
    }
    if (!officeLocation.trim()) {
      showToast('Office location cannot be empty.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append('phone', phone.trim());
      formData.append('officeLocation', officeLocation.trim());
      formData.append('bio', bio.trim());
      formData.append('skills', JSON.stringify(skills));
      if (photoFile) {
        formData.append('profilePhoto', photoFile);
      } else if (removePhoto) {
        formData.append('removePhoto', 'true');
      }

      const updated = await employeeService.updateMyProfile(formData);
      setProfile(updated);
      updateEmployeeState(updated);
      setPhotoFile(null);
      setPhotoPreview(updated.profilePhoto || '');
      setRemovePhoto(false);
      showToast('Your profile has been updated');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError(
        'New password must be at least 8 characters and include a letter and a number.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully');
    } catch (err) {
      setPasswordError(
        getErrorMessage(err, 'Unable to update password. Check your current password.')
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) return <PageLoader label="Loading your profile..." />;

  const joinedFormatted = profile?.joiningDate
    ? new Date(profile.joiningDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '—';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">My Profile</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Update your contact details, biography, profile photograph, and account password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Read-Only Organization Record */}
        <aside className="lg:col-span-4 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
          <div className="flex flex-col items-center text-center">
            <Avatar
              src={photoPreview}
              firstName={profile?.firstName || user?.email}
              lastName={profile?.lastName || ''}
              size="xl"
            />
            <h2 className="mt-3.5 text-lg font-bold text-[#0F172A]">
              {profile
                ? `${profile.firstName} ${profile.lastName}`
                : user?.email}
            </h2>
            <p className="text-sm font-medium text-[#2563EB]">
              {profile?.designationId?.name || 'Member'}
            </p>
            <p className="mt-0.5 text-xs font-mono text-[#64748B]">
              {profile?.employeeId || '—'}
            </p>
          </div>

          <dl className="space-y-3 border-t border-[#E2E8F0] pt-4 text-xs">
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <Mail className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <span className="truncate text-[#0F172A] font-medium">
                {profile?.email || user?.email}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <Building2 className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <span className="text-[#0F172A]">
                {profile?.departmentId?.name || '—'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <Briefcase className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <span className="text-[#0F172A]">
                {profile?.designationId?.name || '—'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <Calendar className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <span className="text-[#0F172A]">Joined {joinedFormatted}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <Shield className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <span className="capitalize text-[#0F172A]">
                {user?.role} Access
              </span>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#64748B] border-t border-slate-100 pt-3">
            Role, department, designation, and work email are managed by your organization administrator.
          </p>
        </aside>

        {/* Right Editable Sections */}
        <div className="lg:col-span-8 space-y-6">
          {/* Personal Information Form */}
          {profile && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5"
            >
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Personal & Contact Information
                </h2>
                <p className="text-xs text-[#64748B]">
                  Visible to colleagues in the internal directory.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50">
                  <Upload className="h-4 w-4 text-[#64748B]" />
                  <span>{photoPreview ? 'Change Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                </label>

                {photoPreview && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 px-3.5 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove Photo
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="my-phone"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="my-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="my-location"
                    className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                  >
                    Office Location
                  </label>
                  <input
                    id="my-location"
                    type="text"
                    value={officeLocation}
                    onChange={(e) => setOfficeLocation(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="my-bio"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Professional Biography
                </label>
                <textarea
                  id="my-bio"
                  rows={3}
                  maxLength={1500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="my-skills"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Skills
                </label>
                <div className="flex gap-2">
                  <input
                    id="my-skills"
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill and press Enter"
                    className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-100"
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
                          onClick={() =>
                            setSkills((prev) => prev.filter((s) => s !== skill))
                          }
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {/* Security / Password Change */}
          <form
            onSubmit={handlePasswordChange}
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#64748B]" />
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Change Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
              >
                {showPasswords ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Show
                  </>
                )}
              </button>
            </div>

            {passwordError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#DC2626]">
                {passwordError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="curr-pw"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Current Password
                </label>
                <input
                  id="curr-pw"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="new-pw"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  New Password
                </label>
                <input
                  id="new-pw"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, letter + number"
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-pw"
                  className="block text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-pw"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-lg border border-[#E2E8F0] bg-[#0F172A] px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
