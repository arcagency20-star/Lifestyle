const SANDBOX_API = "https://sandbox.safaricom.co.ke";

export function getMpesaConfig() {
  const consumerKey = process.env.MPESA_CONSUMER_KEY?.trim();
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET?.trim();
  const passkey = process.env.MPESA_PASSKEY?.trim();
  const shortcode = process.env.MPESA_SHORTCODE?.trim() || "174379";
  const callbackBase = process.env.MPESA_CALLBACK_URL?.trim() || "https://lifestyle-ujwj.onrender.com/api/payments/mpesa/callback";
  const callbackToken = process.env.MPESA_CALLBACK_TOKEN?.trim();
  if (!consumerKey || !consumerSecret || !passkey) throw new Error("M-Pesa sandbox credentials are not configured.");
  if (!callbackToken || callbackToken.length < 32) throw new Error("M-Pesa callback token must be at least 32 characters.");
  const callbackUrl = new URL(callbackBase);
  if (callbackUrl.protocol !== "https:") throw new Error("The M-Pesa callback URL must use HTTPS.");
  callbackUrl.searchParams.set("token", callbackToken);
  return { consumerKey, consumerSecret, passkey, shortcode, callbackUrl: callbackUrl.toString() };
}

export async function getMpesaAccessToken(consumerKey: string, consumerSecret: string) {
  const authorization = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  const response = await fetch(`${SANDBOX_API}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${authorization}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const data: unknown = await response.json();
  if (!response.ok || !data || typeof data !== "object" || typeof (data as { access_token?: unknown }).access_token !== "string") {
    throw new Error("Could not authenticate with the M-Pesa sandbox.");
  }
  return (data as { access_token: string }).access_token;
}

export function getNairobiTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}${values.month}${values.day}${values.hour}${values.minute}${values.second}`;
}

export async function requestStkPush(input: {
  token: string;
  shortcode: string;
  passkey: string;
  callbackUrl: string;
  phone: string;
  amountKes: number;
}) {
  const timestamp = getNairobiTimestamp();
  const password = Buffer.from(`${input.shortcode}${input.passkey}${timestamp}`).toString("base64");
  const response = await fetch(`${SANDBOX_API}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: { Authorization: `Bearer ${input.token}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      BusinessShortCode: input.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: input.amountKes,
      PartyA: input.phone,
      PartyB: input.shortcode,
      PhoneNumber: input.phone,
      CallBackURL: input.callbackUrl,
      AccountReference: "WELLNEST",
      TransactionDesc: "Wellnest monthly plan",
    }),
  });
  const data: unknown = await response.json();
  if (!response.ok || !data || typeof data !== "object") throw new Error("The M-Pesa sandbox did not accept the payment request.");
  const result = data as { ResponseCode?: unknown; CheckoutRequestID?: unknown; MerchantRequestID?: unknown; ResponseDescription?: unknown; CustomerMessage?: unknown };
  if (result.ResponseCode !== "0" || typeof result.CheckoutRequestID !== "string" || typeof result.MerchantRequestID !== "string") {
    throw new Error(typeof result.ResponseDescription === "string" ? result.ResponseDescription : "The M-Pesa sandbox did not accept the payment request.");
  }
  return {
    checkoutRequestId: result.CheckoutRequestID,
    merchantRequestId: result.MerchantRequestID,
    message: typeof result.CustomerMessage === "string" ? result.CustomerMessage : "Check your phone to complete the M-Pesa sandbox payment.",
  };
}

export function normalizeKenyanPhone(value: string) {
  let phone = value.replace(/[\s()-]/g, "");
  if (phone.startsWith("+")) phone = phone.slice(1);
  if (/^0[17]\d{8}$/.test(phone)) phone = `254${phone.slice(1)}`;
  if (/^[17]\d{8}$/.test(phone)) phone = `254${phone}`;
  return /^254[17]\d{8}$/.test(phone) ? phone : null;
}

export function hasValidCallbackToken(supplied: string | null, expected: string | undefined) {
  if (!supplied || !expected || supplied.length !== expected.length) return false;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index++) mismatch |= supplied.charCodeAt(index) ^ expected.charCodeAt(index);
  return mismatch === 0;
}
