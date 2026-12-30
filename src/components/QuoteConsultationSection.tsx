import { FormEvent, RefObject, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, Check, CheckCircle2 } from 'lucide-react';
import {
  ACCOUNTING_SERVICES,
  CONSULTATION_SLOTS,
  ONBOARDING_STAGES,
  PRACTICE_INFO,
  TRANSACTION_TIERS,
  TransactionTier,
} from '../data/accounting';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

export type InquiryMode = 'quote' | 'consultation';

interface QuoteConsultationSectionProps {
  nameInputRef: RefObject<HTMLInputElement | null>;
  inquiryMode: InquiryMode;
  onModeChange: (mode: InquiryMode) => void;
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
}

interface FormValues {
  fullName: string;
  email: string;
  businessName: string;
  phone: string;
  transactionTier: TransactionTier;
  consultationSlot: string;
  notes: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  businessName?: string;
  services?: string;
}

interface SubmittedReceipt extends FormValues {
  referenceId: string;
  mode: InquiryMode;
  services: string[];
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function QuoteConsultationSection({
  nameInputRef,
  inquiryMode,
  onModeChange,
  selectedServiceIds,
  onToggleService,
}: QuoteConsultationSectionProps) {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    businessName: '',
    phone: '',
    transactionTier: '250-1000',
    consultationSlot: CONSULTATION_SLOTS[0],
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const selectedServiceNames = ACCOUNTING_SERVICES.filter((service) =>
    selectedServiceIds.includes(service.id),
  ).map((service) => service.title);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your work email address.';
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address (for example, name@company.com).';
    }
    if (!values.businessName.trim()) {
      nextErrors.businessName = 'Please enter your business or entity name.';
    }
    if (selectedServiceIds.length === 0) {
      nextErrors.services = 'Select at least one accounting service for your request.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const sanitizedPayload = {
      mode: inquiryMode,
      fullName: values.fullName.trim().slice(0, 100),
      email: values.email.trim().slice(0, 160),
      businessName: values.businessName.trim().slice(0, 140),
      phone: values.phone.trim().slice(0, 30),
      transactionTier: values.transactionTier,
      consultationSlot:
        inquiryMode === 'consultation' ? values.consultationSlot.trim().slice(0, 60) : '',
      services: selectedServiceNames.slice(0, 7),
      notes: values.notes.trim().slice(0, 1500),
      status: 'new' as const,
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const path = 'quotes';
    try {
      const docRef = await addDoc(collection(db, path), sanitizedPayload);
      setReceipt({
        ...values,
        fullName: sanitizedPayload.fullName,
        email: sanitizedPayload.email,
        businessName: sanitizedPayload.businessName,
        phone: sanitizedPayload.phone,
        notes: sanitizedPayload.notes,
        referenceId: docRef.id.slice(0, 8).toUpperCase(),
        mode: inquiryMode,
        services: sanitizedPayload.services,
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        setSubmitError(
          `We could not save your request right now. Please try again or reach us directly at ${PRACTICE_INFO.email}.`,
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setSubmitError('');
    setValues({
      fullName: '',
      email: '',
      businessName: '',
      phone: '',
      transactionTier: '250-1000',
      consultationSlot: CONSULTATION_SLOTS[0],
      notes: '',
    });
    setErrors({});
  };

  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200/90 bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-slate-500">How We Work</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Simple onboarding and predictable monthly close.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              Whether you need recurring monthly books and GST filing or a one-time historical
              clean up, every engagement follows a fixed calendar with zero billing surprises.
            </p>

            <div className="mt-10 divide-y divide-slate-200 border-t border-slate-200">
              {ONBOARDING_STAGES.map((stage) => (
                <div key={stage.number} className="py-6">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {stage.number}
                    </span>
                    <span className="font-mono tabular-nums">{stage.timeframe}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-950">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {stage.description}
                  </p>
                  <p className="mt-3 text-xs font-medium text-slate-800">
                    Deliverable: {stage.outcome}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6 text-sm">
              <p className="text-xs font-semibold text-slate-900">Direct Practice Desk</p>
              <p className="mt-1.5 text-slate-600">
                <a
                  href={`mailto:${PRACTICE_INFO.email}`}
                  className="underline decoration-slate-300 underline-offset-4 hover:text-[#0F766E]"
                >
                  {PRACTICE_INFO.email}
                </a>
                <span aria-hidden="true" className="mx-2">·</span>
                <a
                  href={PRACTICE_INFO.phoneHref}
                  className="font-mono tabular-nums underline decoration-slate-300 underline-offset-4 hover:text-[#0F766E]"
                >
                  {PRACTICE_INFO.phone}
                </a>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {PRACTICE_INFO.hours} <span aria-hidden="true">·</span> Direct senior accountant
                response within 1 business day
              </p>
            </div>
          </div>

          <div id="quote" className="scroll-mt-24 lg:col-span-7">
            <div className="rounded-lg border border-slate-200/90 bg-[#F8F9FA] p-6 sm:p-8">
              {receipt ? (
                <div role="status" aria-live="polite" className="py-4">
                  <div className="flex items-center gap-2.5 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="text-sm font-semibold">
                      {receipt.mode === 'quote'
                        ? 'Quote Request Saved'
                        : 'Consultation Request Saved'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-950">
                    Thank you, {receipt.fullName}.
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Our {PRACTICE_INFO.brandName} accounting lead has received your request for{' '}
                    <span className="font-medium text-slate-900">{receipt.businessName}</span> and
                    will reply to{' '}
                    <span className="font-medium text-slate-900">{receipt.email}</span> within one
                    business day.
                  </p>

                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 text-sm">
                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                      <span className="text-slate-500">Reference ID</span>
                      <span className="font-mono font-medium text-slate-900 tabular-nums">
                        {receipt.referenceId}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                      <span className="text-slate-500">Request Type</span>
                      <span className="font-medium text-slate-900">
                        {receipt.mode === 'quote'
                          ? 'Tailored Service Quote'
                          : `Consultation Call (${receipt.consultationSlot})`}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                      <span className="text-slate-500">Monthly Volume</span>
                      <span className="font-mono text-slate-900 tabular-nums">
                        {
                          TRANSACTION_TIERS.find((t) => t.id === receipt.transactionTier)
                            ?.label
                        }
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500">
                        Selected Services ({receipt.services.length})
                      </span>
                      <span className="font-medium text-slate-900">
                        {receipt.services.join(' · ')}
                      </span>
                    </div>

                    {receipt.notes.trim() && (
                      <div className="flex flex-col gap-1">
                        <span className="text-slate-500">Additional Notes</span>
                        <span className="text-slate-800">{receipt.notes}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-8 inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-display text-2xl font-bold tracking-tight text-slate-950">
                        {inquiryMode === 'quote'
                          ? 'Request a Custom Quote'
                          : 'Book an Accounting Consultation'}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Confidential review · Fixed monthly or clean-up pricing
                      </p>
                    </div>

                    <div
                      role="group"
                      aria-label="Choose request type"
                      className="inline-flex w-fit items-center gap-1 rounded-lg border border-slate-200 bg-slate-200/60 p-1 shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => onModeChange('quote')}
                        aria-pressed={inquiryMode === 'quote'}
                        className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          inquiryMode === 'quote'
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        Request a Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => onModeChange('consultation')}
                        aria-pressed={inquiryMode === 'consultation'}
                        className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          inquiryMode === 'consultation'
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        Book Consultation
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        1. Select Services Needed
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {selectedServiceIds.length} of {ACCOUNTING_SERVICES.length} selected
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {ACCOUNTING_SERVICES.map((service) => {
                        const checked = selectedServiceIds.includes(service.id);
                        return (
                          <button
                            key={service.id}
                            type="button"
                            onClick={() => {
                              onToggleService(service.id);
                              if (errors.services) {
                                setErrors((prev) => ({ ...prev, services: undefined }));
                              }
                            }}
                            aria-pressed={checked}
                            className={`flex min-h-[44px] items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer ${
                              checked
                                ? 'border-[#0F766E] bg-[#F0FDFA] font-medium text-[#0F766E]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950'
                            }`}
                          >
                            <span className="truncate">{service.title}</span>
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                                checked
                                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {errors.services && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.services}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700">
                      2. Estimated Monthly Transactions
                    </span>
                    <div
                      role="group"
                      aria-label="Estimated monthly transaction volume"
                      className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
                    >
                      {TRANSACTION_TIERS.map((tier) => {
                        const active = values.transactionTier === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() =>
                              setValues((prev) => ({ ...prev, transactionTier: tier.id }))
                            }
                            aria-pressed={active}
                            className={`flex flex-col rounded-md border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] cursor-pointer ${
                              active
                                ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                                : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                            }`}
                          >
                            <span className="font-mono text-xs font-medium tabular-nums">
                              {tier.label}
                            </span>
                            <span className="mt-0.5 text-[11px] text-slate-500">
                              {tier.helper}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {inquiryMode === 'consultation' && (
                    <div>
                      <label
                        htmlFor="consultation-slot"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Preferred Call Window
                      </label>
                      <select
                        id="consultation-slot"
                        value={values.consultationSlot}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, consultationSlot: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                      >
                        {CONSULTATION_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="full-name" className="block text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="full-name"
                        type="text"
                        maxLength={100}
                        autoComplete="name"
                        value={values.fullName}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, fullName: e.target.value }));
                          if (errors.fullName) {
                            setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'full-name-error' : undefined}
                        placeholder="Rohan Mehta"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                      />
                      {errors.fullName && (
                        <p id="full-name-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="work-email" className="block text-xs font-semibold text-slate-700">
                        Work Email
                      </label>
                      <input
                        id="work-email"
                        type="email"
                        maxLength={160}
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'work-email-error' : undefined}
                        placeholder="rohan@business.com"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                      />
                      {errors.email && (
                        <p id="work-email-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="business-name" className="block text-xs font-semibold text-slate-700">
                        Business Name
                      </label>
                      <input
                        id="business-name"
                        type="text"
                        maxLength={140}
                        autoComplete="organization"
                        value={values.businessName}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, businessName: e.target.value }));
                          if (errors.businessName) {
                            setErrors((prev) => ({ ...prev, businessName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.businessName)}
                        aria-describedby={errors.businessName ? 'business-name-error' : undefined}
                        placeholder="Crestline Trading Pvt. Ltd."
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                      />
                      {errors.businessName && (
                        <p id="business-name-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.businessName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="phone-number" className="block text-xs font-semibold text-slate-700">
                        Phone Number <span className="font-normal text-slate-400">(Optional)</span>
                      </label>
                      <input
                        id="phone-number"
                        type="tel"
                        maxLength={30}
                        autoComplete="tel"
                        value={values.phone}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder="e.g. 9876543210"
                        className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="accounting-notes" className="block text-xs font-semibold text-slate-700">
                      Current Software &amp; Notes <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <textarea
                      id="accounting-notes"
                      rows={3}
                      maxLength={1500}
                      value={values.notes}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="Mention your accounting software (QuickBooks, Zoho Books, TallyPrime, Xero), backlog months if needing Books Clean Up, or upcoming filing deadlines."
                      className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-2 focus:outline-offset-0 focus:outline-[#0F766E]/20"
                    />
                  </div>

                  {submitError && (
                    <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                      Direct review by a senior accountant · Zero obligation
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0F766E] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting
                        ? 'Submitting...'
                        : inquiryMode === 'quote'
                          ? 'Submit Quote Request'
                          : 'Confirm Consultation Request'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
