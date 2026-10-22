import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Maximize,
  IndianRupee,
  Wifi,
  Car,
  Coffee,
  ShieldCheck,
  Zap,
  Plus,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../services/api";
import WorkspaceImageUploader from "../../components/workspace/WorkspaceImageUploader";

const workspaceTypes = [
  {
    value: "HOT_DESK",
    label: "Hot Desk",
  },
  {
    value: "DEDICATED_DESK",
    label: "Dedicated Desk",
  },
  {
    value: "PRIVATE_CABIN",
    label: "Private Cabin",
  },
  {
    value: "MEETING_ROOM",
    label: "Meeting Room",
  },
  {
    value: "VIRTUAL_OFFICE",
    label: "Virtual Office",
  },
];

const availableAmenities = [
  {
    name: "High-Speed Wi-Fi",
    icon: Wifi,
  },
  {
    name: "Air Conditioning",
    icon: Building2,
  },
  {
    name: "Parking",
    icon: Car,
  },
  {
    name: "Meeting Room",
    icon: Building2,
  },
  {
    name: "Cafeteria",
    icon: Coffee,
  },
  {
    name: "Security",
    icon: ShieldCheck,
  },
  {
    name: "Power Backup",
    icon: Zap,
  },
  {
    name: "24/7 Access",
    icon: ShieldCheck,
  },
];

const initialForm = {
  name: "",
  description: "",
  workspaceType: "",
  capacity: "",
  area: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  daily: "",
  weekly: "",
  monthly: "",
  availability: "AVAILABLE",
};

