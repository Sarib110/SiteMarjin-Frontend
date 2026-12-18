/**
 * Paddle.js, which shows Paddle's card checkout over the page. It is loaded only when a page needs it, and
 * initialised once with the public client-side token the API hands out.
 */

const PADDLE_JS = "https://cdn.paddle.com/paddle/v2/paddle.js";

interface PaddleEvent {
  name?: string;
  data?: { transaction_id?: string };
}

interface PaddleJs {
  Environment: { set(environment: string): void };
  Initialize(options: { token: string; eventCallback?: (event: PaddleEvent) => void }): void;
  Checkout: {
    close(): void;
    open(options: {
      transactionId: string;
      customer?: { email: string };
      settings?: { displayMode?: "overlay"; theme?: "light" | "dark"; locale?: string; allowLogout?: boolean };
    }): void;
  };
}

declare global {
  interface Window {
    Paddle?: PaddleJs;
  }
}

export interface CheckoutHandlers {
  onCompleted?: (transactionId: string | undefined) => void;
  onClosed?: () => void;
}

let loading: Promise<PaddleJs> | null = null;
let initialisedWith: string | null = null;
let handlers: CheckoutHandlers = {};

function loadScript(): Promise<PaddleJs> {
  if (window.Paddle) return Promise.resolve(window.Paddle);
  loading ??= new Promise<PaddleJs>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PADDLE_JS;
    script.async = true;
    script.onload = () => (window.Paddle ? resolve(window.Paddle) : reject(new Error("Paddle.js did not load")));
    script.onerror = () => {
      loading = null;
      reject(new Error("The secure checkout could not be loaded. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Load and initialise Paddle.js; on a page opened with `?_ptxn=…` it also opens that checkout by itself. */
export async function preparePaddle(token: string, environment: string): Promise<PaddleJs> {
  const paddle = await loadScript();
  if (initialisedWith !== token) {
    if (environment === "sandbox") paddle.Environment.set("sandbox");
    paddle.Initialize({
      token,
      eventCallback: (event) => {
        if (event.name === "checkout.completed") {
          // Paid: our own confirmation takes over from Paddle's success screen, as in Mithaq. The listeners are
          // dropped first, so the close below is not read as the customer abandoning the checkout.
          const finished = handlers;
          handlers = {};
          paddle.Checkout.close();
          finished.onCompleted?.(event.data?.transaction_id);
        }
        if (event.name === "checkout.closed") handlers.onClosed?.();
      },
    });
    initialisedWith = token;
  }
  return paddle;
}

/** Listen for the checkout finishing or closing, e.g. on a page where Paddle.js opened a checkout by itself. */
export function onCheckoutEvents(next: CheckoutHandlers): void {
  handlers = next;
}

/** Open Paddle's checkout over the page for a transaction the API prepared. */
export async function openCheckout(
  token: string,
  environment: string,
  transactionId: string,
  options: CheckoutHandlers & { email?: string; theme?: "light" | "dark" } = {},
): Promise<void> {
  const paddle = await preparePaddle(token, environment);
  handlers = { onCompleted: options.onCompleted, onClosed: options.onClosed };
  paddle.Checkout.open({
    transactionId,
    customer: options.email ? { email: options.email } : undefined,
    settings: { displayMode: "overlay", theme: options.theme ?? "light", locale: "en", allowLogout: false },
  });
}
