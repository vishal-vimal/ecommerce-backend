"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import { useAuth } from "@/components/AuthProvider";
import { createOrder, getCart } from "@/lib/api";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/lib/products";

const initialShippingAddress = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

const paymentMethods = [
  {
    id: "upi",
    label: "UPI",
    description: "Fast and familiar for Indian shoppers.",
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay when the order reaches you.",
  },
  {
    id: "card",
    label: "Card",
    description: "Proceed with debit or credit card later in the flow.",
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { token } = useAuth();
  const [cartData, setCartData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shippingAddress, setShippingAddress] = useState(initialShippingAddress);
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0].label);

  useEffect(() => {
    let isMounted = true;

    async function loadCheckoutPreview() {
      try {
        setIsLoading(true);
        setError("");
        const response = await getCart(token);

        if (isMounted) {
          setCartData(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to prepare checkout.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadCheckoutPreview();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  const items = cartData?.cart?.items || [];

  const total = useMemo(
    () =>
      items.reduce((sum, item) => {
        const price = Number(item.product?.price || 0);
        const quantity = Number(item.quantity || 0);
        return sum + price * quantity;
      }, 0),
    [items]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setShippingAddress((current) => ({
      ...current,
      [name]: value,
    }));
    setSubmitError("");
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    const missingField = Object.entries(shippingAddress).find(
      ([key, value]) => key !== "addressLine2" && !String(value).trim()
    );

    if (missingField) {
      setSubmitError("Please complete all required shipping details.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const order = await createOrder(
        {
          shippingAddress,
          paymentMethod,
        },
        token
      );

      router.push(`/checkout/success?orderId=${order._id}`);
    } catch (placeOrderError) {
      setSubmitError(placeOrderError.message || "Unable to place your order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedPageShell
      eyebrow="Checkout"
      title="Complete your order with a clean, premium flow."
      description="Shipping details, payment method, and order submission are now connected to your backend order API while keeping the existing white storefront style."
    >
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-28 rounded-full bg-secondary" />
            <div className="mt-6 h-[28rem] rounded-[24px] bg-secondary" />
          </div>
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-32 rounded-full bg-secondary" />
            <div className="mt-6 h-[28rem] rounded-[24px] bg-secondary" />
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-8 text-sm text-text-secondary">
          Your cart is empty, so checkout is waiting for products. Add items to the cart first.
        </div>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]"
        >
          <div className="space-y-6">
            <section className="market-card rounded-[32px] p-6 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Shipping Details
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">Full name</span>
                  <input
                    name="fullName"
                    value={shippingAddress.fullName}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="Customer name"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">Phone</span>
                  <input
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="+91 98765 43210"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-text-primary">Address line 1</span>
                  <input
                    name="addressLine1"
                    value={shippingAddress.addressLine1}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="Flat / House number, street"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-text-primary">Address line 2</span>
                  <input
                    name="addressLine2"
                    value={shippingAddress.addressLine2}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="Apartment, landmark, area"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">City</span>
                  <input
                    name="city"
                    value={shippingAddress.city}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="City"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">State</span>
                  <input
                    name="state"
                    value={shippingAddress.state}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="State"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">Postal code</span>
                  <input
                    name="postalCode"
                    value={shippingAddress.postalCode}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="Postal code"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text-primary">Country</span>
                  <input
                    name="country"
                    value={shippingAddress.country}
                    onChange={handleChange}
                    className="market-input mt-2 h-12 w-full px-4"
                    placeholder="Country"
                  />
                </label>
              </div>
            </section>

            <section className="market-card rounded-[32px] p-6 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Payment Method
              </p>
              <div className="mt-6 grid gap-3">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`rounded-[24px] border p-4 transition ${
                      paymentMethod === method.label
                        ? "border-gray-900 bg-white shadow-sm"
                        : "border-gray-200 bg-secondary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === method.label}
                        onChange={() => setPaymentMethod(method.label)}
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-semibold text-text-primary">
                          {method.label}
                        </p>
                        <p className="mt-1 text-sm text-text-secondary">
                          {method.description}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>

          <aside className="market-card rounded-[32px] p-6 sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
              Order Summary
            </p>
            <div className="mt-6 space-y-4">
              {items.map((item, index) => (
                <div
                  key={`${item.product?._id || index}`}
                  className="flex items-start gap-4 rounded-[24px] border border-gray-200 bg-secondary/50 p-4"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white">
                    <img
                      src={item.product?.image || FALLBACK_PRODUCT_IMAGE}
                      alt={item.product?.name || "Product image"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {item.product?.name || "Product"}
                    </p>
                    <p className="mt-1 text-sm text-text-secondary">
                      Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-text-primary">
                    {formatPrice(
                      Number(item.product?.price || 0) * Number(item.quantity || 0)
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between text-sm text-text-secondary">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-text-secondary">
                <span>Payment</span>
                <span>{paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between text-base font-semibold text-text-primary">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            {submitError ? (
              <div className="mt-6 rounded-[24px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="market-button mt-6 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Placing order...
                </>
              ) : (
                "Place order"
              )}
            </button>
          </aside>
        </form>
      )}
    </ProtectedPageShell>
  );
}
