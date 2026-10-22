import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Plus, Trash2, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const MAX_PHOTOS = 8;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function WorkspaceImageUploader({ images = [], onChange, disabled = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState("");

  const removeImage = (index) => {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  };

  const uploadFiles = async (fileList) => {
    const selected = Array.from(fileList || []);
    if (!selected.length) return;

    const remaining = MAX_PHOTOS - images.length;
    if (remaining < 1) {
      toast.error(`You can add up to ${MAX_PHOTOS} photos per workspace.`);
      return;
    }

    const accepted = [];
    for (const file of selected.slice(0, remaining)) {
      if (!ACCEPTED_TYPES.has(file.type)) {
        toast.error(`${file.name}: use a JPG, PNG or WebP image.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: each image must be 5 MB or smaller.`);
        continue;
      }
      accepted.push(file);
    }

    if (selected.length > remaining) {
      toast.error(`Only ${remaining} more photo${remaining === 1 ? "" : "s"} can be added.`);
    }
    if (!accepted.length) return;

    setUploading(true);
    const uploadedUrls = [];
    try {
      for (let index = 0; index < accepted.length; index += 1) {
        const file = accepted[index];
        setProgress(`Uploading ${index + 1} of ${accepted.length}: ${file.name}`);

        const { data: signedUpload } = await api.post("/workspaces/uploads/signature");
        if (!signedUpload?.uploadUrl || !signedUpload?.fields) {
          throw new Error("The photo upload service returned an incomplete response.");
        }

        const body = new FormData();
        body.append("file", file);
        for (const [key, value] of Object.entries(signedUpload.fields)) {
          body.append(key, String(value));
        }

        const response = await fetch(signedUpload.uploadUrl, { method: "POST", body });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result?.error?.message || "Cloud image upload failed. Check the image and try again.");
        }

        const expectedPrefix = `https://res.cloudinary.com/${signedUpload.cloudName}/image/upload/`;
        if (typeof result.secure_url !== "string" || !result.secure_url.startsWith(expectedPrefix)) {
          throw new Error("The image service returned an invalid photo URL.");
        }
        uploadedUrls.push(result.secure_url);
      }

      if (uploadedUrls.length) {
        onChange([...images, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} photo${uploadedUrls.length === 1 ? "" : "s"} uploaded.`);
      }
    } catch (error) {
      console.error("Workspace photo upload error:", error);
      if (uploadedUrls.length) {
        onChange([...images, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} photo${uploadedUrls.length === 1 ? "" : "s"} uploaded.`);
      }
      toast.error(error.response?.data?.message || error.message || "Unable to upload workspace photos.");
    } finally {
      setUploading(false);
      setProgress("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (!disabled && !uploading) uploadFiles(event.dataTransfer.files);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby="workspace-photos-title">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-violet-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100"><ImagePlus size={21} /></span>
          <div><h2 id="workspace-photos-title" className="text-base font-bold text-slate-950">Workspace photos</h2><p className="mt-1 text-sm text-slate-600">Show people what working here feels like.</p></div>
        </div>
        <span className="w-fit rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">{images.length} / {MAX_PHOTOS} photos</span>
      </div>

      <div className="p-5 sm:p-6">
        {images.length > 0 && <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => <div key={`${image}-${index}`} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
            <img src={image} alt={`Workspace photo ${index + 1}`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
            <span className="absolute left-2 top-2 rounded-md bg-slate-950/75 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">Photo {index + 1}</span>
            {!disabled && <button type="button" onClick={() => removeImage(index)} aria-label={`Remove photo ${index + 1}`} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-rose-600 opacity-100 shadow-sm transition hover:bg-rose-600 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"><Trash2 size={15} /></button>}
          </div>)}
        </div>}

        {!disabled && images.length < MAX_PHOTOS && <div onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false); }} onDrop={handleDrop} className={`rounded-xl border-2 border-dashed px-4 py-7 text-center transition sm:py-9 ${isDragging ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50/80 hover:border-blue-300 hover:bg-blue-50/40"}`}>
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm ring-1 ring-slate-200">{uploading ? <LoaderCircle size={22} className="animate-spin" /> : <UploadCloud size={22} />}</span>
          <p className="mt-3 text-sm font-semibold text-slate-900">{uploading ? progress : "Drop workspace photos here"}</p>
          <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP · up to 5 MB each · maximum {MAX_PHOTOS} photos</p>
          <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled || uploading} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"><Plus size={16} /> {uploading ? "Uploading photos…" : "Choose photos"}</button>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(event) => uploadFiles(event.target.files)} disabled={disabled || uploading} aria-label="Choose workspace photos" />
        </div>}

        {images.length === 0 && !uploading && <p className="mt-4 flex items-center justify-center gap-2 text-xs leading-5 text-slate-500"><ImagePlus size={14} className="shrink-0" /> Add real photos to help customers understand your space.</p>}
        {disabled && images.length === 0 && <p className="text-sm text-slate-500">No workspace photos yet.</p>}
        {images.length >= MAX_PHOTOS && <p className="mt-3 text-xs text-slate-500">You’ve reached the {MAX_PHOTOS}-photo limit. Remove a photo before adding another.</p>}
      </div>
    </section>
  );
}

export default WorkspaceImageUploader;
