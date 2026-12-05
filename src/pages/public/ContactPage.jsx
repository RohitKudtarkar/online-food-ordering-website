import { useState } from 'react';
import {
  Sparkles,
  Send,
  CheckCircle2,
  MessageSquare,
  User,
  Mail,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

// Crisp, deep-focus, people-free artisanal cafe counter & pastry display photo
const CONTACT_BG_IMAGE =
  'https://images.unsplash.com/photo-1759593914906-4ea0b1261ba4?auto=format&fit=crop&w=1920&q=85';

const MAX_MESSAGE_LENGTH = 500;

const INITIAL_FORM = {
  name: '',
  email: '',
  topic: '',
  message: '',
};

const TOPICS = [
  'Order & Delivery Support',
  'Catering & Group Orders',
  'Partner Kitchen Inquiry',
  'General Feedback',
];

function validateFullName(rawName) {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return 'Please enter your full name (first name and second name).';
  }

  const parts = trimmed.split(' ').filter(Boolean);
  if (parts.length < 2) {
    return 'Please enter both your first name and second name (at least 2 characters each).';
  }

  const firstName = parts[0];
  const secondName = parts.slice(1).join(' ');

  if (firstName.length < 2) {
    return 'First name must be at least 2 characters long.';
  }

  if (secondName.replace(/\s+/g, '').length < 2) {
    return 'Second name must be at least 2 characters long.';
  }

  const namePattern = /^[\p{L}]+(?:['.-][\p{L}]+)*(?:\s+[\p{L}]+(?:['.-][\p{L}]+)*)+$/u;
  if (!namePattern.test(trimmed)) {
    return 'Please enter a valid first and second name using letters only.';
  }

  return '';
}

function validateEmail(rawEmail) {
  const trimmed = rawEmail.trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return 'Please enter a valid email address (for example, name@example.com).';
  }
  return '';
}

function validateTopic(topic) {
  if (!topic || !TOPICS.includes(topic)) {
    return 'Please select a topic above.';
  }
  return '';
}

function validateMessage(rawMessage) {
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return 'Please enter your message.';
  }
  if (trimmed.length < 10) {
    return 'Message must be at least 10 characters long.';
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
  }
  return '';
}

