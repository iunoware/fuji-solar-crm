/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import axios from "axios";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  Trash2,
  Camera,
} from "lucide-react";
import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type ProfileUser = {
  id: string;
  name: string;
  profileImage: string | null;
  email: string;
  phone: string | null;
  role:
    | "SUPER_ADMIN"
    | "MANAGER"
    | "CITY_ADMIN"
    | "SITE_ENGINEER"
    | "SITE_ASSESSOR";
  cityId: string | null;
  // city: string;
  cityName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

const roleLabels: Record<ProfileUser["role"], string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  CITY_ADMIN: "City Admin",
  SITE_ENGINEER: "Site Engineer",
  SITE_ASSESSOR: "Site Assessor",
};

function getAxiosErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }

  return fallback;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [showPhotoPreview, setShowPhotoPreview] = useState(false);

  async function handlePhotoUpload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB");
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);

    try {
      setIsUploadingPhoto(true);

      const res = await axios.post("/api/profile/photo", formData);

      setProfile((prev) =>
        prev ? { ...prev, profileImage: res.data.profileImage } : prev,
      );

      toast.success("Profile picture updated");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to upload picture"));
    } finally {
      setIsUploadingPhoto(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemovePhoto() {
    try {
      setIsUploadingPhoto(true);

      await axios.delete("/api/profile/photo");

      setProfile((prev) => (prev ? { ...prev, profileImage: null } : prev));

      toast.success("Profile picture removed");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to remove picture"));
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function fetchProfile() {
    try {
      setIsLoading(true);

      const res = await axios.get<ProfileUser>("/api/profile");

      setProfile(res.data);
      setName(res.data.name);
      setEmail(res.data.email);
      setPhone(res.data.phone || "");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to load profile"));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        toast.error("Current password is required");
        return;
      }

      if (!newPassword) {
        toast.error("New password is required");
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.error("New password and confirm password do not match");
        return;
      }
    }

    try {
      setIsSaving(true);

      const res = await axios.patch<ProfileUser>("/api/profile", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        currentPassword,
        newPassword,
      });

      setProfile(res.data);
      setName(res.data.name);
      setEmail(res.data.email);
      setPhone(res.data.phone || "");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(getAxiosErrorMessage(error, "Failed to update profile"));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
          <Loader2 className="animate-spin" size={18} />
          Loading profile...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
        <div className="rounded-xl border border-red-100 bg-white p-6 text-center shadow-sm">
          <h2 className="text-base font-bold text-gray-900">
            Profile not available
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            You do not have permission to access this profile page.
          </p>
        </div>
      </main>
    );
  }

  const canChangePassword =
    profile?.role === "SUPER_ADMIN" || profile?.role === "MANAGER";

  return (
    <main className="min-h-screen bg-gray-50 p-4 pt-16 md:p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Profile</h1>
              <p className="text-sm text-gray-500">
                {canChangePassword
                  ? "Manage your account details and password."
                  : "View your account details."}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              <ShieldCheck size={14} />
              {roleLabels[profile.role]}
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-1">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#1d6fa4] text-3xl font-bold text-white">
                  {profile.profileImage ? (
                    <Image
                      src={profile.profileImage}
                      alt={profile.name}
                      fill
                      unoptimized
                      onClick={() => setShowPhotoPreview(true)}
                      className="h-full w-full object-cover rounded-full cursor-zoom-in"
                    />
                  ) : (
                    profile.name.charAt(0).toUpperCase()
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePhotoUpload(file);
                  }}
                />

                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#1d6fa4] text-white hover:bg-[#15537c] disabled:opacity-50"
                  title="Change profile picture"
                >
                  <Camera size={15} />
                </button>
              </div>
              {showPhotoPreview && profile.profileImage && (
                <div
                  className="fixed inset-0 z-9999 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-zoom-out"
                  onClick={() => setShowPhotoPreview(false)}
                >
                  <div className="relative max-h-[85vh] max-w-[85vw]">
                    <Image
                      src={profile.profileImage}
                      alt={profile.name}
                      width={800}
                      height={800}
                      unoptimized
                      className="max-h-[85vh] max-w-[85vw] rounded-xl object-contain"
                    />
                  </div>
                </div>
              )}

              <p className="mt-2 text-[11px] text-gray-400">
                JPG, PNG or WEBP (Max 5 MB)
              </p>

              {profile.profileImage && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={isUploadingPhoto}
                  className="mt-2 flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  Remove Photo
                </button>
              )}

              <h2 className="mt-4 text-base font-bold text-gray-900">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm text-gray-500">{profile.email}</p>

              <span
                className={`mt-4 rounded-full border px-3 py-1 text-xs font-bold ${
                  profile.isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {profile.isActive ? "Active Account" : "Inactive Account"}
              </span>
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
              <InfoRow label="Role" value={roleLabels[profile.role]} />
              <InfoRow
                label="City"
                value={profile.cityName ? profile.cityName : "-"}
              />
              <InfoRow
                label="Created"
                value={new Date(profile.createdAt).toLocaleDateString("en-IN")}
              />
              <InfoRow
                label="Updated"
                value={new Date(profile.updatedAt).toLocaleDateString("en-IN")}
              />
            </div>
          </section>

          <section className="flex flex-col gap-6 lg:col-span-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <UserRound size={18} className="text-[#1d6fa4]" />
                <h2 className="text-base font-bold text-gray-900">
                  Basic Details
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    readOnly={!canChangePassword}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="email"
                      value={email}
                      readOnly={!canChangePassword}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email"
                      className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Phone
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="tel"
                      maxLength={10}
                      value={phone}
                      readOnly={!canChangePassword}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Enter phone number"
                      className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-700">
                    Role
                  </label>
                  <input
                    type="text"
                    value={roleLabels[profile.role]}
                    disabled
                    className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {canChangePassword && (
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-2 flex items-center gap-2">
                  <KeyRound size={18} className="text-[#1d6fa4]" />
                  <h2 className="text-base font-bold text-gray-900">
                    Change Password
                  </h2>
                </div>

                <p className="mb-5 text-xs text-gray-500">
                  Leave these fields empty if you do not want to change your
                  password.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <PasswordInput
                    label="Current Password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    showPassword={showCurrentPassword}
                    setShowPassword={setShowCurrentPassword}
                    placeholder="Current password"
                  />

                  <PasswordInput
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    showPassword={showNewPassword}
                    setShowPassword={setShowNewPassword}
                    placeholder="New password"
                  />

                  <PasswordInput
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    showPassword={showConfirmPassword}
                    setShowPassword={setShowConfirmPassword}
                    placeholder="Confirm password"
                  />
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  Password must be at least 8 characters, contain one number,
                  and one special character.
                </p>
              </div>
            )}

            <div className="flex justify-end">
              {canChangePassword && (
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#1d6fa4] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15537c] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              )}
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-gray-400">{label}</span>
      <span className="font-semibold text-gray-700">{value}</span>
    </div>
  );
}

type PasswordInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
  placeholder: string;
};

function PasswordInput({
  label,
  value,
  onChange,
  showPassword,
  setShowPassword,
  placeholder,
}: PasswordInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-gray-700">{label}</label>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm text-gray-900 outline-none focus:border-[#1d6fa4]"
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}
