import {FormEvent, useState} from 'react';
import {AlertCircle, CheckCircle2, Loader2} from 'lucide-react';
import {
  EnquirySubmissionResult,
  submitEnquiryPreview,
} from '../services/enquiryService';
import {
  BUSINESS_TYPES,
  EnquiryFormErrors,
  EnquiryFormValues,
  hasValidationErrors,
  INITIAL_ENQUIRY_VALUES,
  PreferredContactMethod,
  validateEnquiryForm,
} from '../utils/validation';

interface EnquiryFormProps {
  idPrefix: string;
  submitLabel?: string;
  onSubmitted?: (result: EnquirySubmissionResult) => void;
}

export function EnquiryForm({
  idPrefix,
  submitLabel = 'Submit Enquiry',
  onSubmitted,
}: EnquiryFormProps) {
  const [values, setValues] = useState<EnquiryFormValues>(INITIAL_ENQUIRY_VALUES);
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<EnquirySubmissionResult | null>(null);

  const handleFieldChange = (
    field: keyof EnquiryFormValues,
    value: string,
  ) => {
    setValues((prev) => ({...prev, [field]: value}));
    if (errors[field]) {
      setErrors((prev) => {
        const next = {...prev};
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateEnquiryForm(values);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      const fieldOrder: (keyof EnquiryFormValues)[] = [
        'fullName',
        'restaurantName',
        'mobileNumber',
        'email',
        'city',
        'businessType',
        'numberOfTables',
      ];
      const firstInvalid = fieldOrder.find((key) => Boolean(validationErrors[key]));
      if (firstInvalid) {
        const el = document.getElementById(`${idPrefix}-${firstInvalid}`);
        el?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitEnquiryPreview(values);
      setResult(response);
      onSubmitted?.(response);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to process your enquiry right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_ENQUIRY_VALUES);
    setErrors({});
    setSubmitError(null);
    setResult(null);
  };

  if (result) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[#0F4C45]/30 dark:border-[#83CBB8]/35 bg-[#F1F4EF] dark:bg-[#1B2D2A] p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="h-6 w-6 shrink-0 text-[#0F4C45] dark:text-[#83CBB8]"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-lg font-bold text-[#172322] dark:text-[#F4F3EC]">
              Enquiry Captured in Preview Mode
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#66736E] dark:text-[#AFBDB6]">
              {result.note}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] p-4 text-xs">
          <div>
            <dt className="text-[#66736E] dark:text-[#AFBDB6]">Preview Reference</dt>
            <dd className="mt-0.5 font-semibold text-[#172322] dark:text-[#F4F3EC] tabular-nums">
              {result.referenceCode}
            </dd>
          </div>
          <div>
            <dt className="text-[#66736E] dark:text-[#AFBDB6]">Restaurant</dt>
            <dd className="mt-0.5 font-semibold text-[#172322] dark:text-[#F4F3EC]">
              {result.payload.restaurantName} ({result.payload.city})
            </dd>
          </div>
          <div>
            <dt className="text-[#66736E] dark:text-[#AFBDB6]">Contact</dt>
            <dd className="mt-0.5 font-semibold text-[#172322] dark:text-[#F4F3EC]">
              {result.payload.fullName} · {result.payload.preferredContact}
            </dd>
          </div>
          <div>
            <dt className="text-[#66736E] dark:text-[#AFBDB6]">Business Type</dt>
            <dd className="mt-0.5 font-semibold text-[#172322] dark:text-[#F4F3EC]">
              {result.payload.businessType}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleReset}
          className="mt-5 inline-flex items-center justify-center rounded-lg border border-[#DDE4DE] dark:border-[#2A403B] bg-[#FFFFFF] dark:bg-[#142220] px-4 py-2 text-xs font-semibold text-[#172322] dark:text-[#F4F3EC] hover:bg-[#FAF7F0] dark:hover:bg-[#0D1716] transition-colors cursor-pointer"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const inputBase =
    'mt-1.5 w-full rounded-lg border bg-[#FFFFFF] dark:bg-[#0D1716] px-3.5 py-2.5 text-sm text-[#172322] dark:text-[#F4F3EC] placeholder:text-[#66736E]/70 dark:placeholder:text-[#AFBDB6]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F4C45]/30 dark:focus:ring-[#83CBB8]/30';
  const normalBorder =
    'border-[#DDE4DE] hover:border-[#0F4C45]/50 dark:border-[#2A403B] dark:hover:border-[#83CBB8]/50 focus:border-[#0F4C45] dark:focus:border-[#83CBB8]';
  const errorBorder =
    'border-red-600 dark:border-red-400 focus:border-red-600 dark:focus:border-red-400';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs text-red-800 dark:text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`${idPrefix}-fullName`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Full Name <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <input
            id={`${idPrefix}-fullName`}
            name="fullName"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            value={values.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            placeholder="e.g., Arjun Sharma"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${idPrefix}-fullName-err` : undefined}
            className={`${inputBase} ${errors.fullName ? errorBorder : normalBorder}`}
          />
          {errors.fullName && (
            <p
              id={`${idPrefix}-fullName-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-restaurantName`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Restaurant Name <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <input
            id={`${idPrefix}-restaurantName`}
            name="restaurantName"
            type="text"
            maxLength={120}
            required
            value={values.restaurantName}
            onChange={(e) => handleFieldChange('restaurantName', e.target.value)}
            placeholder="e.g., Courtyard Spice"
            aria-invalid={Boolean(errors.restaurantName)}
            aria-describedby={
              errors.restaurantName ? `${idPrefix}-restaurantName-err` : undefined
            }
            className={`${inputBase} ${errors.restaurantName ? errorBorder : normalBorder}`}
          />
          {errors.restaurantName && (
            <p
              id={`${idPrefix}-restaurantName-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.restaurantName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-mobileNumber`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Mobile Number <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <input
            id={`${idPrefix}-mobileNumber`}
            name="mobileNumber"
            type="tel"
            autoComplete="tel"
            maxLength={24}
            required
            value={values.mobileNumber}
            onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
            placeholder="+91 98XXXXXXXX"
            aria-invalid={Boolean(errors.mobileNumber)}
            aria-describedby={
              errors.mobileNumber ? `${idPrefix}-mobileNumber-err` : undefined
            }
            className={`${inputBase} ${errors.mobileNumber ? errorBorder : normalBorder}`}
          />
          {errors.mobileNumber && (
            <p
              id={`${idPrefix}-mobileNumber-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.mobileNumber}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Email Address <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={values.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            placeholder="owner@restaurant.in"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
            className={`${inputBase} ${errors.email ? errorBorder : normalBorder}`}
          />
          {errors.email && (
            <p
              id={`${idPrefix}-email-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-city`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            City <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <input
            id={`${idPrefix}-city`}
            name="city"
            type="text"
            autoComplete="address-level2"
            maxLength={80}
            required
            value={values.city}
            onChange={(e) => handleFieldChange('city', e.target.value)}
            placeholder="e.g., Bengaluru, Mumbai, Jaipur"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? `${idPrefix}-city-err` : undefined}
            className={`${inputBase} ${errors.city ? errorBorder : normalBorder}`}
          />
          {errors.city && (
            <p
              id={`${idPrefix}-city-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.city}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-businessType`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Business Type <span className="text-[#C86416] dark:text-[#FFB45E]">*</span>
          </label>
          <select
            id={`${idPrefix}-businessType`}
            name="businessType"
            required
            value={values.businessType}
            onChange={(e) => handleFieldChange('businessType', e.target.value)}
            aria-invalid={Boolean(errors.businessType)}
            aria-describedby={
              errors.businessType ? `${idPrefix}-businessType-err` : undefined
            }
            className={`${inputBase} ${errors.businessType ? errorBorder : normalBorder}`}
          >
            <option value="">Select business type</option>
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.businessType && (
            <p
              id={`${idPrefix}-businessType-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.businessType}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-numberOfTables`}
            className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
          >
            Number of Tables{' '}
            <span className="font-normal text-[#66736E] dark:text-[#AFBDB6]">
              (Optional)
            </span>
          </label>
          <input
            id={`${idPrefix}-numberOfTables`}
            name="numberOfTables"
            type="number"
            min={1}
            max={2000}
            value={values.numberOfTables}
            onChange={(e) => handleFieldChange('numberOfTables', e.target.value)}
            placeholder="e.g., 18"
            aria-invalid={Boolean(errors.numberOfTables)}
            aria-describedby={
              errors.numberOfTables ? `${idPrefix}-numberOfTables-err` : undefined
            }
            className={`${inputBase} tabular-nums ${
              errors.numberOfTables ? errorBorder : normalBorder
            }`}
          />
          {errors.numberOfTables && (
            <p
              id={`${idPrefix}-numberOfTables-err`}
              className="mt-1 text-xs text-red-700 dark:text-red-300"
            >
              {errors.numberOfTables}
            </p>
          )}
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]">
            Preferred Contact Method
          </span>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {(['Call', 'WhatsApp', 'Email'] as PreferredContactMethod[]).map(
              (method) => {
                const selected = values.preferredContact === method;
                return (
                  <button
                    key={method}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleFieldChange('preferredContact', method)}
                    className={`rounded-lg border py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#0F4C45] bg-[#0F4C45] text-[#FAF7F0] dark:border-[#83CBB8] dark:bg-[#83CBB8] dark:text-[#0D1716]'
                        : 'border-[#DDE4DE] bg-[#FFFFFF] text-[#172322] hover:bg-[#F1F4EF] dark:border-[#2A403B] dark:bg-[#0D1716] dark:text-[#F4F3EC] dark:hover:bg-[#1B2D2A]'
                    }`}
                  >
                    {method}
                  </button>
                );
              },
            )}
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-message`}
          className="block text-xs font-semibold text-[#172322] dark:text-[#F4F3EC]"
        >
          Message / Requirements
        </label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={3}
          maxLength={1000}
          value={values.message}
          onChange={(e) => handleFieldChange('message', e.target.value)}
          placeholder="Tell us about your current workflows (QR ordering, kitchen display, POS billing, table management)..."
          className={`${inputBase} ${normalBorder}`}
        />
      </div>

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[11px] leading-snug text-[#66736E] dark:text-[#AFBDB6]">
          Preview form: details are validated locally until backend delivery is
          connected.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E8893A] hover:bg-[#d87b2d] disabled:opacity-60 text-[#172322] dark:bg-[#FFB45E] dark:hover:bg-[#f2a449] dark:text-[#0D1716] px-6 py-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Preparing Enquiry...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
