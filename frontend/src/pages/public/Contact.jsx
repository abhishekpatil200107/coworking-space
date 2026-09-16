import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "react-hot-toast";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    // Temporary frontend-only submission.
    // We will connect this form to the backend later.
    setTimeout(() => {
      toast.success("Your message has been sent successfully!");

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      setIsSubmitting(false);
    }, 1000);
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email Us",
      value: "hello@smartspace.com",
      description: "Send us an email anytime",
    },
    {
      icon: Phone,
      title: "Call Us",
      value: "+91 98765 43210",
      description: "Mon - Sat, 9:00 AM - 6:00 PM",
    },
    {
      icon: MapPin,
      title: "Our Office",
      value: "Pune, Maharashtra",
      description: "Serving workspace communities",
    },
    {
      icon: Clock3,
      title: "Working Hours",
      value: "9:00 AM - 6:00 PM",
      description: "Monday to Saturday",
    },
  ];

  const faqs = [
    {
      question: "How can I find a workspace?",
      answer:
        "Visit the Explore Spaces page and use filters such as location, team size, workspace type, budget, and amenities.",
    },
    {
      question: "Can I contact a workspace owner?",
      answer:
        "Yes. You can send an inquiry from the workspace details page and communicate your requirements with the space manager.",
    },
    {
      question: "Can I book a workspace online?",
      answer:
        "Yes. Once booking functionality is connected to the backend, users will be able to submit and manage booking requests directly from SmartSpace.",
    },
    {
      question: "Can workspace owners list their spaces?",
      answer:
        "Yes. Space owners will have a dedicated dashboard where they can manage workspaces, amenities, pricing, availability, and booking requests.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* =================================================
          HERO
      ================================================= */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
              <MessageSquare size={16} />
              Get in Touch
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              We would love to{" "}
              <span className="text-blue-600">hear from you.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Have a question about SmartSpace, need help finding a workspace,
              or want to list your space? Our team is here to help.
            </p>

          </div>
        </div>
      </section>

      {/* =================================================
          CONTACT INFORMATION
      ================================================= */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-base font-bold text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-2 break-words text-sm font-semibold text-slate-700">
                    {item.value}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* =================================================
          CONTACT FORM + OFFICE INFO
      ================================================= */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">

          {/* =================================================
              CONTACT FORM
          ================================================= */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
                Send a Message
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                How can we help?
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600">
                Fill out the form below and our team will get back to you as
                soon as possible.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Name + Email */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

              </div>

              {/* Phone + Subject */}
              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Phone Number
                    <span className="ml-1 text-xs font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Subject
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    required
                  />
                </div>

              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Message
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us how we can help you..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition duration-200 hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  "Sending..."
                ) : (
                  <>
                    Send Message

                    <Send
                      size={17}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>

            </form>
          </div>

          {/* =================================================
              OFFICE / SUPPORT CARD
          ================================================= */}
          <div className="space-y-6">

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

              <div className="relative h-64">
                <img
                  src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=80"
                  alt="SmartSpace modern office"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-slate-900/20" />

                <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Building2 size={18} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-400">
                      SmartSpace
                    </p>

                    <p className="text-sm font-bold text-slate-900">
                      Pune, Maharashtra
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-7">

                <h2 className="text-xl font-bold text-slate-900">
                  Let's build a smarter workspace experience.
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Whether you are looking for a desk, a private cabin, or a
                  workspace for your growing team, SmartSpace is here to make
                  the process easier.
                </p>

                <div className="mt-6 space-y-3">

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Mail
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    hello@smartspace.com
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    +91 98765 43210
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <MapPin
                      size={17}
                      className="shrink-0 text-blue-600"
                    />
                    Pune, Maharashtra, India
                  </div>

                </div>

              </div>
            </div>

            {/* Quick Support */}
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <CheckCircle2 size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Need quick assistance?
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Explore our available workspaces first. You may find the
                    answer you are looking for without waiting for a response.
                  </p>

                  <Link
                    to="/spaces"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700"
                  >
                    Explore Spaces

                    <ArrowRight size={16} />
                  </Link>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =================================================
          FAQ
      ================================================= */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Frequently Asked Questions
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Common questions about SmartSpace.
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Here are some quick answers to help you understand the platform.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  {faq.question}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =================================================
          FINAL CTA
      ================================================= */}
      <section className="bg-slate-900 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
            <Building2 size={25} />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
            Your ideal workspace is waiting.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400">
            Start exploring workspaces that match your team, budget,
            location, and working style.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">

            <Link
              to="/spaces"
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition duration-200 hover:bg-blue-700 sm:w-auto"
            >
              Explore Spaces

              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>

            <Link
              to="/register"
              className="w-full rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-bold text-white transition duration-200 hover:bg-slate-800 sm:w-auto"
            >
              Create Account
            </Link>

          </div>

        </div>
      </section>

    </div>
  );
}

export default Contact;

