import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Ruler,
  IndianRupee,
  Wifi,
  CheckCircle2,
  Save,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../services/api";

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

const amenityOptions = [
  "High-Speed Wi-Fi",
  "Parking",
  "Meeting Room",
  "Cafeteria",
  "Security",
  "Power Backup",
  "24/7 Access",
  "Air Conditioning",
];

const initialForm = {
  name: "",
  description: "",
  workspaceType: "HOT_DESK",
  capacity: "",
  area: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  daily: "",
  weekly: "",
  monthly: "",
  amenities: [],
  images: [],
  availability: "AVAILABLE",
};

function EditWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  // =========================================
  // LOAD WORKSPACE
  // =========================================

  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/workspaces/${id}`
        );

        const workspace = response.data?.workspace;

        if (!workspace) {
          throw new Error("Workspace data not found.");
        }

        setForm({
          name: workspace.name || "",
          description: workspace.description || "",
          workspaceType:
            workspace.workspaceType || "HOT_DESK",
          capacity: workspace.capacity || "",
          area: workspace.area || "",

          address:
            workspace.location?.address || "",
          city:
            workspace.location?.city || "",
          state:
            workspace.location?.state || "",
          pincode:
            workspace.location?.pincode || "",

          daily:
            workspace.pricing?.daily || "",
          weekly:
            workspace.pricing?.weekly || "",
          monthly:
            workspace.pricing?.monthly || "",

          amenities:
            Array.isArray(workspace.amenities)
              ? workspace.amenities
              : [],

          images:
            Array.isArray(workspace.images)
              ? workspace.images
              : [],

          availability:
            workspace.availability || "AVAILABLE",
        });
      } catch (err) {
        console.error(
          "Failed to load workspace:",
          err
        );

        const message =
          err.response?.data?.message ||
          "Failed to load workspace.";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspace();
  }, [id]);

  // =========================================
  // INPUT CHANGE
  // =========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================
  // AMENITY TOGGLE
  // =========================================

  const toggleAmenity = (amenity) => {
    setForm((previous) => {
      const alreadySelected =
        previous.amenities.includes(amenity);

      return {
        ...previous,
        amenities: alreadySelected
          ? previous.amenities.filter(
              (item) => item !== amenity
            )
          : [...previous.amenities, amenity],
      };
    });
  };

  // =========================================
  // IMAGE URL CHANGE
  // =========================================

  const handleImageChange = (index, value) => {
    setForm((previous) => {
      const images = [...previous.images];

      images[index] = value;

      return {
        ...previous,
        images,
      };
    });
  };

  // =========================================
  // ADD IMAGE URL
  // =========================================

  const addImage = () => {
    setForm((previous) => ({
      ...previous,
      images: [...previous.images, ""],
    }));
  };

  // =========================================
  // REMOVE IMAGE URL
  // =========================================

  const removeImage = (index) => {
    setForm((previous) => ({
      ...previous,
      images: previous.images.filter(
        (_, imageIndex) => imageIndex !== index
      ),
    }));
  };

  // =========================================
  // VALIDATION
  // =========================================

  const validateForm = () => {
    if (!form.name.trim()) {
      toast.error("Workspace name is required.");
      return false;
    }

    if (!form.description.trim()) {
      toast.error("Workspace description is required.");
      return false;
    }

    if (!form.capacity || Number(form.capacity) < 1) {
      toast.error("Capacity must be at least 1.");
      return false;
    }

    if (!form.area || Number(form.area) < 1) {
      toast.error("Area must be at least 1 sq.ft.");
      return false;
    }

    if (!form.address.trim()) {
      toast.error("Address is required.");
      return false;
    }

    if (!form.city.trim()) {
      toast.error("City is required.");
      return false;
    }

    if (!form.state.trim()) {
      toast.error("State is required.");
      return false;
    }

    return true;
  };

  // =========================================
  // SUBMIT
  // =========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      const payload = {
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

        amenities: form.amenities,

        images: form.images
          .map((image) => image.trim())
          .filter(Boolean),

        availability: form.availability,
      };

      const response = await api.put(
        `/workspaces/${id}`,
        payload
      );

      toast.success(
        response.data?.message ||
          "Workspace updated successfully."
      );

      navigate("/owner/spaces");
    } catch (err) {
      console.error(
        "Update workspace error:",
        err
      );

      const message =
        err.response?.data?.message ||
        "Failed to update workspace.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading workspace...
          </p>
        </div>
      </div>
    );
  }

  // =========================================
  // ERROR
  // =========================================

  if (error) {
    return (
      <div className="min-h-[70vh] bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <Building2 className="h-7 w-7 text-red-600" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-slate-900">
            Unable to load workspace
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {error}
          </p>

          <Link
            to="/owner/spaces"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Spaces
          </Link>
        </div>
      </div>
    );
  }

  // =========================================
  // PAGE
  // =========================================

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}
        <div className="mb-8">
          <Link
            to="/owner/spaces"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Spaces
          </Link>

          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              <Building2 className="h-3.5 w-3.5" />
              Workspace Management
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Edit Workspace
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Update your workspace information,
              pricing, amenities and availability.
            </p>
          </div>
        </div>

        {/* APPROVAL NOTICE */}
        <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-bold text-amber-900">
              Approval required after editing
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              After you save changes, this workspace
              will be submitted for admin approval again.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* BASIC INFORMATION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Basic Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Provide the main details of your workspace.
                </p>
              </div>
            </div>

            <div className="space-y-5">

              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Workspace Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. SmartSpace Pune Hub"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe your workspace..."
                  className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              {/* TYPE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Workspace Type
                </label>

                <select
                  name="workspaceType"
                  value={form.workspaceType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                >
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

              {/* CAPACITY / AREA */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-slate-400" />
                      Capacity
                    </span>
                  </label>

                  <input
                    type="number"
                    name="capacity"
                    min="1"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="e.g. 10"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Ruler className="h-4 w-4 text-slate-400" />
                      Area (sq.ft.)
                    </span>
                  </label>

                  <input
                    type="number"
                    name="area"
                    min="1"
                    value={form.area}
                    onChange={handleChange}
                    placeholder="e.g. 1200"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  />
                </div>

              </div>
            </div>
          </section>

          {/* LOCATION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <MapPin className="h-5 w-5 text-emerald-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Location
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Update where your workspace is located.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Address
                </label>

                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Street, building, area"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Pune"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="e.g. Maharashtra"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Pincode
                </label>

                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="e.g. 411057"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

            </div>
          </section>

          {/* PRICING */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50">
                <IndianRupee className="h-5 w-5 text-violet-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Pricing
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Set your workspace pricing.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Daily
                </label>

                <input
                  type="number"
                  min="0"
                  name="daily"
                  value={form.daily}
                  onChange={handleChange}
                  placeholder="₹ 0"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Weekly
                </label>

                <input
                  type="number"
                  min="0"
                  name="weekly"
                  value={form.weekly}
                  onChange={handleChange}
                  placeholder="₹ 0"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Monthly
                </label>

                <input
                  type="number"
                  min="0"
                  name="monthly"
                  value={form.monthly}
                  onChange={handleChange}
                  placeholder="₹ 0"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

            </div>
          </section>

          {/* AMENITIES */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50">
                <Wifi className="h-5 w-5 text-cyan-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Amenities
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Select everything available at your workspace.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {amenityOptions.map((amenity) => {
                const selected =
                  form.amenities.includes(amenity);

                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() =>
                      toggleAmenity(amenity)
                    }
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      selected
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {amenity}

                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* IMAGES */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50">
                  <ImageIcon className="h-5 w-5 text-pink-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Workspace Images
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add image URLs for your workspace.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addImage}
                className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                + Add Image
              </button>
            </div>

            {form.images.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <ImageIcon className="mx-auto h-8 w-8 text-slate-400" />

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No images added
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Add image URLs using the button above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {form.images.map((image, index) => (
                  <div
                    key={index}
                    className="flex gap-3"
                  >
                    <input
                      type="url"
                      value={image}
                      onChange={(event) =>
                        handleImageChange(
                          index,
                          event.target.value
                        )
                      }
                      placeholder="https://example.com/workspace.jpg"
                      className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeImage(index)
                      }
                      className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* AVAILABILITY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Availability
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Set the current availability of your workspace.
                </p>
              </div>
            </div>

            <select
              name="availability"
              value={form.availability}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 sm:max-w-md"
            >
              <option value="AVAILABLE">
                Available
              </option>

              <option value="LIMITED">
                Limited Availability
              </option>

              <option value="FULL">
                Fully Booked
              </option>
            </select>
          </section>

          {/* ACTIONS */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">

            <Link
              to="/owner/spaces"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

export default EditWorkspace;