function CreateWorkspace() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);

  const [amenities, setAmenities] = useState([]);
  const [images, setImages] = useState([]);

  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const toggleAmenity = (amenity) => {
    setAmenities((current) =>
      current.includes(amenity)
        ? current.filter((item) => item !== amenity)
        : [...current, amenity]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter a workspace name.");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Please enter a workspace description.");
      return;
    }

    if (!form.workspaceType) {
      toast.error("Please select a workspace type.");
      return;
    }

    if (!form.capacity || Number(form.capacity) < 1) {
      toast.error("Please enter a valid capacity.");
      return;
    }

    if (!form.area || Number(form.area) < 1) {
      toast.error("Please enter a valid area.");
      return;
    }

    if (!form.address.trim()) {
      toast.error("Please enter the workspace address.");
      return;
    }

    if (!form.city.trim()) {
      toast.error("Please enter the city.");
      return;
    }

    if (!form.state.trim()) {
      toast.error("Please enter the state.");
      return;
    }

    if (
      !form.daily &&
      !form.weekly &&
      !form.monthly
    ) {
      toast.error(
        "Please enter at least one pricing option."
      );
      return;
    }

    try {
      setLoading(true);

      const workspaceData = {
        name: form.name.trim(),

        description: form.description.trim(),

        workspaceType: form.workspaceType,

        capacity: Number(form.capacity),

        area: Number(form.area),

        location: {
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },

        pricing: {
          daily: Number(form.daily) || 0,
          weekly: Number(form.weekly) || 0,
          monthly: Number(form.monthly) || 0,
        },

        amenities,

        images,

        availability: form.availability,
      };

      const response = await api.post(
        "/workspaces",
        workspaceData
      );

      toast.success(
        response.data?.message ||
          "Workspace created successfully."
      );

      navigate("/owner/spaces");
    } catch (error) {
      console.error(
        "Create workspace error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Unable to create workspace."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* =========================================
          HEADER
      ========================================== */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 lg:px-8">
          <Link
            to="/owner/spaces"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to My Spaces
          </Link>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Building2 size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Add New Workspace
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Add your workspace details and submit it
                for admin approval.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FORM
      ========================================== */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* =====================================
              BASIC INFORMATION
          ====================================== */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Basic Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Tell potential customers about your
                workspace.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Workspace Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. SmartSpace Baner Hub"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your workspace, environment, facilities and what makes it special..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="workspaceType"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Workspace Type
                </label>

                <select
                  id="workspaceType"
                  name="workspaceType"
                  value={form.workspaceType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="">
                    Select workspace type
                  </option>

                  {workspaceTypes.map((type) => (
                    <option
                      key={type.value}
                      value={type.value}
                    >
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="capacity"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Capacity
                  </label>

                  <div className="relative">
                    <Users
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="capacity"
                      name="capacity"
                      type="number"
                      min="1"
                      value={form.capacity}
                      onChange={handleChange}
                      placeholder="e.g. 10"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="area"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Area (sq. ft.)
                  </label>

                  <div className="relative">
                    <Maximize
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="area"
                      name="area"
                      type="number"
                      min="1"
                      value={form.area}
                      onChange={handleChange}
                      placeholder="e.g. 1500"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              LOCATION
          ====================================== */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <MapPin
                  size={20}
                  className="text-blue-600"
                />

                <h2 className="text-lg font-bold text-slate-900">
                  Location
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Help customers find your workspace easily.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Address
                </label>

                <input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="e.g. Baner Road"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    City
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Pune"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="state"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    State
                  </label>

                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Maharashtra"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pincode"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Pincode
                  </label>

                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="411045"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              PRICING
          ====================================== */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2">
                <IndianRupee
                  size={20}
                  className="text-blue-600"
                />

                <h2 className="text-lg font-bold text-slate-900">
                  Pricing
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Add the pricing plans available for this
                workspace.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label
                  htmlFor="daily"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Daily Price
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>

                  <input
                    id="daily"
                    name="daily"
                    type="number"
                    min="0"
                    value={form.daily}
                    onChange={handleChange}
                    placeholder="1500"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="weekly"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Weekly Price
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>

                  <input
                    id="weekly"
                    name="weekly"
                    type="number"
                    min="0"
                    value={form.weekly}
                    onChange={handleChange}
                    placeholder="8000"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="monthly"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Monthly Price
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>

                  <input
                    id="monthly"
                    name="monthly"
                    type="number"
                    min="0"
                    value={form.monthly}
                    onChange={handleChange}
                    placeholder="30000"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* =====================================
              AMENITIES
          ====================================== */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Amenities
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select the facilities available at your
                workspace.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {availableAmenities.map(
                ({ name, icon: Icon }) => {
                  const selected =
                    amenities.includes(name);

                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        toggleAmenity(name)
                      }
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                        selected
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          selected
                            ? "bg-blue-100"
                            : "bg-slate-100"
                        }`}
                      >
                        <Icon size={18} />
                      </div>

                      <span className="flex-1 text-sm font-medium">
                        {name}
                      </span>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="text-blue-600"
                        />
                      )}
                    </button>
                  );
                }
              )}
            </div>
          </section>

          <WorkspaceImageUploader images={images} onChange={setImages} disabled={loading} />

          {/* =====================================
              AVAILABILITY
          ====================================== */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Availability
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Let customers know the current availability
                of this workspace.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  value: "AVAILABLE",
                  label: "Available",
                  description:
                    "Space is currently available.",
                },
                {
                  value: "LIMITED",
                  label: "Limited",
                  description:
                    "Only limited availability remains.",
                },
                {
                  value: "FULL",
                  label: "Full",
                  description:
                    "No availability currently.",
                },
              ].map((option) => {
                const selected =
                  form.availability ===
                  option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        availability:
                          option.value,
                      }))
                    }
                    className={`rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-bold ${
                          selected
                            ? "text-blue-700"
                            : "text-slate-800"
                        }`}
                      >
                        {option.label}
                      </span>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="text-blue-600"
                        />
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* =====================================
              SUBMIT
          ====================================== */}
          <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-900">
                  Ready to submit?
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Your workspace will be submitted for admin
                  verification before it becomes visible to
                  customers.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/owner/spaces"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Create Workspace
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
}

export default CreateWorkspace;