export default function ContactPage() {
  const { addToast } = useToast();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validateAll = (values = formData) => {
    const nextErrors = {
      name: validateFullName(values.name),
      email: validateEmail(values.email),
      topic: validateTopic(values.topic),
      message: validateMessage(values.message),
    };

    Object.keys(nextErrors).forEach((key) => {
      if (!nextErrors[key]) delete nextErrors[key];
    });

    return nextErrors;
  };

  const getFieldError = (field, values = formData) => {
    if (field === 'name') return validateFullName(values.name);
    if (field === 'email') return validateEmail(values.email);
    if (field === 'topic') return validateTopic(values.topic);
    if (field === 'message') return validateMessage(values.message);
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'message' ? value.slice(0, MAX_MESSAGE_LENGTH) : value;
    const updated = { ...formData, [name]: nextValue };
    setFormData(updated);

    if (touched[name] || errors[name]) {
      const errMsg = getFieldError(name, updated);
      setErrors((prev) => {
        const copy = { ...prev };
        if (errMsg) copy[name] = errMsg;
        else delete copy[name];
        return copy;
      });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errMsg = getFieldError(name, formData);
    setErrors((prev) => {
      const copy = { ...prev };
      if (errMsg) copy[name] = errMsg;
      else delete copy[name];
      return copy;
    });
  };

  const handleTopicSelect = (selectedTopic) => {
    const nextTopic = formData.topic === selectedTopic ? '' : selectedTopic;
    const updated = { ...formData, topic: nextTopic };
    setFormData(updated);
    setTouched((prev) => ({ ...prev, topic: true }));

    const errMsg = validateTopic(nextTopic);
    setErrors((prev) => {
      const copy = { ...prev };
      if (errMsg) copy.topic = errMsg;
      else delete copy.topic;
      return copy;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, topic: true, message: true });

    const validationErrors = validateAll(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstError = Object.values(validationErrors)[0];
      addToast(firstError, 'error', {
        title: 'Please Check Form Fields',
        duration: 3200,
      });
      return;
    }

    setSubmitted(true);
    addToast(
      'Your message has been sent successfully. Note: This is a demo preview, so no actual message was sent.',
      'success',
      {
        title: 'Message Sent (Demo)',
        duration: 3600,
      }
    );
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSubmitted(false);
  };

  const messageCount = formData.message.length;
  const nearLimit = messageCount >= MAX_MESSAGE_LENGTH - 50;

  return (
    <div className="relative min-h-screen w-full">
      <style>{`
        @keyframes contactRiseUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-contact-rise {
          animation: contactRiseUp 0.68s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .contact-white-panel {
          background-color: #FFFFFF;
        }
        .dark .contact-white-panel {
          background-color: #1F1A17;
        }
      `}</style>

      {/* Sharp Full-Viewport People-Free Artisanal Cafe Counter Background Image */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={CONTACT_BG_IMAGE}
          alt="Warm artisanal cafe interior with pastry display, wooden counter, and pendant lights with no people"
          className="w-full h-full object-cover object-center"
        />
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(23, 18, 15, 0.74) 0%, rgba(23, 18, 15, 0.66) 45%, rgba(23, 18, 15, 0.86) 100%)',
          }}
          className="absolute inset-0"
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-8">
        {/* Page Header */}
        <div className="animate-contact-rise space-y-2.5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/25 hover:border-amber-300/50 text-amber-200 text-xs font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/35 transition-all duration-300 cursor-default select-none">
            <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
            <span>Direct Message • Quick Response</span>
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[44px] text-white tracking-tight leading-[1.12] drop-shadow-xs">
            Get in Touch
          </h1>

          <p className="text-sm sm:text-base text-stone-200/90 max-w-2xl leading-relaxed">
            Have a question about an order, catering request, or custom inquiry? Send a note below.
          </p>
        </div>

        {/* Strong Solid White Form Card with Lift, Hover & Shadow */}
        <div
          style={{ animationDelay: '90ms' }}
          className="animate-contact-rise contact-white-panel rounded-3xl border border-[#EAD7C4] dark:border-brand-darkBorder p-6 sm:p-8 lg:p-10 shadow-[0_20px_48px_rgba(0,0,0,0.28)] hover:border-brand-orange/65 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_rgba(0,0,0,0.38)] transition-all duration-300"
        >
          {submitted ? (
            <div className="py-8 text-center space-y-4 max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF3E6] dark:bg-brand-orange/15 border border-brand-orange/25 text-brand-orange flex items-center justify-center mx-auto shadow-md hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="font-display font-extrabold text-2xl text-brand-charcoal dark:text-white">
                Note Received
              </h2>
              <p className="text-sm text-[#6E6259] dark:text-[#B8ADA3] leading-relaxed">
                Thanks for reaching out,{' '}
                <span className="font-bold text-brand-charcoal dark:text-white">
                  {formData.name.trim()}
                </span>
                . Your message regarding{' '}
                <span className="font-bold text-brand-orange">{formData.topic}</span> has been
                recorded.{' '}
                <span className="block mt-1 text-xs text-[#8B7D73] dark:text-[#9E9389]">
                  (This is an interactive demo—no actual message was transmitted.)
                </span>
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 transition-all duration-300 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Another Note</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl bg-[#FFFDF9] dark:bg-brand-darkBg/60 border border-[#EFE0D0] dark:border-brand-darkBorder p-5 sm:p-6 shadow-[0_10px_28px_rgba(28,24,21,0.06)] hover:border-brand-orange/45 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(28,24,21,0.14)] transition-all duration-300 space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name (First Name >= 2 chars & Second Name >= 2 chars) */}
                <div className="space-y-1.5 rounded-2xl p-2 -m-2 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(28,24,21,0.06)] transition-all duration-300">
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal dark:text-stone-200"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <User
                      className={`w-4 h-4 transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${
                        errors.name
                          ? 'text-red-500'
                          : 'text-[#8B7D73] group-focus-within:text-brand-orange'
                      }`}
                    />
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className={`w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-brand-darkBg border text-sm text-brand-charcoal dark:text-white placeholder-[#8B7D73] transition-all duration-300 focus:outline-none ${
                        errors.name
                          ? 'border-red-500 ring-2 ring-red-500/20 shadow-[0_8px_20px_rgba(239,68,68,0.16)] hover:border-red-600 hover:shadow-[0_12px_24px_rgba(239,68,68,0.22)]'
                          : 'border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg'
                      }`}
                    />
                  </div>
                  {errors.name ? (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 pt-0.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      <span>{errors.name}</span>
                    </p>
                  ) : (
                    <p className="text-[11px] text-[#7D7067] dark:text-[#A99E94]">
                      Enter first name (2+ letters) and second name (2+ letters).
                    </p>
                  )}
                </div>

                {/* Email Address */}
                <div className="space-y-1.5 rounded-2xl p-2 -m-2 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(28,24,21,0.06)] transition-all duration-300">
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal dark:text-stone-200"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <Mail
                      className={`w-4 h-4 transition-colors absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none ${
                        errors.email
                          ? 'text-red-500'
                          : 'text-[#8B7D73] group-focus-within:text-brand-orange'
                      }`}
                    />
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Enter your email address"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className={`w-full pl-11 pr-4 py-2.5 rounded-2xl bg-white dark:bg-brand-darkBg border text-sm text-brand-charcoal dark:text-white placeholder-[#8B7D73] transition-all duration-300 focus:outline-none ${
                        errors.email
                          ? 'border-red-500 ring-2 ring-red-500/20 shadow-[0_8px_20px_rgba(239,68,68,0.16)] hover:border-red-600 hover:shadow-[0_12px_24px_rgba(239,68,68,0.22)]'
                          : 'border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 pt-0.5"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Topic Selector Pills */}
              <div className="space-y-2 rounded-2xl p-2 -m-2 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(28,24,21,0.06)] transition-all duration-300">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-charcoal dark:text-stone-200">
                  <FileText className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Select Topic <span className="text-red-500">*</span></span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => {
                    const active = formData.topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleTopicSelect(item)}
                        className={`px-4 py-2 rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
                          active
                            ? 'bg-brand-orange text-white border-brand-orange shadow-md shadow-brand-orange/30 hover:shadow-lg hover:shadow-brand-orange/40'
                            : errors.topic
                            ? 'bg-white dark:bg-brand-darkBg text-[#5E524A] dark:text-[#C5B9AE] border-red-400 shadow-xs hover:border-red-500 hover:text-red-600 hover:shadow-md'
                            : 'bg-white dark:bg-brand-darkBg text-[#5E524A] dark:text-[#C5B9AE] border-[#EAD7C4] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:text-brand-orange hover:shadow-md'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
                {errors.topic && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 pt-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    <span>{errors.topic}</span>
                  </p>
                )}
              </div>

              {/* Message Body with Live Character Counter Below */}
              <div className="space-y-1.5 rounded-2xl p-2 -m-2 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(28,24,21,0.06)] transition-all duration-300">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-bold uppercase tracking-wider text-brand-charcoal dark:text-stone-200"
                >
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={formData.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Write your message here (10–500 characters)..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={`w-full p-4 rounded-2xl bg-white dark:bg-brand-darkBg border text-sm text-brand-charcoal dark:text-white placeholder-[#8B7D73] transition-all duration-300 resize-y focus:outline-none ${
                    errors.message
                      ? 'border-red-500 ring-2 ring-red-500/20 shadow-[0_8px_20px_rgba(239,68,68,0.16)] hover:border-red-600 hover:shadow-[0_12px_24px_rgba(239,68,68,0.22)]'
                      : 'border-[#E5D3C1] dark:border-brand-darkBorder shadow-xs hover:border-brand-orange/65 hover:-translate-y-0.5 hover:shadow-md focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/25 focus:shadow-lg'
                  }`}
                />
                <div className="flex items-start justify-between gap-3 pt-0.5">
                  <div className="flex-1">
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 transition-colors ${
                      messageCount >= MAX_MESSAGE_LENGTH
                        ? 'text-red-600 dark:text-red-400'
                        : nearLimit
                        ? 'text-brand-orange'
                        : 'text-[#7D7067] dark:text-[#A99E94]'
                    }`}
                  >
                    {messageCount} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
              </div>

              {/* Submit Row */}
              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  className="group inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-brand-orange hover:bg-brand-orangeHover shadow-md shadow-brand-orange/30 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-orange/40 active:scale-95 transition-all duration-300 cursor-pointer"
                >
                  <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}