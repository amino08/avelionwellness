import type { CheckoutCustomer } from "@/lib/checkout-customer";

export interface CheckoutCustomerFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export const EMPTY_CUSTOMER_VALUES: CheckoutCustomerFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
};

export function customerFromFormValues(
  values: CheckoutCustomerFormValues,
): CheckoutCustomer {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
    phone: values.phone.trim() || undefined,
    shippingAddress: {
      line1: values.line1.trim(),
      line2: values.line2.trim() || undefined,
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: values.postalCode.trim(),
      country: values.country.trim().toUpperCase() || "US",
    },
  };
}

interface CheckoutCustomerFormProps {
  values: CheckoutCustomerFormValues;
  onChange: (values: CheckoutCustomerFormValues) => void;
  requireShipping: boolean;
  fieldErrors?: Record<string, string>;
  disabled?: boolean;
}

export function CheckoutCustomerForm({
  values,
  onChange,
  requireShipping,
  fieldErrors = {},
  disabled = false,
}: CheckoutCustomerFormProps) {
  const setField = <K extends keyof CheckoutCustomerFormValues>(
    key: K,
    value: CheckoutCustomerFormValues[K],
  ) => {
    onChange({ ...values, [key]: value });
  };

  const errorFor = (field: string) => fieldErrors[field];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="First name"
          id="firstName"
          value={values.firstName}
          onChange={(v) => setField("firstName", v)}
          error={errorFor("firstName")}
          disabled={disabled}
          required
        />
        <Field
          label="Last name"
          id="lastName"
          value={values.lastName}
          onChange={(v) => setField("lastName", v)}
          error={errorFor("lastName")}
          disabled={disabled}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Email"
          id="email"
          type="email"
          value={values.email}
          onChange={(v) => setField("email", v)}
          error={errorFor("email")}
          disabled={disabled}
          required
        />
        <Field
          label="Phone (optional)"
          id="phone"
          type="tel"
          value={values.phone}
          onChange={(v) => setField("phone", v)}
          error={errorFor("phone")}
          disabled={disabled}
        />
      </div>

      {requireShipping && (
        <div className="space-y-4 border-t border-[var(--border-soft)] pt-6">
          <p className="type-subheading">Shipping Address</p>
          <Field
            label="Street address"
            id="line1"
            value={values.line1}
            onChange={(v) => setField("line1", v)}
            error={errorFor("shippingAddress.line1")}
            disabled={disabled}
            required
          />
          <Field
            label="Apartment, suite, etc. (optional)"
            id="line2"
            value={values.line2}
            onChange={(v) => setField("line2", v)}
            disabled={disabled}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              label="City"
              id="city"
              value={values.city}
              onChange={(v) => setField("city", v)}
              error={errorFor("shippingAddress.city")}
              disabled={disabled}
              required
            />
            <Field
              label="State"
              id="state"
              value={values.state}
              onChange={(v) => setField("state", v)}
              error={errorFor("shippingAddress.state")}
              disabled={disabled}
              required
            />
            <Field
              label="ZIP code"
              id="postalCode"
              value={values.postalCode}
              onChange={(v) => setField("postalCode", v)}
              error={errorFor("shippingAddress.postalCode")}
              disabled={disabled}
              required
            />
          </div>
          <p className="type-caption">United States shipping only at this time.</p>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  error,
  disabled,
  required,
  type = "text",
}: {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="type-caption font-medium text-navy">
        {label}
        {required && <span className="text-clinical"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        className="w-full rounded-[var(--radius-sm)] border border-[var(--border-soft)] bg-white px-4 py-3 type-body transition-colors focus:border-[var(--border-medium)] focus:outline-none disabled:opacity-60"
      />
      {error && <p className="type-caption text-clinical">{error}</p>}
    </div>
  );
}
